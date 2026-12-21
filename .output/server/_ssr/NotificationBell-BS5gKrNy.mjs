import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as Bell } from "../_libs/lucide-react13.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as formatDistanceToNow } from "../_libs/date-fns19.mjs";
import { n as PopoverContent, r as PopoverTrigger, t as Popover } from "./popover-Bj1dH3EN.mjs";
import { a as isAllowedExternalLink, s as openGoogleReview } from "./googleReview-Bxs5RQE-.mjs";
import { t as safeUUID } from "./uuid-DJIradAG.mjs";
import { n as markNotificationRead, t as markAllNotificationsRead } from "./notificationsRead-C3wjMIxI.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/NotificationBell-BS5gKrNy.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var NotificationBell = ({ onUnreadChange } = {}) => {
	const { user } = useAuth();
	const userId = user?.id;
	const [notifications, setNotifications] = (0, import_react.useState)([]);
	const [unreadCount, setUnreadCount] = (0, import_react.useState)(0);
	const [open, setOpen] = (0, import_react.useState)(false);
	const load = (0, import_react.useCallback)(async () => {
		if (!userId) {
			setNotifications([]);
			setUnreadCount(0);
			return;
		}
		const { data } = await supabase.from("notifications").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(20);
		const items = data || [];
		setNotifications(items);
		setUnreadCount(items.filter((n) => !n.read_at).length);
	}, [userId]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	(0, import_react.useEffect)(() => {
		onUnreadChange?.(unreadCount);
	}, [unreadCount, onUnreadChange]);
	(0, import_react.useEffect)(() => {
		if (!userId) return;
		const channel = supabase.channel(`notifications-realtime-${userId}-${safeUUID()}`);
		const notificationFilter = `user_id=eq.${userId}`;
		channel.on("postgres_changes", {
			event: "INSERT",
			schema: "public",
			table: "notifications",
			filter: notificationFilter
		}, (payload) => {
			const newNotif = payload.new;
			setNotifications((prev) => [newNotif, ...prev].slice(0, 20));
			setUnreadCount((prev) => prev + 1);
		});
		channel.on("postgres_changes", {
			event: "UPDATE",
			schema: "public",
			table: "notifications",
			filter: notificationFilter
		}, (payload) => {
			const updated = payload.new;
			setNotifications((prev) => {
				const next = prev.map((n) => n.id === updated.id ? updated : n);
				setUnreadCount(next.filter((n) => !n.read_at).length);
				return next;
			});
		});
		channel.on("postgres_changes", {
			event: "DELETE",
			schema: "public",
			table: "notifications",
			filter: notificationFilter
		}, (payload) => {
			const deletedId = payload.old.id;
			setNotifications((prev) => {
				const next = prev.filter((n) => n.id !== deletedId);
				setUnreadCount(next.filter((n) => !n.read_at).length);
				return next;
			});
		});
		channel.subscribe();
		return () => {
			supabase.removeChannel(channel);
		};
	}, [userId]);
	const markAllRead = async () => {
		if (!userId || unreadCount === 0) return;
		const { ok, readAt } = await markAllNotificationsRead(userId);
		if (!ok) return;
		setNotifications((prev) => prev.map((n) => n.read_at ? n : {
			...n,
			read_at: readAt
		}));
		setUnreadCount(0);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Popover, {
		open,
		onOpenChange: setOpen,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PopoverTrigger, {
			asChild: true,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				"aria-label": unreadCount > 0 ? `Notifications (${unreadCount} non lues)` : "Notifications",
				className: "relative inline-flex items-center justify-center w-11 h-11 rounded-full hover:bg-accent transition-colors",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "h-5 w-5 text-muted-foreground" }), unreadCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "absolute top-1 right-1 bg-primary text-primary-foreground text-[10px] rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 font-semibold tabular-nums z-10",
					children: unreadCount > 99 ? "99+" : unreadCount
				})]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PopoverContent, {
			align: "end",
			className: "w-80 p-0",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between px-4 py-3 border-b border-border",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-semibold",
						children: "Notifications"
					}), unreadCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: markAllRead,
						className: "text-xs text-primary hover:underline",
						children: "Tout marquer comme lu"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "max-h-80 overflow-y-auto",
					children: notifications.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-center py-8 px-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "Tout est calme par ici."
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground/80 mt-1",
							children: "Vous serez prévenu·e dès qu'il se passera quelque chose."
						})]
					}) : notifications.map((n) => {
						const inner = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: `px-4 py-3 border-b border-border/50 hover:bg-accent/50 transition-colors ${!n.read_at ? "bg-primary/5" : ""}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start gap-2",
								children: [!n.read_at ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "mt-1.5 h-2 w-2 rounded-full bg-primary shrink-0" }) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-medium",
											children: n.title
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground mt-0.5 line-clamp-2",
											children: n.body
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[10px] text-muted-foreground mt-1",
											children: formatDistanceToNow(new Date(n.created_at), {
												addSuffix: true,
												locale: fr
											})
										})
									]
								})]
							})
						});
						const handleClick = async () => {
							setOpen(false);
							if (n.read_at) return;
							const { ok, readAt } = await markNotificationRead(n.id);
							if (!ok) return;
							setNotifications((prev) => prev.map((x) => x.id === n.id ? {
								...x,
								read_at: readAt
							} : x));
							setUnreadCount((prev) => Math.max(0, prev - 1));
						};
						if (isAllowedExternalLink(n.link)) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: n.link,
							target: "_blank",
							rel: "noopener noreferrer",
							onClick: (e) => {
								e.preventDefault();
								openGoogleReview("notification_bell");
								handleClick();
							},
							className: "block",
							children: inner
						}, n.id);
						return n.link ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: n.link,
							onClick: handleClick,
							className: "block",
							children: inner
						}, n.id) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							onClick: handleClick,
							className: "cursor-pointer",
							children: inner
						}, n.id);
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "border-t border-border px-4 py-2.5 text-center",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/notifications",
						onClick: () => setOpen(false),
						className: "text-xs font-medium text-primary hover:underline",
						children: "Tout voir"
					})
				})
			]
		})]
	});
};
//#endregion
export { NotificationBell as default };
