import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { i as fetchMyProfile, m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as Lock } from "../_libs/lucide-react101.mjs";
import { t as MessageSquare } from "../_libs/lucide-react113.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as formatDistanceToNow } from "../_libs/date-fns19.mjs";
import { t as avatarImageUrl } from "./storageImage-nyidlxFN.mjs";
import { n as PopoverContent, r as PopoverTrigger, t as Popover } from "./popover-Bj1dH3EN.mjs";
import { t as useSubscriptionAccess } from "./useSubscriptionAccess-D-ZuhXI-.mjs";
import { n as publicProfilesLoader } from "./batchedReads-v9C0NTb0.mjs";
import { t as safeUUID } from "./uuid-DJIradAG.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/MessageBell-Cik71g82.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var MessageBell = ({ onUnreadChange } = {}) => {
	const { user, activeRole } = useAuth();
	const { hasAccess } = useSubscriptionAccess();
	const userId = user?.id;
	const effectiveRole = user?.role === "both" ? activeRole : user?.role;
	const [threads, setThreads] = (0, import_react.useState)([]);
	const [unreadCount, setUnreadCount] = (0, import_react.useState)(0);
	const [open, setOpen] = (0, import_react.useState)(false);
	const namesWanted = (0, import_react.useRef)(false);
	const load = (0, import_react.useCallback)(async () => {
		if (!userId) {
			setThreads([]);
			setUnreadCount(0);
			return;
		}
		const filter = effectiveRole === "owner" ? `owner_id.eq.${userId}` : effectiveRole === "sitter" ? `sitter_id.eq.${userId}` : `owner_id.eq.${userId},sitter_id.eq.${userId}`;
		const { data: convsRaw } = await supabase.from("conversations").select(`
        id, owner_id, sitter_id, sit_id,
        sit:sits(title),
        messages:messages(content, created_at, sender_id, read_at, is_system)
      `).or(filter).order("updated_at", { ascending: false }).limit(8);
		const convs = convsRaw ?? [];
		const otherIds = Array.from(new Set(convs.flatMap((c) => [c.owner_id, c.sitter_id]).filter(Boolean)));
		const profMap = /* @__PURE__ */ new Map();
		if (otherIds.length > 0 && namesWanted.current) {
			const [{ data: profs }, mine] = await Promise.all([publicProfilesLoader.rows(otherIds.filter((id) => id !== userId)), otherIds.includes(userId) ? fetchMyProfile(userId) : Promise.resolve({ data: null })]);
			if (mine.data) profMap.set(userId, {
				first_name: mine.data.first_name ?? null,
				avatar_url: mine.data.avatar_url ?? null
			});
			(profs ?? []).forEach((p) => profMap.set(p.id, {
				first_name: p.first_name,
				avatar_url: p.avatar_url
			}));
		}
		convs.forEach((c) => {
			c.owner = c.owner_id ? profMap.get(c.owner_id) ?? null : null;
			c.sitter = c.sitter_id ? profMap.get(c.sitter_id) ?? null : null;
		});
		if (!convs || convs.length === 0) {
			setThreads([]);
			setUnreadCount(0);
			return;
		}
		let totalUnread = 0;
		const previews = convs.map((c) => {
			const msgs = (c.messages || []).filter((m) => !m.is_system).slice().sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
			const last = msgs[0] || null;
			const unread = msgs.filter((m) => !m.read_at && m.sender_id !== userId).length;
			totalUnread += unread;
			const other = c.owner_id === userId ? c.sitter : c.owner;
			return {
				conversation_id: c.id,
				other_name: other?.first_name || null,
				other_avatar: other?.avatar_url || null,
				sit_title: c.sit?.title || null,
				last_body: last?.content || null,
				last_at: last?.created_at || null,
				unread
			};
		});
		previews.sort((a, b) => {
			if ((b.unread > 0 ? 1 : 0) !== (a.unread > 0 ? 1 : 0)) return (b.unread > 0 ? 1 : 0) - (a.unread > 0 ? 1 : 0);
			return new Date(b.last_at || 0).getTime() - new Date(a.last_at || 0).getTime();
		});
		setThreads(previews.slice(0, 5));
		setUnreadCount(totalUnread);
	}, [userId, effectiveRole]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	(0, import_react.useEffect)(() => {
		onUnreadChange?.(unreadCount);
	}, [unreadCount, onUnreadChange]);
	(0, import_react.useEffect)(() => {
		if (!userId) return;
		const channel = supabase.channel(`messages-bell-${userId}-${safeUUID()}`);
		channel.on("postgres_changes", {
			event: "INSERT",
			schema: "public",
			table: "messages"
		}, () => {
			load();
		});
		channel.on("postgres_changes", {
			event: "UPDATE",
			schema: "public",
			table: "messages"
		}, () => {
			load();
		});
		channel.subscribe();
		return () => {
			supabase.removeChannel(channel);
		};
	}, [userId, load]);
	if (user && user.role === "sitter" && !hasAccess) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: "/messages",
		"aria-label": "Messagerie (espace gardien à activer)",
		className: "relative inline-flex items-center justify-center w-11 h-11 rounded-full text-muted-foreground hover:bg-accent transition-colors",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, {
			className: "h-5 w-5",
			strokeWidth: 1.8
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "absolute bottom-1 right-1 h-3 w-3 text-amber-500 z-10" })]
	});
	if (!userId) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Popover, {
		open,
		onOpenChange: (next) => {
			if (next && !namesWanted.current) {
				namesWanted.current = true;
				load();
			}
			setOpen(next);
		},
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PopoverTrigger, {
			asChild: true,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				"aria-label": unreadCount > 0 ? `Messagerie, ${unreadCount} non lus` : "Messagerie",
				className: "relative inline-flex items-center justify-center w-11 h-11 rounded-full text-foreground hover:bg-accent transition-colors",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, {
					className: "h-5 w-5",
					strokeWidth: 1.8
				}), unreadCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-primary-foreground text-[10px] font-semibold flex items-center justify-center tabular-nums z-10",
					children: unreadCount > 99 ? "99+" : unreadCount
				})]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PopoverContent, {
			align: "end",
			sideOffset: 8,
			className: "w-[min(360px,calc(100vw-1.5rem))] p-0 overflow-hidden",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between px-4 py-3 border-b border-border",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-semibold text-foreground",
						children: "Messagerie"
					}), unreadCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-[10px] uppercase tracking-wider font-semibold text-destructive",
						children: [
							unreadCount,
							" non lu",
							unreadCount > 1 ? "s" : ""
						]
					})]
				}),
				threads.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 py-8 text-center",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "Pas encore de conversation."
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground/80 mt-1",
						children: "Vos échanges avec propriétaires et gardiens apparaîtront ici."
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "max-h-[60vh] overflow-y-auto divide-y divide-border",
					children: threads.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: `/messages?conv=${t.conversation_id}`,
						onClick: () => setOpen(false),
						className: "flex items-start gap-3 px-4 py-3 hover:bg-muted/50 transition-colors",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "shrink-0 w-9 h-9 rounded-full overflow-hidden bg-muted flex items-center justify-center ring-1 ring-border",
								children: t.other_avatar ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: avatarImageUrl(t.other_avatar, 36),
									alt: "",
									loading: "lazy",
									className: "w-full h-full object-cover"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-semibold text-muted-foreground",
									children: (t.other_name || "?").charAt(0).toUpperCase()
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex-1 min-w-0",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: `text-sm truncate ${t.unread > 0 ? "font-semibold text-foreground" : "text-foreground/90"}`,
											children: t.other_name || "Conversation"
										}), t.last_at && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] text-muted-foreground shrink-0",
											children: formatDistanceToNow(new Date(t.last_at), {
												locale: fr,
												addSuffix: false
											})
										})]
									}),
									t.sit_title && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-muted-foreground truncate",
										children: t.sit_title
									}),
									t.last_body && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: `text-xs truncate mt-0.5 ${t.unread > 0 ? "text-foreground" : "text-muted-foreground"}`,
										children: t.last_body
									})
								]
							}),
							t.unread > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "shrink-0 mt-1 min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-primary-foreground text-[10px] font-semibold flex items-center justify-center tabular-nums",
								children: t.unread > 9 ? "9+" : t.unread
							})
						]
					}) }, t.conversation_id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "border-t border-border",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/messages",
						onClick: () => setOpen(false),
						className: "block px-4 py-2.5 text-center text-xs font-semibold text-primary hover:bg-primary/5 transition-colors",
						children: "Tout voir →"
					})
				})
			]
		})]
	});
};
//#endregion
export { MessageBell as default };
