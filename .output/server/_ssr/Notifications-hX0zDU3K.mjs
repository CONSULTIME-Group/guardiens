import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { r as isLookOn } from "./lookPreview-BVTqDLEb.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as Bell } from "../_libs/lucide-react13.mjs";
import { t as CheckCheck } from "../_libs/lucide-react30.mjs";
import { t as Check } from "../_libs/lucide-react31.mjs";
import { t as Trash2 } from "../_libs/lucide-react153.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as formatDistanceToNow } from "../_libs/date-fns19.mjs";
import { t as isThisWeek } from "../_libs/date-fns26.mjs";
import { t as isToday } from "../_libs/date-fns27.mjs";
import { t as isYesterday } from "../_libs/date-fns30.mjs";
import { t as avatarImageUrl } from "./storageImage-nyidlxFN.mjs";
import { t as useIsMobile } from "./use-mobile-BHjt32rF.mjs";
import { a as isAllowedExternalLink, s as openGoogleReview } from "./googleReview-Bxs5RQE-.mjs";
import { t as useAlmaFrequency } from "./useAlmaFrequency-B7Avl2h-.mjs";
import { t as LookFold } from "./LookFold-CeoG7Uzf.mjs";
import { t as AlmaBubble } from "./AlmaBubble-CoBQSNt3.mjs";
import { t as safeUUID } from "./uuid-DJIradAG.mjs";
import { n as markNotificationRead, t as markAllNotificationsRead } from "./notificationsRead-C3wjMIxI.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/Notifications-hX0zDU3K.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var NOTIFICATION_KINDS = {
	new_application: {
		tone: "info",
		category: "applications"
	},
	application_accepted: {
		tone: "success",
		category: "applications"
	},
	application_rejected: {
		tone: "warning",
		category: "applications"
	},
	application_cancelled: {
		tone: "muted",
		category: "applications"
	},
	application_closed: {
		tone: "muted",
		category: "applications"
	},
	application_owner_silent: {
		tone: "muted",
		category: "applications"
	},
	application_reopened: {
		tone: "info",
		category: "applications"
	},
	long_stay_application_rejected: {
		tone: "warning",
		category: "applications"
	},
	long_stay_application_cancelled: {
		tone: "muted",
		category: "applications"
	},
	sit_invitation: {
		tone: "info",
		category: "applications"
	},
	reinvitation: {
		tone: "info",
		category: "applications"
	},
	sit_proposal_declined: {
		tone: "muted",
		category: "applications"
	},
	sit_proposal_closed: {
		tone: "muted",
		category: "applications"
	},
	mission_response_received: {
		tone: "info",
		category: "applications"
	},
	mission_question: {
		tone: "info",
		category: "messages"
	},
	mission_question_answered: {
		tone: "info",
		category: "messages"
	},
	mission_accepted: {
		tone: "success",
		category: "applications"
	},
	mission_declined: {
		tone: "muted",
		category: "applications"
	},
	mission_invitation: {
		tone: "info",
		category: "applications"
	},
	new_message: {
		tone: "info",
		category: "messages"
	},
	question_answer_received: {
		tone: "info",
		category: "messages"
	},
	sit_confirmed: {
		tone: "success",
		category: "garde"
	},
	sit_started: {
		tone: "success",
		category: "garde"
	},
	sit_completed: {
		tone: "success",
		category: "garde"
	},
	sit_cancelled: {
		tone: "destructive",
		category: "garde"
	},
	sit_unconfirmed: {
		tone: "warning",
		category: "garde"
	},
	sit_expired: {
		tone: "muted",
		category: "garde"
	},
	sit_republished: {
		tone: "info",
		category: "garde"
	},
	sit_dates_changed: {
		tone: "warning",
		category: "garde"
	},
	reminder_7days: {
		tone: "info",
		category: "garde"
	},
	reminder_48h: {
		tone: "warning",
		category: "garde"
	},
	review_reminder_j1: {
		tone: "info",
		category: "garde"
	},
	review_reminder_j5: {
		tone: "info",
		category: "garde"
	},
	accord_ready_for_sitter: {
		tone: "info",
		category: "garde"
	},
	accord_signed_both: {
		tone: "success",
		category: "garde"
	},
	emergency_alert: {
		tone: "destructive",
		category: "garde"
	},
	new_sit_nearby: {
		tone: "info",
		category: "annonces"
	},
	mission_help_needed: {
		tone: "info",
		category: "entraide"
	},
	mission_wave_relaunch: {
		tone: "info",
		category: "entraide"
	},
	mission_wave_empty: {
		tone: "muted",
		category: "entraide"
	},
	mission_cancelled: {
		tone: "muted",
		category: "entraide"
	},
	mission_completed: {
		tone: "success",
		category: "entraide"
	},
	mission_auto_closed: {
		tone: "muted",
		category: "entraide"
	},
	mission_auto_completed: {
		tone: "success",
		category: "entraide"
	},
	mission_place_missing: {
		tone: "warning",
		category: "entraide"
	},
	mission_meetup_prompt: {
		tone: "info",
		category: "entraide"
	},
	mission_response_withdrawn: {
		tone: "muted",
		category: "entraide"
	},
	review_published: {
		tone: "info",
		category: "social"
	},
	mission_feedback_received: {
		tone: "success",
		category: "social"
	},
	mission_thanks_received: {
		tone: "success",
		category: "social"
	},
	mission_first_help_badge: {
		tone: "success",
		category: "social"
	},
	identity_verified: {
		tone: "success",
		category: "social"
	},
	google_review_invite: {
		tone: "info",
		category: "social"
	},
	experience_verified: {
		tone: "success",
		category: "social"
	},
	identity_pending: {
		tone: "info",
		category: "compte"
	},
	identity_rejected: {
		tone: "warning",
		category: "compte"
	},
	identity_remind_complete: {
		tone: "info",
		category: "compte"
	},
	identity_remind_review: {
		tone: "info",
		category: "compte"
	},
	identity_resend_request: {
		tone: "warning",
		category: "compte"
	},
	experience_rejected: {
		tone: "warning",
		category: "compte"
	},
	experience_complement: {
		tone: "info",
		category: "compte"
	},
	review_dispute: {
		tone: "warning",
		category: "compte"
	},
	dispute_resolved: {
		tone: "info",
		category: "compte"
	},
	listing_hidden: {
		tone: "warning",
		category: "compte"
	},
	listing_deleted: {
		tone: "destructive",
		category: "compte"
	},
	admin_contact: {
		tone: "info",
		category: "compte"
	},
	subscription_offered: {
		tone: "success",
		category: "compte"
	},
	info: {
		tone: "muted",
		category: "compte"
	}
};
/**
* Notifications qui attendent une réponse du membre : une candidature reçue,
* une proposition d'aide reçue, une aide acceptée, un message.
*/
var URGENT_NOTIFICATION_TYPES = /* @__PURE__ */ new Set([
	"new_application",
	"mission_response_received",
	"mission_accepted",
	"new_message"
]);
function notificationTone(type) {
	return NOTIFICATION_KINDS[type]?.tone ?? "muted";
}
function notificationCategory(type) {
	return NOTIFICATION_KINDS[type]?.category ?? "other";
}
function isUrgentNotification(type) {
	return URGENT_NOTIFICATION_TYPES.has(type);
}
var SkeletonLine = ({ w }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `block h-3 rounded-full bg-muted animate-pulse ${w}` });
var NotificationSkeleton = () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "space-y-2",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "px-1 mb-3",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "block h-3 w-24 rounded-full bg-muted animate-pulse" })
	}), [
		1,
		2,
		3,
		4,
		5
	].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl border border-border bg-card p-4 flex items-start gap-3",
		style: { opacity: 1 - i * .12 },
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "shrink-0 h-9 w-9 rounded-full bg-muted animate-pulse" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex-1 space-y-2 py-0.5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkeletonLine, { w: "w-2/5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkeletonLine, { w: "w-16" })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkeletonLine, { w: "w-3/4" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkeletonLine, { w: "w-1/2" })
			]
		})]
	}, i))]
});
var NotificationsEmptyState = () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "flex flex-col items-center justify-center py-16 px-6 text-center gap-4",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "h-16 w-16 rounded-2xl bg-muted/60 flex items-center justify-center",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, {
				className: "h-8 w-8 text-muted-foreground/50",
				strokeWidth: 1.5
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-1.5 max-w-xs",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-heading font-semibold text-foreground text-base",
				children: "Tout est à jour"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground leading-relaxed",
				children: "Vos prochaines actualités apparaîtront ici : nouvelles propositions, candidatures, messages et gardes confirmées."
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			asChild: true,
			variant: "outline",
			size: "sm",
			className: "mt-2",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/dashboard",
				children: "Retour au tableau de bord"
			})
		})
	]
});
var toneDot = {
	success: "bg-success",
	info: "bg-info",
	warning: "bg-warning",
	destructive: "bg-destructive",
	muted: "bg-muted-foreground/40"
};
var NotificationItem = ({ notification: n, onMarkRead, onDelete }) => {
	const tone = notificationTone(n.type);
	const displayTitle = n.title;
	const displayBody = n.body;
	const displayLink = n.link;
	const displayAvatar = n.actor_avatar_url;
	const isUnread = !n.read_at;
	const handleOpen = () => {
		if (isUnread) onMarkRead(n.id);
	};
	const inner = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: [
			"relative rounded-xl border transition-all duration-150",
			"flex items-stretch gap-0 overflow-hidden",
			isUnread ? "border-primary/30 bg-accent/30 shadow-sm" : "border-border bg-card hover:bg-muted/30"
		].join(" "),
		children: [
			isUnread && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				"aria-hidden": true,
				className: "absolute left-0 top-0 bottom-0 w-1 rounded-l-xl bg-primary"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start gap-3 flex-1 pl-4 pr-2 py-4 min-w-0",
				children: [displayAvatar ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: avatarImageUrl(displayAvatar, 36),
					alt: "",
					className: "w-9 h-9 rounded-full object-cover shrink-0 mt-0.5"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": true,
					className: `shrink-0 mt-[7px] h-2.5 w-2.5 rounded-full ${toneDot[tone]}`
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 min-w-0 space-y-0.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: `text-sm leading-snug ${isUnread ? "font-semibold text-foreground" : "font-medium text-foreground/80"}`,
							children: displayTitle
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[11px] text-muted-foreground shrink-0 mt-0.5 tabular-nums",
							children: formatDistanceToNow(new Date(n.created_at), {
								addSuffix: true,
								locale: fr
							})
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground line-clamp-2",
						children: displayBody
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col border-l border-border/60 shrink-0",
				children: [isUnread && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					"aria-label": "Marquer comme lu",
					onClick: (e) => {
						e.preventDefault();
						e.stopPropagation();
						onMarkRead(n.id);
					},
					className: "flex-1 flex items-center justify-center w-11 min-h-[44px] text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
						className: "h-4 w-4",
						strokeWidth: 2.5
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					"aria-label": "Supprimer la notification",
					onClick: (e) => {
						e.preventDefault();
						e.stopPropagation();
						onDelete(n.id);
					},
					className: [
						"flex-1 flex items-center justify-center w-11 min-h-[44px]",
						"text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors",
						!isUnread ? "min-h-[88px]" : ""
					].join(" "),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4" })
				})]
			})
		]
	});
	if (isAllowedExternalLink(displayLink)) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
		href: displayLink,
		target: "_blank",
		rel: "noopener noreferrer",
		onClick: (e) => {
			e.preventDefault();
			openGoogleReview("notification_page");
			handleOpen();
		},
		className: "block",
		"aria-label": displayTitle,
		children: inner
	});
	return displayLink ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: displayLink,
		onClick: handleOpen,
		className: "block",
		"aria-label": displayTitle,
		children: inner
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		onClick: handleOpen,
		className: isUnread ? "cursor-pointer" : void 0,
		children: inner
	});
};
var NotificationGroup = ({ label, items, onMarkRead, onDelete }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
	"aria-label": label,
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-xs font-semibold text-muted-foreground uppercase tracking-wider px-1 mb-2 mt-6 first:mt-0",
		children: label
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "space-y-2",
		children: items.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotificationItem, {
			notification: n,
			onMarkRead,
			onDelete
		}, n.id))
	})]
});
/**
* <AlmaNotifSummaryBubble />, Alma Pass 2 Tour 3.
*
* Résume les notifications quand le feed est chargé : catégorise
* candidatures/messages/social et propose un filtre "3 urgentes".
*
* Audience adaptative : vouvoiement propriétaire, tutoiement gardien
* (déterminé via activeRole du contexte Auth).
* Respecte profiles.alma_frequency === "silent".
*/
function categorize(notifs) {
	let applications = 0;
	let messages = 0;
	let social = 0;
	for (const n of notifs) {
		const category = notificationCategory(n.type);
		if (category === "applications") applications++;
		else if (category === "messages") messages++;
		else if (category === "social") social++;
	}
	return {
		applications,
		messages,
		social
	};
}
function AlmaNotifSummaryBubble({ notifications, onFilterUrgent, urgentFilterActive }) {
	const { frequency } = useAlmaFrequency();
	const { activeRole } = useAuth();
	const audience = activeRole === "owner" ? "owner" : "sitter";
	const unread = (0, import_react.useMemo)(() => notifications.filter((n) => !n.read_at), [notifications]);
	const last20 = (0, import_react.useMemo)(() => notifications.slice(0, 20), [notifications]);
	const { applications, messages, social } = (0, import_react.useMemo)(() => categorize(last20), [last20]);
	const urgentCount = (0, import_react.useMemo)(() => unread.filter((n) => isUrgentNotification(n.type)).length, [unread]);
	const hasMixedLast20 = applications > 0 && (messages > 0 || social > 0) || messages > 0 && social > 0;
	const shouldShow = !urgentFilterActive && (unread.length >= 5 || hasMixedLast20);
	(0, import_react.useEffect)(() => {
		if (!shouldShow || frequency === "silent") return;
		trackEvent("alma_notif_summary_seen", {
			source: "notifications_page",
			metadata: {
				audience,
				unread: unread.length,
				applications,
				messages,
				social,
				urgent: urgentCount
			}
		});
	}, [
		shouldShow,
		frequency,
		audience,
		unread.length,
		applications,
		messages,
		social,
		urgentCount
	]);
	if (frequency === "silent" || !shouldShow) return null;
	const onClick = () => {
		trackEvent("alma_notif_urgent_filter_clicked", {
			source: "notifications_page",
			metadata: {
				audience,
				urgent: urgentCount
			}
		});
		onFilterUrgent();
	};
	const intro = `Vous avez ${unread.length} notification${unread.length > 1 ? "s" : ""} non lue${unread.length > 1 ? "s" : ""}.`;
	const details = [
		applications > 0 ? applications > 1 ? `${applications} candidatures et propositions d'aide` : "1 candidature ou proposition d'aide" : null,
		messages > 0 ? `${messages} message${messages > 1 ? "s" : ""}` : null,
		social > 0 ? `${social} bonne${social > 1 ? "s" : ""} nouvelle${social > 1 ? "s" : ""}` : null
	].filter(Boolean).join(", ");
	const question = urgentCount > 1 ? `On regarde les ${urgentCount} urgentes d'abord ?` : urgentCount === 1 ? "On regarde l'urgente d'abord ?" : "";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mb-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlmaBubble, {
			audience,
			variant: "sticky-footer",
			actions: urgentCount > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				size: "sm",
				onClick,
				children: [
					"Voir les ",
					urgentCount,
					" urgente",
					urgentCount > 1 ? "s" : ""
				]
			}) : null,
			children: [
				intro,
				" ",
				details && `Je vois ${details}.`,
				" ",
				question
			]
		})
	});
}
/** Lot LIS11 : au téléphone, notifications visibles avant le repli. */
var LOOK_NOTIFS_FIRST = 10;
function groupByDay(notifications) {
	const buckets = {
		"Aujourd'hui": [],
		"Hier": [],
		"Cette semaine": [],
		"Plus ancien": []
	};
	for (const n of notifications) {
		const d = new Date(n.created_at);
		if (isToday(d)) buckets["Aujourd'hui"].push(n);
		else if (isYesterday(d)) buckets["Hier"].push(n);
		else if (isThisWeek(d, { weekStartsOn: 1 })) buckets["Cette semaine"].push(n);
		else buckets["Plus ancien"].push(n);
	}
	return [
		"Aujourd'hui",
		"Hier",
		"Cette semaine",
		"Plus ancien"
	].filter((k) => buckets[k].length > 0).map((k) => ({
		label: k,
		items: buckets[k]
	}));
}
var Notifications = () => {
	const { user } = useAuth();
	const userId = user?.id;
	const [notifications, setNotifications] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [urgentFilter, setUrgentFilter] = (0, import_react.useState)(false);
	const lookPhone = useIsMobile() && isLookOn();
	const load = (0, import_react.useCallback)(async () => {
		if (!userId) {
			setNotifications([]);
			setLoading(false);
			return;
		}
		const { data } = await supabase.from("notifications").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(50);
		setNotifications(data ?? []);
		setLoading(false);
	}, [userId]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	(0, import_react.useEffect)(() => {
		if (!userId) return;
		const channel = supabase.channel(`notifications-page-${userId}-${safeUUID()}`).on("postgres_changes", {
			event: "INSERT",
			schema: "public",
			table: "notifications",
			filter: `user_id=eq.${userId}`
		}, (payload) => {
			setNotifications((prev) => [payload.new, ...prev]);
		}).subscribe();
		return () => {
			supabase.removeChannel(channel);
		};
	}, [userId]);
	const markRead = async (id) => {
		const { ok, readAt } = await markNotificationRead(id);
		if (!ok) return;
		setNotifications((prev) => prev.map((n) => n.id === id && !n.read_at ? {
			...n,
			read_at: readAt
		} : n));
	};
	const markAllRead = async () => {
		if (!userId) return;
		const { ok, readAt } = await markAllNotificationsRead(userId);
		if (!ok) return;
		setNotifications((prev) => prev.map((n) => n.read_at ? n : {
			...n,
			read_at: readAt
		}));
	};
	const deleteNotification = async (id) => {
		await supabase.from("notifications").delete().eq("id", id);
		setNotifications((prev) => prev.filter((n) => n.id !== id));
	};
	const unreadCount = notifications.filter((n) => !n.read_at).length;
	const displayed = urgentFilter ? notifications.filter((n) => isUrgentNotification(n.type)) : notifications;
	const lookFirst = lookPhone ? displayed.slice(0, LOOK_NOTIFS_FIRST) : displayed;
	const lookRest = lookPhone ? displayed.slice(LOOK_NOTIFS_FIRST) : [];
	const groups = groupByDay(lookFirst);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative max-w-2xl mx-auto px-4 pb-24 pt-4 md:px-6 md:pt-8 md:pb-16",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Head, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("title", { children: "Notifications" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
				name: "robots",
				content: "noindex, nofollow"
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex items-center gap-3 mb-4 md:mb-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, {
					className: "h-5 w-5 text-foreground/70 shrink-0",
					"aria-hidden": true
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-heading text-xl md:text-2xl font-bold text-foreground leading-tight",
						children: "Notifications"
					}), !loading && unreadCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted-foreground mt-0.5",
						children: [
							unreadCount,
							" non lue",
							unreadCount > 1 ? "s" : ""
						]
					})]
				})]
			}),
			!loading && unreadCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sticky top-[var(--app-topbar-h,3.75rem)] md:top-0 z-20 -mx-4 md:mx-0 mb-4 md:mb-6 px-4 md:px-0 py-2 md:py-0 bg-background/95 backdrop-blur-sm border-b border-border/50 md:bg-transparent md:backdrop-blur-none md:border-none",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "outline",
					size: "sm",
					onClick: markAllRead,
					className: "w-full md:w-auto gap-2 font-medium",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckCheck, { className: "h-4 w-4" }), "Tout marquer comme lu"]
				})
			}),
			!loading && notifications.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaNotifSummaryBubble, {
				notifications,
				urgentFilterActive: urgentFilter,
				onFilterUrgent: () => setUrgentFilter(true)
			}),
			urgentFilter && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-3 flex items-center justify-between rounded-lg border border-border bg-muted/40 px-3 py-2 text-xs",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-muted-foreground",
					children: "Filtre « urgentes » actif"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					size: "sm",
					className: "h-7",
					onClick: () => setUrgentFilter(false),
					children: "Voir tout"
				})]
			}),
			loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotificationSkeleton, {}) : displayed.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotificationsEmptyState, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [groups.map(({ label, items }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotificationGroup, {
				label,
				items,
				onMarkRead: markRead,
				onDelete: deleteNotification
			}, label)), lookRest.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-6",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookFold, {
					id: "notifs-anciennes",
					title: "Notifications plus anciennes",
					sub: lookRest.length === 1 ? "1 notification" : `${lookRest.length} notifications`,
					last: true,
					children: groupByDay(lookRest).map(({ label, items }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotificationGroup, {
						label,
						items,
						onMarkRead: markRead,
						onDelete: deleteNotification
					}, label))
				})
			})] })
		]
	});
};
//#endregion
export { Notifications as default };
