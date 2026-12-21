import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { c as useSearchParams, t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as Calendar } from "../_libs/lucide-react25.mjs";
import { t as Layers } from "../_libs/lucide-react95.mjs";
import { t as MessageSquare } from "../_libs/lucide-react113.mjs";
import { t as Reply } from "../_libs/lucide-react127.mjs";
import { t as TrendingUp } from "../_libs/lucide-react155.mjs";
import { t as Users } from "../_libs/lucide-react161.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
import { t as formatDistanceToNow } from "../_libs/date-fns19.mjs";
import { t as subDays } from "../_libs/date-fns29.mjs";
import { t as subMonths } from "../_libs/date-fns32.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { t as Skeleton } from "./skeleton-DiZLvPFt.mjs";
import { n as reportAdminReadError } from "./readError-XAr8jo_E.mjs";
import { x as conversationTypeLabel } from "./labels-C8lv1-8x.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { n as ErrorState, r as KpiTile, t as EmptyState } from "./ui-Cbqex9Ey.mjs";
import { t as AdminPageHeader } from "./AdminPageHeader-DzqRUvGy.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-C6V9g5Np.mjs";
import { c as SelectValue, i as SelectItem, n as SelectContent, s as SelectTrigger, t as Select } from "./select-Cd8WiE0p.mjs";
import { t as Badge } from "./badge-BkDxt5Of.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-Bj_w_qst.mjs";
import { a as SheetHeader, i as SheetDescription, o as SheetTitle, r as SheetContent, t as Sheet } from "./sheet-DGgMQ8EH.mjs";
import { n as AvatarFallback, r as AvatarImage, t as Avatar } from "./avatar-CNkpB1gL.mjs";
import { t as UrlFilterNotice } from "./UrlFilterNotice-JS6KBHEz.mjs";
import { n as logger } from "./logger-Yp1Jdho3.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminMessages-Bb3QsrZg.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Libellés de contexte, alignés sur l'enum conversation_context en base. */
var CONVERSATION_CONTEXT_LABEL = {
	sit_application: "Candidature",
	sitter_inquiry: "Contact gardien",
	mission_help: "Coup de main",
	helper_inquiry: "Contact coup de main",
	owner_pitch: "Proposition propriétaire",
	private: "Privé"
};
var contextLabel = (ctx) => CONVERSATION_CONTEXT_LABEL[ctx || "private"] || (ctx ?? "Privé");
/** Bornes de période, en ISO, ou null pour « depuis le début ». */
var periodSince = (period, now = /* @__PURE__ */ new Date()) => {
	const days = period === "7d" ? 7 : period === "30d" ? 30 : period === "90d" ? 90 : null;
	if (days === null) return null;
	return (/* @__PURE__ */ new Date(now.getTime() - days * 24 * 60 * 60 * 1e3)).toISOString();
};
/**
* Statut de réponse d'une conversation :
* aucun message humain, un seul participant a écrit, ou vrai échange.
*/
var replyState = (row) => {
	if (!row.human_count) return "empty";
	return row.distinct_senders <= 1 ? "unanswered" : "exchanged";
};
var REPLY_STATE_LABEL = {
	empty: "Aucun message",
	unanswered: "Sans réponse",
	exchanged: "Échange"
};
/** Titre de l'objet lié, annonce ou mission, sinon null. */
var linkedTitle = (row) => row.sit_title || row.mission_title || null;
/** Ancienneté du plus vieux non lu, en jours pleins. */
var unreadAgeDays = (oldestUnreadAt, now = /* @__PURE__ */ new Date()) => {
	if (!oldestUnreadAt) return null;
	const t = new Date(oldestUnreadAt).getTime();
	if (Number.isNaN(t)) return null;
	return Math.floor((now.getTime() - t) / 864e5);
};
/**
* Panneau latéral d'un fil de conversation, côté admin.
*
* Lecture stricte : le fil est lu via `admin_get_conversation_messages`, une
* fonction SECURITY DEFINER en lecture seule. Aucun `read_at` n'est écrit,
* aucune notification n'est déclenchée. Chaque ouverture est tracée dans
* `admin_action_logs`, parce que consulter le contenu privé de deux membres
* est une capacité sensible qui doit rester auditable.
*/
var dateTime = new Intl.DateTimeFormat("fr-FR", {
	day: "numeric",
	month: "short",
	year: "numeric",
	hour: "2-digit",
	minute: "2-digit"
});
var formatAt = (iso) => {
	const d = new Date(iso);
	return Number.isNaN(d.getTime()) ? "" : dateTime.format(d);
};
var ConversationThreadPanel = ({ conversation, open, onOpenChange }) => {
	const { user } = useAuth();
	const [messages, setMessages] = (0, import_react.useState)([]);
	const [hiddenIds, setHiddenIds] = (0, import_react.useState)(/* @__PURE__ */ new Set());
	const [loading, setLoading] = (0, import_react.useState)(false);
	const loggedRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (!open || !conversation) return;
		let cancelled = false;
		const convId = conversation.conversation_id;
		(async () => {
			setLoading(true);
			const [{ data, error }, { data: hidden }] = await Promise.all([supabase.rpc("admin_get_conversation_messages", { p_conversation_id: convId }), supabase.rpc("admin_conversation_hidden_messages", { p_conversation_id: convId })]);
			if (cancelled) return;
			if (error) logger.error("admin_get_conversation_messages failed", { error: String(error.message) });
			setMessages(data || []);
			setHiddenIds(new Set((hidden || []).map((h) => h.message_id)));
			setLoading(false);
		})();
		if (user?.id && loggedRef.current !== convId) {
			loggedRef.current = convId;
			supabase.from("admin_action_logs").insert({
				admin_id: user.id,
				action: "view_conversation_thread",
				target_type: "conversation",
				target_id: convId,
				note: "Consultation du contenu privé d'une conversation, lecture seule",
				metadata: {
					owner_id: conversation.owner_id,
					sitter_id: conversation.sitter_id,
					context_type: conversation.context_type
				}
			}).then(({ error }) => {
				if (error) logger.error("admin_action_logs insert failed", { error: String(error.message) });
			});
		}
		return () => {
			cancelled = true;
		};
	}, [
		open,
		conversation,
		user?.id
	]);
	const title = conversation ? linkedTitle(conversation) : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
			side: "right",
			className: "w-full sm:max-w-xl flex flex-col p-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeader, {
				className: "p-4 border-b border-border space-y-2 text-left",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, {
						className: "text-base",
						children: conversation ? `${conversation.owner_name || "Propriétaire"} et ${conversation.sitter_name || "Gardien"}` : "Conversation"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, {
						className: "text-xs",
						children: "Lecture seule. Rien n'est marqué comme lu côté membre, aucune notification n'est envoyée."
					}),
					conversation && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2 text-xs",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: "outline",
								children: contextLabel(conversation.context_type)
							}),
							conversation.owner_id && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								className: "underline text-muted-foreground",
								to: `/admin/users?id=${conversation.owner_id}`,
								children: "Fiche propriétaire"
							}),
							conversation.sitter_id && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								className: "underline text-muted-foreground",
								to: `/admin/users?id=${conversation.sitter_id}`,
								children: "Fiche gardien"
							}),
							conversation.sit_id && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								className: "underline text-muted-foreground",
								to: `/annonces/${conversation.sit_id}`,
								children: title || "Annonce liée"
							}),
							!conversation.sit_id && conversation.small_mission_id && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								className: "underline text-muted-foreground",
								to: `/petites-missions/${conversation.small_mission_id}`,
								children: title || "Coup de main lié"
							})
						]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex-1 overflow-y-auto p-4 space-y-3",
				children: loading ? Array.from({ length: 5 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-16 w-full" }, i)) : messages.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground text-center py-10",
					children: "Aucun message dans ce fil."
				}) : messages.map((m) => {
					const hidden = hiddenIds.has(m.message_id);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: m.is_system ? "rounded-lg border border-dashed border-border bg-muted/40 p-3" : "rounded-lg border border-border bg-card p-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2 mb-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 min-w-0",
									children: [!m.is_system && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Avatar, {
										className: "h-6 w-6 shrink-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, { src: m.sender_avatar || "" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarFallback, {
											className: "text-[10px]",
											children: (m.sender_name || "?")[0]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-medium truncate",
										children: m.is_system ? "Message système" : m.sender_name || "Membre"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[11px] text-muted-foreground shrink-0",
									children: formatAt(m.created_at)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: `text-sm whitespace-pre-wrap ${hidden ? "text-muted-foreground line-through" : "text-foreground"}`,
								children: m.content || ""
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2 mt-2",
								children: [
									!m.is_system && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										variant: "outline",
										className: "text-[10px]",
										children: m.read_at ? `Lu le ${formatAt(m.read_at)}` : "Non lu"
									}),
									hidden && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										variant: "destructive",
										className: "text-[10px]",
										children: "Masqué par la modération"
									}),
									m.photo_url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										variant: "secondary",
										className: "text-[10px]",
										children: "Photo jointe"
									})
								]
							})
						]
					}, m.message_id);
				})
			})]
		})
	});
};
/**
* Onglet Conversations de /admin/messages.
*
* Toute la lecture passe par `admin_list_conversations`, fonction SECURITY
* DEFINER avec contrôle du rôle admin, parce que les policies de
* `conversations` et `messages` n'autorisent que les participants. Aucune
* policy n'est modifiée, aucune écriture n'est faite depuis cet écran.
*/
var PAGE_SIZE = 25;
var shortDate = new Intl.DateTimeFormat("fr-FR", {
	day: "numeric",
	month: "short",
	hour: "2-digit",
	minute: "2-digit"
});
var fmt = (iso) => {
	if (!iso) return "-";
	const d = new Date(iso);
	return Number.isNaN(d.getTime()) ? "-" : shortDate.format(d);
};
var ConversationsTable = ({ focusUserId, onClearFocusUser, focusConversationId, onClearFocusConversation }) => {
	const [period, setPeriod] = (0, import_react.useState)("all");
	const [context, setContext] = (0, import_react.useState)("all");
	const [sort, setSort] = (0, import_react.useState)("last_message");
	const [onlyUnanswered, setOnlyUnanswered] = (0, import_react.useState)(false);
	const [unreadDays, setUnreadDays] = (0, import_react.useState)("none");
	const [page, setPage] = (0, import_react.useState)(0);
	const [search, setSearch] = (0, import_react.useState)("");
	const [hits, setHits] = (0, import_react.useState)([]);
	const [selectedUser, setSelectedUser] = (0, import_react.useState)(null);
	const [rows, setRows] = (0, import_react.useState)([]);
	const [total, setTotal] = (0, import_react.useState)(0);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [loadError, setLoadError] = (0, import_react.useState)(false);
	const [openRow, setOpenRow] = (0, import_react.useState)(null);
	const [panelOpen, setPanelOpen] = (0, import_react.useState)(false);
	const [focusMissing, setFocusMissing] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		setFocusMissing(false);
		if (!focusConversationId) return;
		let cancelled = false;
		(async () => {
			const { data, error } = await supabase.rpc("admin_get_conversation_messages", { p_conversation_id: focusConversationId });
			if (cancelled) return;
			if (error || !Array.isArray(data) || data.length === 0) {
				setFocusMissing(true);
				return;
			}
			setOpenRow({
				conversation_id: focusConversationId,
				context_type: null,
				sit_id: null,
				sit_title: null,
				small_mission_id: null,
				mission_title: null,
				owner_id: null,
				owner_name: null,
				owner_avatar: null,
				sitter_id: null,
				sitter_name: null,
				sitter_avatar: null,
				message_count: data.length,
				human_count: 0,
				distinct_senders: 0,
				unread_count: 0,
				oldest_unread_at: null,
				last_message_at: null,
				last_message_excerpt: null,
				last_sender_id: null,
				created_at: "",
				total_count: 0
			});
			setPanelOpen(true);
		})();
		return () => {
			cancelled = true;
		};
	}, [focusConversationId]);
	const activeUserId = focusUserId || selectedUser?.user_id || null;
	(0, import_react.useEffect)(() => {
		setPage(0);
	}, [
		period,
		context,
		sort,
		onlyUnanswered,
		unreadDays,
		activeUserId
	]);
	const load = (0, import_react.useCallback)(async () => {
		setLoading(true);
		const { data, error } = await supabase.rpc("admin_list_conversations", {
			p_since: periodSince(period),
			p_context: context === "all" ? null : context,
			p_user_id: activeUserId,
			p_only_unanswered: onlyUnanswered,
			p_unread_days: unreadDays === "none" ? null : Number(unreadDays),
			p_sort: sort,
			p_limit: PAGE_SIZE,
			p_offset: page * PAGE_SIZE
		});
		if (error) {
			logger.error("admin_list_conversations failed", { error: String(error.message) });
			reportAdminReadError("Messagerie : conversations", error);
			setLoadError(true);
			setRows([]);
			setTotal(0);
			setLoading(false);
			return;
		}
		setLoadError(false);
		const list = data || [];
		setRows(list);
		setTotal(list.length > 0 ? Number(list[0].total_count) : 0);
		setLoading(false);
	}, [
		period,
		context,
		activeUserId,
		onlyUnanswered,
		unreadDays,
		sort,
		page
	]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	(0, import_react.useEffect)(() => {
		const q = search.trim();
		if (q.length < 2) {
			setHits([]);
			return;
		}
		const t = setTimeout(async () => {
			const { data, error } = await supabase.rpc("admin_conversation_search", { p_query: q });
			if (error) logger.error("admin_conversation_search failed", { error: String(error.message) });
			setHits(data || []);
		}, 250);
		return () => clearTimeout(t);
	}, [search]);
	const pageCount = (0, import_react.useMemo)(() => Math.max(1, Math.ceil(total / PAGE_SIZE)), [total]);
	const openThread = (row) => {
		setOpenRow(row);
		setPanelOpen(true);
	};
	const clearMember = () => {
		setSelectedUser(null);
		setSearch("");
		setHits([]);
		onClearFocusUser?.();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			focusConversationId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UrlFilterNotice, {
				label: "Fil ouvert depuis un lien",
				notFound: focusMissing,
				notFoundText: "Ce fil est introuvable ou ne contient aucun message.",
				onClear: () => onClearFocusConversation?.()
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "p-4 space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
							value: period,
							onValueChange: (v) => setPeriod(v),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
								className: "w-44",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: "7d",
									children: "7 derniers jours"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: "30d",
									children: "30 derniers jours"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: "90d",
									children: "3 derniers mois"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: "all",
									children: "Depuis le début"
								})
							] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
							value: context,
							onValueChange: setContext,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
								className: "w-52",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Contexte" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "all",
								children: "Tous les contextes"
							}), Object.entries(CONVERSATION_CONTEXT_LABEL).map(([k, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: k,
								children: label
							}, k))] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
							value: sort,
							onValueChange: (v) => setSort(v),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
								className: "w-56",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: "last_message",
									children: "Tri par dernier message"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: "unread_age",
									children: "Tri par ancienneté du non lu"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: "volume",
									children: "Tri par volume"
								})
							] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
							value: unreadDays,
							onValueChange: setUnreadDays,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
								className: "w-56",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: "none",
									children: "Non lus : sans filtre"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: "1",
									children: "Non lus depuis plus de 1 jour"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: "3",
									children: "Non lus depuis plus de 3 jours"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: "7",
									children: "Non lus depuis plus de 7 jours"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: "30",
									children: "Non lus depuis plus de 30 jours"
								})
							] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: onlyUnanswered ? "default" : "outline",
							onClick: () => setOnlyUnanswered((v) => !v),
							children: "Sans réponse"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative w-full sm:w-80",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: search,
								onChange: (e) => setSearch(e.target.value),
								placeholder: "Rechercher un membre (nom ou email)",
								"aria-label": "Rechercher un membre"
							}), hits.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "absolute z-20 mt-1 w-full rounded-md border border-border bg-popover shadow-md max-h-64 overflow-y-auto",
								children: hits.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-accent",
									onClick: () => {
										onClearFocusUser?.();
										setSelectedUser(h);
										setHits([]);
										setSearch("");
									},
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Avatar, {
											className: "h-6 w-6",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, { src: h.avatar_url || "" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarFallback, {
												className: "text-[10px]",
												children: (h.full_name || "?")[0]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "flex-1 truncate",
											children: h.full_name || "Membre"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-xs text-muted-foreground",
											children: [h.conv_count, " conv."]
										})
									]
								}, h.user_id))
							})]
						}),
						activeUserId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
							variant: "secondary",
							className: "gap-2",
							children: [
								"Filtré sur ",
								selectedUser?.full_name || "ce membre",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "underline",
									onClick: clearMember,
									children: "retirer"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-muted-foreground ml-auto",
							children: loading ? "Chargement" : loadError ? "Lecture impossible" : `${total} conversation(s)`
						})
					]
				})]
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
				className: "p-0 overflow-x-auto",
				children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-4 space-y-3",
					children: Array.from({ length: 6 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-10 w-full" }, i))
				}) : loadError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorState, {
					className: "m-4",
					detail: "Les conversations n'ont pas pu être lues.",
					onRetry: () => void load()
				}) : rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground text-center py-10",
					children: "Aucune conversation ne correspond à ces filtres."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Participants" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Contexte" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Objet lié" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-right",
						children: "Messages"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Dernier message" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-right",
						children: "Non lus"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Réponse" })
				] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: rows.map((r) => {
					const state = replyState(r);
					const age = unreadAgeDays(r.oldest_unread_at);
					const objet = linkedTitle(r);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, {
						className: "cursor-pointer",
						onClick: () => openThread(r),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Avatar, {
										className: "h-6 w-6",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, { src: r.owner_avatar || "" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarFallback, {
											className: "text-[10px]",
											children: (r.owner_name || "?")[0]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Avatar, {
										className: "h-6 w-6",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, { src: r.sitter_avatar || "" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarFallback, {
											className: "text-[10px]",
											children: (r.sitter_name || "?")[0]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-sm truncate max-w-[220px]",
										children: [
											r.owner_name || "Propriétaire",
											" et ",
											r.sitter_name || "Gardien"
										]
									})
								]
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: "outline",
								className: "text-xs",
								children: contextLabel(r.context_type)
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								className: "max-w-[200px]",
								children: objet ? r.sit_id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: `/annonces/${r.sit_id}`,
									className: "text-sm underline truncate block",
									onClick: (e) => e.stopPropagation(),
									children: objet
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: `/petites-missions/${r.small_mission_id}`,
									className: "text-sm underline truncate block",
									onClick: (e) => e.stopPropagation(),
									children: objet
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sm text-muted-foreground",
									children: "-"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								className: "text-right text-sm",
								children: r.message_count
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
								className: "max-w-[280px]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm truncate",
									children: r.last_message_excerpt || "-"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-muted-foreground",
									children: fmt(r.last_message_at)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								className: "text-right",
								children: r.unread_count > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
									variant: "destructive",
									className: "text-[10px]",
									children: [r.unread_count, age !== null ? `, ${age} j` : ""]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sm text-muted-foreground",
									children: "0"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: state === "exchanged" ? "secondary" : "outline",
								className: "text-[10px]",
								children: REPLY_STATE_LABEL[state]
							}) })
						]
					}, r.conversation_id);
				}) })] })
			}) }),
			total > PAGE_SIZE && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						size: "sm",
						disabled: page === 0,
						onClick: () => setPage((p) => Math.max(0, p - 1)),
						children: "Précédent"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-xs text-muted-foreground",
						children: [
							"Page ",
							page + 1,
							" sur ",
							pageCount
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						size: "sm",
						disabled: page + 1 >= pageCount,
						onClick: () => setPage((p) => p + 1),
						children: "Suivant"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConversationThreadPanel, {
				conversation: openRow,
				open: panelOpen,
				onOpenChange: setPanelOpen
			})
		]
	});
};
var CTX_LABEL = {
	sit_application: "Candidature garde",
	sitter_inquiry: "Contact gardien",
	small_mission: "Coup de main",
	private: "Privé"
};
var CTX_COLOR = {
	sit_application: "bg-primary",
	sitter_inquiry: "bg-info",
	small_mission: "bg-warning",
	private: "bg-muted-foreground"
};
function AdminMessages() {
	const [period, setPeriod] = (0, import_react.useState)("30d");
	const [urlParams, setUrlParams] = useSearchParams();
	const focusConversationId = urlParams.get("conversation");
	const [tab, setTab] = (0, import_react.useState)(() => focusConversationId ? "conversations" : "stats");
	const [seenConversation, setSeenConversation] = (0, import_react.useState)(focusConversationId);
	if (seenConversation !== focusConversationId) {
		setSeenConversation(focusConversationId);
		if (focusConversationId) setTab("conversations");
	}
	const clearFocusConversation = () => {
		const next = new URLSearchParams(urlParams);
		next.delete("conversation");
		setUrlParams(next, { replace: true });
	};
	const [focusUserId, setFocusUserId] = (0, import_react.useState)(null);
	const [stats, setStats] = (0, import_react.useState)(null);
	const [topUsers, setTopUsers] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [statsError, setStatsError] = (0, import_react.useState)(false);
	const [topError, setTopError] = (0, import_react.useState)(false);
	const [statsNonce, setStatsNonce] = (0, import_react.useState)(0);
	const sinceISO = (p) => {
		const now = /* @__PURE__ */ new Date();
		if (p === "7d") return subDays(now, 7).toISOString();
		if (p === "30d") return subDays(now, 30).toISOString();
		if (p === "90d") return subMonths(now, 3).toISOString();
		return null;
	};
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		const run = async () => {
			setLoading(true);
			const since = sinceISO(period);
			const { data: statsData, error: statsErr } = await supabase.rpc("admin_message_stats", { _since: since });
			if (statsErr) reportAdminReadError("Messagerie : statistiques", statsErr);
			const { data: topData, error: topErr } = await supabase.rpc("admin_top_message_users", {
				_since: since,
				_limit: 20
			});
			if (topErr) reportAdminReadError("Messagerie : membres les plus actifs", topErr);
			const top = (topData || []).map((u) => ({
				user_id: u.user_id,
				first_name: u.first_name,
				avatar_url: u.avatar_url,
				role: u.role,
				message_count: u.message_count,
				conv_count: u.conv_count,
				last_message_at: u.last_message_at
			}));
			if (!cancelled) {
				setStatsError(!!statsErr);
				setTopError(!!topErr);
				setStats(statsData || null);
				setTopUsers(top);
				setLoading(false);
			}
		};
		run();
		return () => {
			cancelled = true;
		};
	}, [period, statsNonce]);
	const roleLabel = (r) => r === "owner" ? "Propriétaire" : r === "sitter" ? "Gardien" : r === "both" ? "Propriétaire et gardien" : "·";
	const maxBar = Math.max(...stats?.daily.map((d) => d.human + d.system) || [1], 1);
	const ctxEntries = Object.entries(stats?.by_context || {}).sort((a, b) => b[1] - a[1]);
	const ctxTotal = ctxEntries.reduce((s, [, v]) => s + v, 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPageHeader, {
				title: "Messagerie",
				description: "Statistiques calculées côté serveur, sur toutes les conversations."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex items-center justify-end flex-wrap gap-3",
				children: tab === "stats" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
					value: period,
					onValueChange: (v) => setPeriod(v),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
						className: "w-44",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: "7d",
							children: "7 derniers jours"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: "30d",
							children: "30 derniers jours"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: "90d",
							children: "3 derniers mois"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: "all",
							children: "Depuis le début"
						})
					] })]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
				value: tab,
				onValueChange: (v) => setTab(v),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
						value: "stats",
						children: "Statistiques"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
						value: "conversations",
						children: "Conversations"
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "conversations",
						className: "mt-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConversationsTable, {
							focusUserId,
							onClearFocusUser: () => setFocusUserId(null),
							focusConversationId,
							onClearFocusConversation: clearFocusConversation
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
						value: "stats",
						className: "mt-4 space-y-6",
						children: [
							statsError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorState, {
								detail: "Statistiques de la messagerie",
								onRetry: () => setStatsNonce((n) => n + 1)
							}),
							!statsError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3",
								children: loading || !stats ? Array.from({ length: 6 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
									className: "p-4",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-12 w-full" })
								}) }, i)) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiCard, {
										icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "h-4 w-4 text-primary" }),
										label: "Messages humains",
										value: stats.total_human
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiCard, {
										icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "h-4 w-4 text-muted-foreground" }),
										label: "Messages système",
										value: stats.total_system
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiCard, {
										icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "h-4 w-4 text-info" }),
										label: "Conv. avec échange",
										value: stats.conversations_active,
										hint: `/ ${stats.conversations_total} en base`
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiCard, {
										icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reply, { className: "h-4 w-4 text-success" }),
										label: "Taux de réponse",
										value: `${stats.reply_rate}%`,
										hint: `${stats.conversations_with_reply}/${stats.conversations_started_period} conv. répondues`
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiCard, {
										icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "h-4 w-4 text-warning" }),
										label: "Moy. / jour actif",
										value: stats.avg_per_active_day,
										hint: `${stats.active_days} jour(s) avec activité`
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiCard, {
										icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, { className: "h-4 w-4 text-muted-foreground" }),
										label: "Dernier message",
										value: stats.last_message_at ? formatDistanceToNow(new Date(stats.last_message_at), {
											addSuffix: true,
											locale: fr
										}) : "·",
										small: true
									})
								] })
							}),
							!loading && stats && ctxTotal > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
								className: "pb-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
									className: "text-sm",
									children: "Répartition par type de conversation"
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "space-y-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex h-3 rounded-full overflow-hidden bg-muted",
									children: ctxEntries.map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: CTX_COLOR[k] || "bg-muted-foreground",
										style: { width: `${v / ctxTotal * 100}%` },
										title: `${CTX_LABEL[k] || conversationTypeLabel(k)}: ${v}`
									}, k))
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex flex-wrap gap-3 text-xs",
									children: ctxEntries.map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `inline-block w-2.5 h-2.5 rounded-sm ${CTX_COLOR[k] || "bg-muted-foreground"}` }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-foreground font-medium",
												children: CTX_LABEL[k] || conversationTypeLabel(k)
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-muted-foreground",
												children: [
													v,
													" (",
													Math.round(v / ctxTotal * 100),
													"%)"
												]
											})
										]
									}, k))
								})]
							})] }),
							!loading && stats && stats.daily.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
								className: "pb-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
									className: "text-sm font-medium text-muted-foreground",
									children: "Messages par jour, 14 derniers jours calendaires"
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex items-end gap-1 h-32",
								children: stats.daily.map((d) => {
									const total = d.human + d.system;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex-1 flex flex-col items-center gap-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] text-muted-foreground font-medium",
												children: total || ""
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "w-full flex flex-col-reverse",
												style: { height: "100%" },
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "w-full bg-primary/80 rounded-t-sm transition-all",
													style: { height: `${total === 0 ? 2 : d.human / maxBar * 100}%` }
												}), d.system > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "w-full bg-muted-foreground/40",
													style: { height: `${d.system / maxBar * 100}%` }
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[9px] text-muted-foreground rotate-[-45deg] origin-top-left whitespace-nowrap mt-1",
												children: format(new Date(d.date), "dd/MM")
											})
										]
									}, d.date);
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-3 text-[10px] text-muted-foreground mt-2 justify-end",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2 h-2 bg-primary/80 rounded-sm" }), " humain"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2 h-2 bg-muted-foreground/40 rounded-sm" }), " système"]
								})]
							})] })] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
								className: "text-base",
								children: "Top 20, Membres les plus actifs (par messages envoyés)"
							}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "space-y-3",
								children: Array.from({ length: 5 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-10 w-full" }, i))
							}) : topError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorState, {
								detail: "Membres les plus actifs",
								onRetry: () => setStatsNonce((n) => n + 1)
							}) : topUsers.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, { children: "Aucun message sur cette période." }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
									className: "w-10",
									children: "#"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Membre" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Rôle" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
									className: "text-right",
									children: "Messages"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
									className: "text-right",
									children: "Conversations"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
									className: "text-right",
									children: "Dernier msg"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
									className: "text-right",
									children: "Fils"
								})
							] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: topUsers.map((u, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
									className: "font-medium text-muted-foreground",
									children: i + 1
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: `/admin/users?id=${u.user_id}`,
									className: "flex items-center gap-2 hover:underline",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Avatar, {
										className: "h-7 w-7",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, { src: u.avatar_url || "" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarFallback, {
											className: "text-xs",
											children: (u.first_name || "?")[0]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-sm font-medium",
										children: u.first_name || "Anonyme"
									})]
								}) }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: "outline",
									className: "text-xs",
									children: roleLabel(u.role)
								}) }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
									className: "text-right font-semibold",
									children: u.message_count
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
									className: "text-right text-sm text-muted-foreground",
									children: u.conv_count
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
									className: "text-right text-sm text-muted-foreground",
									children: format(new Date(u.last_message_at), "dd MMM yyyy", { locale: fr })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
									className: "text-right",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "text-xs underline text-muted-foreground hover:text-foreground",
										onClick: () => {
											setFocusUserId(u.user_id);
											setTab("conversations");
										},
										children: "voir ses conversations"
									})
								})
							] }, u.user_id)) })] }) })] })
						]
					})
				]
			})
		]
	});
}
function KpiCard({ icon, label, value, hint }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiTile, {
		icon,
		label,
		value,
		hint
	});
}
//#endregion
export { AdminMessages as default };
