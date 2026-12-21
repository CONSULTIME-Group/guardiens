import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { a as useLocation$1, n as NavLink, o as useNavigate$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { r as isLookOn } from "./lookPreview-BVTqDLEb.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { c as trackEvent, s as trackCtaClick } from "./analytics-B-PSPMub.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as lazyWithRetry } from "./lazyWithRetry-B5uZHtWX.mjs";
import { i as MemberSidebarSnow, r as MemberSidebarSeason } from "./HeroSnow-C6A4b8sn.mjs";
import { t as BrandWordmark } from "./BrandWordmark-EL25SVuh.mjs";
import { t as CalendarCheck } from "../_libs/lucide-react21.mjs";
import { t as Calendar } from "../_libs/lucide-react25.mjs";
import { t as Crown } from "../_libs/lucide-react53.mjs";
import { t as Ellipsis } from "../_libs/lucide-react60.mjs";
import { t as Globe } from "../_libs/lucide-react72.mjs";
import { t as Handshake } from "../_libs/lucide-react78.mjs";
import { t as House } from "../_libs/lucide-react84.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { t as Menu } from "../_libs/lucide-react111.mjs";
import { t as MessageCircle } from "../_libs/lucide-react112.mjs";
import { t as MessageSquare } from "../_libs/lucide-react113.mjs";
import { t as PawPrint } from "../_libs/lucide-react120.mjs";
import { t as Plus } from "../_libs/lucide-react124.mjs";
import { t as Search } from "../_libs/lucide-react133.mjs";
import { t as User } from "../_libs/lucide-react160.mjs";
import { r as useFeatureFlag } from "./useFeatureFlag-DL25ql65.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { i as SheetDescription, o as SheetTitle, r as SheetContent, s as SheetTrigger, t as Sheet } from "./sheet-DGgMQ8EH.mjs";
import { n as useChromeVisibility } from "./ChromeVisibility-CwQs55Sr.mjs";
import { t as formatFirstName } from "./formatFirstName-BSQ3QQx9.mjs";
import { i as useKeysEnabled } from "./useKeysGrades-Bz7u7-47.mjs";
import { i as lookSecondTab, r as lookMenuBadge } from "./lookMenu-DP4V_1t2.mjs";
import { a as sheetBadge, n as entryBadge, r as flattenNavGroups, t as buildNavGroups } from "./navModel-nOXgjbDG.mjs";
import { t as useNavBadgeCounts } from "./useNavBadgeCounts-20J9iL0X.mjs";
import { t as UserMenu } from "./UserMenu-B0sVgmVL.mjs";
import { r as PUBLISH_PATH } from "./publishChoices-rOj7GWBS.mjs";
import { t as OUTINGS_FLAG } from "./outingsFlag-p9Wh8PR7.mjs";
import { t as useSubscriptionAccess } from "./useSubscriptionAccess-D-ZuhXI-.mjs";
import { t as ActivateRoleDialog } from "./ActivateRoleDialog-Brhq7iLm.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/Navigation-DzbujD5T.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Règle unique d'affichage du bouton flottant central de la barre basse.
*
* Le bouton flottant ne s'affiche pas quand la page porte déjà une action
* primaire ou une barre d'action collante : parcours de création et d'édition,
* pages de détail avec appel à l'action, réglages et abonnement.
*
* Les quatre onglets de la barre restent toujours visibles : seul le bouton
* central disparaît.
*/
/** Routes exactes sans bouton flottant. */
var NO_FAB_EXACT = /* @__PURE__ */ new Set([
	"/sits/create",
	"/sits/new",
	"/petites-missions/creer",
	"/publier",
	"/questions/nouvelle",
	"/profile",
	"/settings",
	"/mon-abonnement"
]);
/** Préfixes sans bouton flottant. */
var NO_FAB_PREFIXES = [
	"/onboarding",
	"/review",
	"/messages/"
];
/** Pages de détail ou d'édition qui portent leur propre action primaire. */
var NO_FAB_PATTERNS = [
	/^\/sits\/[^/]+\/edit$/,
	/^\/sits\/[^/]+$/,
	/^\/annonces\/[^/]+$/,
	/^\/petites-missions\/[^/]+$/,
	/^\/gardiens\/[^/]+$/
];
/** Sous chemins qui restent des pages de liste ou de navigation. */
var KEEP_FAB_EXACT = /* @__PURE__ */ new Set(["/annonces/international", "/petites-missions/lyon"]);
var KEEP_FAB_PREFIXES = [];
var isFabHidden = (pathname) => {
	const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
	if (KEEP_FAB_EXACT.has(path)) return false;
	if (KEEP_FAB_PREFIXES.some((p) => path === p || path.startsWith(`${p}/`))) return false;
	if (NO_FAB_EXACT.has(path)) return true;
	if (NO_FAB_PREFIXES.some((p) => path === p || path.startsWith(`${p}/`) || path.startsWith(p))) return true;
	return NO_FAB_PATTERNS.some((re) => re.test(path));
};
function bottomNavFab(path, _isOwnerView) {
	if (path === "/sorties" || path === "/sorties/") return {
		to: "/sorties/proposer",
		label: "Proposer",
		ariaLabel: "Proposer une sortie",
		icon: "plus"
	};
	if (path.startsWith("/petites-missions")) return {
		to: "/petites-missions/creer",
		label: "Publier",
		ariaLabel: "Publier",
		icon: "plus"
	};
	return {
		to: "/publier",
		label: "Publier",
		ariaLabel: "Publier",
		icon: "plus"
	};
}
var MAX_LENGTH = 1e3;
var FeedbackDialog = ({ open, onOpenChange }) => {
	const { user } = useAuth();
	const [message, setMessage] = (0, import_react.useState)("");
	const [sending, setSending] = (0, import_react.useState)(false);
	const handleSubmit = async () => {
		const trimmed = message.trim();
		if (!trimmed || !user) return;
		setSending(true);
		const { error } = await supabase.from("contact_messages").insert({
			email: user.email || "",
			name: user.firstName || "Utilisateur",
			subject: "Feedback utilisateur",
			message: trimmed,
			source: "feedback"
		});
		setSending(false);
		if (error) {
			toast.error("Une erreur est survenue, veuillez réessayer.", { duration: 5e3 });
			return;
		}
		toast.success("Merci, on a bien reçu votre retour.", { duration: 3e3 });
		setMessage("");
		onOpenChange(false);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "sm:max-w-md",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
					className: "text-lg font-semibold",
					children: "Votre avis nous aide à avancer"
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Parce que votre avis compte pour améliorer chaque jour un peu plus la plateforme, dites-nous ce qui fonctionne, ce qui coince, ou ce que vous aimeriez voir."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						value: message,
						onChange: (e) => setMessage(e.target.value.slice(0, MAX_LENGTH)),
						placeholder: "Un bug ? Une idée ? Quelque chose qui vous a manqué ?",
						rows: 5,
						maxLength: MAX_LENGTH,
						className: "resize-none"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "absolute bottom-2 right-3 text-xs text-muted-foreground",
						children: [
							message.length,
							"/",
							MAX_LENGTH
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, {
					className: "gap-2 sm:gap-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						onClick: () => onOpenChange(false),
						disabled: sending,
						children: "Annuler"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: handleSubmit,
						disabled: !message.trim() || sending,
						children: [sending && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-2 h-4 w-4 animate-spin" }), "Envoyer"]
					})]
				})
			]
		})
	});
};
var PremiumGateDialog = ({ open, onClose, featureName }) => {
	const navigate = useNavigate$1();
	const description = `Activez votre espace gardien pour accéder à ${featureName}. C'est gratuit.`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange: (v) => !v && onClose(),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "sm:max-w-md",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, {
				className: "text-center items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crown, { className: "h-10 w-10 text-amber-500" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
						className: "text-lg",
						children: "Fonctionnalité réservée à l'espace gardien"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
						className: "text-sm text-muted-foreground text-center",
						children: description
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-2 pt-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: () => {
						trackCtaClick("premium_gate_activate", "premium_gate_dialog", { feature: featureName });
						onClose();
						navigate("/mon-abonnement");
					},
					children: "Activer mon espace gardien"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					onClick: onClose,
					children: "Pas maintenant"
				})]
			})]
		})
	});
};
var NotificationBell = lazyWithRetry(() => import("./NotificationBell-BS5gKrNy.mjs"));
var MessageBell = lazyWithRetry(() => import("./MessageBell-Cik71g82.mjs"));
var KeysIdentityBits = lazyWithRetry(() => import("./Carnet-vthtaUPZ.mjs").then((n) => n.r).then((m) => ({ default: m.KeysIdentityBits })));
var LookMenu = lazyWithRetry(() => import("./LookMenu-DtrAD5x_.mjs"));
var GroupLabel = ({ label }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
	className: "px-4 pt-2 pb-1 first:pt-1 text-[10px] font-semibold tracking-widest uppercase text-muted-foreground select-none",
	children: label
});
var SidebarItem = ({ to, icon: Icon, label, badge, beta }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(NavLink, {
	to,
	className: ({ isActive }) => cn("flex items-center gap-3 px-4 py-2 rounded-lg text-sm font-medium transition-colors relative", isActive ? "bg-primary/8 text-primary before:absolute before:left-0 before:top-1/2 before:-translate-y-1/2 before:w-[3px] before:h-5 before:rounded-r before:bg-primary" : "text-muted-foreground hover:bg-accent hover:text-foreground"),
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
			className: "h-[18px] w-[18px]",
			strokeWidth: 1.8
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "flex-1 truncate",
			children: label
		}),
		beta && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-[11px] leading-none uppercase tracking-wider font-bold bg-warning/15 text-warning-foreground px-1.5 py-0.5 rounded",
			children: "Bêta"
		}),
		badge !== void 0 && badge > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "bg-destructive text-destructive-foreground text-[10px] rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 font-semibold tabular-nums",
			children: badge > 99 ? "99+" : badge
		})
	]
});
/**
* Lot D3 (09/11/2026) : sur l'accueil, le bouton « Publier » du menu passe en
* contour, l'accueil porte déjà le seul bouton plein de l'écran.
*/
var sidebarPublishVariant = (pathname) => pathname === "/dashboard" ? "outline" : "default";
var Sidebar = ({ showHeaderBells = true }) => {
	const { user, activeRole, setActiveRole } = useAuth();
	const navigate = useNavigate$1();
	const { pathname } = useLocation$1();
	const { hasAccess } = useSubscriptionAccess();
	const { unreadCount, ownerInboxCount, sitterActionCount, missionBadgeCount } = useNavBadgeCounts(user?.id);
	const [feedbackOpen, setFeedbackOpen] = (0, import_react.useState)(false);
	const [gateOpen, setGateOpen] = (0, import_react.useState)(false);
	const [gateFeature, setGateFeature] = (0, import_react.useState)("");
	const [roleDialogOpen, setRoleDialogOpen] = (0, import_react.useState)(false);
	const [roleDialogTarget, setRoleDialogTarget] = (0, import_react.useState)("proprio");
	const effectiveRole = user?.role === "both" ? activeRole : user?.role;
	const navBadges = {
		sits: effectiveRole === "owner" ? ownerInboxCount : sitterActionCount,
		messages: unreadCount,
		entraide: missionBadgeCount
	};
	const isSitterLocked = effectiveRole === "sitter" && !hasAccess;
	const outingsOpen = useFeatureFlag(OUTINGS_FLAG).enabled;
	const { enabled: rewardsOpen } = useKeysEnabled();
	const groups = buildNavGroups(effectiveRole === "owner" ? "owner" : "sitter", isSitterLocked, outingsOpen, rewardsOpen);
	const navRef = (0, import_react.useRef)(null);
	const [navScrolled, setNavScrolled] = (0, import_react.useState)(false);
	const handleNavScroll = () => {
		const el = navRef.current;
		if (!el) return;
		const next = el.scrollTop > 8;
		setNavScrolled((prev) => prev === next ? prev : next);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
		className: "hidden md:flex flex-col w-64 border-r border-border bg-card h-screen sticky top-0",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-6 pt-4 pb-3 flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/",
					"aria-label": "Guardiens, accueil",
					className: "font-heading text-2xl font-bold tracking-tight rounded-md transition-colors hover:opacity-80",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrandWordmark, {
						heightClass: "h-10 inline-block align-middle",
						text: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-primary",
							"aria-hidden": "true",
							children: "g"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-foreground",
							"aria-hidden": "true",
							children: "uardiens"
						})] })
					})
				}), showHeaderBells && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
						fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-9 h-9",
							"aria-hidden": true
						}),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageBell, {})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
						fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-9 h-9",
							"aria-hidden": true
						}),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotificationBell, {})
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-3 mb-3 flex items-center gap-3 rounded-2xl border border-[#EADFCD] bg-[#FBF6EC] px-3 py-2.5",
				"data-testid": "sidebar-identity",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "relative shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserMenu, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
						fallback: null,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeysIdentityBits, { part: "badge" })
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "flex min-w-0 flex-col",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "truncate text-[15px] font-semibold text-foreground",
						"data-testid": "sidebar-identity-name",
						children: formatFirstName(user?.firstName) || "Mon compte"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
						fallback: null,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeysIdentityBits, { part: "line" })
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FeedbackDialog, {
				open: feedbackOpen,
				onOpenChange: setFeedbackOpen
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PremiumGateDialog, {
				open: gateOpen,
				onClose: () => setGateOpen(false),
				featureName: gateFeature
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ActivateRoleDialog, {
				open: roleDialogOpen,
				onClose: () => setRoleDialogOpen(false),
				targetRole: roleDialogTarget
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				"aria-hidden": navScrolled,
				className: cn("overflow-hidden transition-[max-height,opacity] duration-300 ease-in-out motion-reduce:transition-none", navScrolled ? "max-h-0 opacity-0 pointer-events-none" : "max-h-[220px] opacity-100"),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "px-3 pb-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center bg-accent rounded-lg p-1 gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							tabIndex: navScrolled ? -1 : void 0,
							onClick: () => {
								if (user?.role === "both" || user?.role === "owner") setActiveRole("owner", "menu_lateral");
								else {
									setRoleDialogTarget("proprio");
									setRoleDialogOpen(true);
								}
							},
							className: cn("flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium transition-colors", (user?.role === "both" || user?.role === "owner") && activeRole === "owner" ? "bg-primary text-primary-foreground shadow-sm" : user?.role === "sitter" ? "text-muted-foreground/60 hover:text-muted-foreground" : "text-muted-foreground hover:text-foreground"),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PawPrint, { className: "h-3.5 w-3.5" }),
								"Propriétaire",
								user?.role === "sitter" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-[11px] w-[11px]" })
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							tabIndex: navScrolled ? -1 : void 0,
							onClick: () => {
								if (user?.role === "both" || user?.role === "sitter") setActiveRole("sitter", "menu_lateral");
								else {
									setRoleDialogTarget("gardien");
									setRoleDialogOpen(true);
								}
							},
							className: cn("flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium transition-colors", (user?.role === "both" || user?.role === "sitter") && activeRole === "sitter" ? "bg-primary text-primary-foreground shadow-sm" : user?.role === "owner" ? "text-muted-foreground/60 hover:text-muted-foreground" : "text-muted-foreground hover:text-foreground"),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "h-3.5 w-3.5" }),
								"Gardien",
								user?.role === "owner" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-[11px] w-[11px]" })
							]
						})]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "px-3 pb-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						tabIndex: navScrolled ? -1 : void 0,
						variant: sidebarPublishVariant(pathname),
						className: "w-full gap-2",
						onClick: () => navigate(PUBLISH_PATH),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }), "Publier"]
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
				ref: navRef,
				onScroll: handleNavScroll,
				className: "flex-1 px-3 overflow-y-auto",
				"aria-label": "Navigation principale",
				children: groups.map((group) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GroupLabel, { label: group.label }), group.entries.map((entry) => entry.premiumLock ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => {
						setGateFeature(entry.premiumLock);
						setGateOpen(true);
					},
					className: "flex items-center gap-3 px-4 py-2 rounded-lg text-sm font-medium transition-colors text-muted-foreground hover:bg-accent hover:text-foreground w-full text-left",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(entry.icon, {
							className: "h-[18px] w-[18px]",
							strokeWidth: 1.8
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "flex-1 truncate",
							children: entry.label
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crown, { className: "h-[11px] w-[11px] text-warning ml-1" })
					]
				}, entry.to) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SidebarItem, {
					to: entry.to,
					icon: entry.icon,
					label: entry.label,
					badge: entryBadge(entry, navBadges),
					beta: entry.beta
				}, entry.to))] }, group.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MemberSidebarSeason, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MemberSidebarSnow, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "p-2 border-t border-border",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "outline",
					onClick: () => setFeedbackOpen(true),
					className: "w-full justify-start gap-2 text-sm text-foreground/60 border-dashed hover:text-foreground hover:border-foreground/30",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "h-[15px] w-[15px]" }),
						"Donner mon avis",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "ml-auto rounded-full bg-[#F1E6D4] px-[7px] py-px text-[10.5px] font-semibold text-[#8A5D3B]",
							children: "bêta"
						})
					]
				})
			})
		]
	});
};
var BottomNav = () => {
	const location = useLocation$1();
	const { user, activeRole, setActiveRole } = useAuth();
	const { hasAccess } = useSubscriptionAccess();
	const { unreadCount, ownerInboxCount, sitterActionCount, missionBadgeCount } = useNavBadgeCounts(user?.id);
	const [sheetOpen, setSheetOpen] = (0, import_react.useState)(false);
	const [feedbackOpen, setFeedbackOpen] = (0, import_react.useState)(false);
	const [gateOpen, setGateOpen] = (0, import_react.useState)(false);
	const [gateFeature, setGateFeature] = (0, import_react.useState)("");
	const [roleDialogOpen, setRoleDialogOpen] = (0, import_react.useState)(false);
	const [roleDialogTarget, setRoleDialogTarget] = (0, import_react.useState)("proprio");
	const effectiveRole = user?.role === "both" ? activeRole : user?.role;
	const navBadges = {
		sits: effectiveRole === "owner" ? ownerInboxCount : sitterActionCount,
		messages: unreadCount,
		entraide: missionBadgeCount
	};
	const navigate = useNavigate$1();
	const { bottomNavHidden } = useChromeVisibility();
	const pillRef = (0, import_react.useRef)(null);
	(0, import_react.useLayoutEffect)(() => {
		if (typeof window === "undefined") return;
		if (bottomNavHidden) {
			document.documentElement.style.setProperty("--bottom-nav-h", "0px");
			return;
		}
		const el = pillRef.current;
		if (!el) return;
		const apply = () => {
			const h = Math.round(el.getBoundingClientRect().height);
			document.documentElement.style.setProperty("--bottom-nav-h", `${h}px`);
		};
		apply();
		let ro = null;
		if (typeof ResizeObserver !== "undefined") {
			ro = new ResizeObserver(apply);
			ro.observe(el);
		}
		window.addEventListener("resize", apply);
		return () => {
			ro?.disconnect();
			window.removeEventListener("resize", apply);
			document.documentElement.style.setProperty("--bottom-nav-h", "0px");
		};
	}, [bottomNavHidden]);
	const isOwnerView = effectiveRole === "owner";
	const path = location.pathname;
	const fab = bottomNavFab(path, isOwnerView);
	const look = isLookOn();
	const second = lookSecondTab(isOwnerView ? "owner" : "sitter");
	const leftTabs = [{
		to: "/dashboard",
		icon: House,
		label: "Accueil",
		badge: isOwnerView ? ownerInboxCount : 0
	}, look ? {
		to: second.to,
		icon: isOwnerView ? Search : Calendar,
		label: second.label,
		badge: 0
	} : isOwnerView ? {
		to: "/sits",
		icon: Calendar,
		label: "Annonces",
		badge: ownerInboxCount
	} : {
		to: "/search",
		icon: Search,
		label: "Recherche",
		badge: 0
	}];
	const rightTabs = look ? [{
		to: "/messages",
		icon: MessageCircle,
		label: "Messages",
		badge: unreadCount
	}] : [{
		to: "/petites-missions",
		icon: Handshake,
		label: "Entraide",
		badge: missionBadgeCount
	}];
	const fabHidden = isFabHidden(path);
	const isSitterLocked = effectiveRole === "sitter" && !hasAccess;
	const outingsOpen = useFeatureFlag(OUTINGS_FLAG).enabled;
	const { enabled: rewardsOpen } = useKeysEnabled();
	const sheetEntries = flattenNavGroups(buildNavGroups(isOwnerView ? "owner" : "sitter", isSitterLocked, outingsOpen, rewardsOpen));
	const moreBadge = look ? lookMenuBadge(navBadges) : sheetBadge(navBadges);
	const pickRole = (target) => {
		if (user?.role === "both" || user?.role === target) {
			setActiveRole(target, "menu_plus");
			return;
		}
		setSheetOpen(false);
		setRoleDialogTarget(target === "owner" ? "proprio" : "gardien");
		setRoleDialogOpen(true);
	};
	const renderTab = (item) => {
		const isActive = path === item.to || path.startsWith(item.to + "/");
		const isGated = isSitterLocked && item.to === "/search";
		const inner = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: cn("absolute top-0 left-1/2 -translate-x-1/2 h-[3px] w-7 rounded-b-full bg-primary transition-all duration-300", isActive ? "opacity-100 scale-x-100" : "opacity-0 scale-x-50"),
				"aria-hidden": "true"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(item.icon, {
						className: cn(look ? "h-6 w-6" : "h-5 w-5", "transition-transform duration-200"),
						strokeWidth: isActive ? 2.2 : 1.8
					}),
					isGated && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crown, { className: "h-[9px] w-[9px] text-warning absolute -top-1 -right-1.5" }),
					item.badge !== void 0 && item.badge > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "absolute -top-1.5 -right-2 bg-destructive text-destructive-foreground text-[9px] rounded-full min-w-[16px] h-[16px] flex items-center justify-center px-1 font-bold tabular-nums border-2 border-card",
						children: item.badge > 99 ? "99+" : item.badge
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: cn(look ? "text-[13px]" : "text-[10px]", "font-medium tracking-tight truncate max-w-full px-0.5 leading-tight"),
				children: item.label
			})
		] });
		const baseCls = cn("flex flex-col items-center justify-center flex-1 h-full min-h-[44px] gap-1 relative min-w-0 pt-1.5 transition-colors active:scale-95 duration-150", isActive ? "text-primary" : "text-muted-foreground hover:text-foreground");
		if (isGated) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			onClick: () => {
				setGateFeature("la recherche d'annonces");
				setGateOpen(true);
			},
			className: baseCls,
			children: inner
		}, item.to);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavLink, {
			to: item.to,
			className: baseCls,
			children: inner
		}, item.to);
	};
	if (bottomNavHidden) return null;
	const sheetItemCls = (active) => cn("flex items-center gap-3 px-4 py-3 min-h-[44px] rounded-lg text-sm font-medium transition-colors relative", active ? "bg-primary/8 text-primary" : "text-muted-foreground hover:bg-accent hover:text-foreground");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FeedbackDialog, {
			open: feedbackOpen,
			onOpenChange: setFeedbackOpen
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PremiumGateDialog, {
			open: gateOpen,
			onClose: () => setGateOpen(false),
			featureName: gateFeature
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ActivateRoleDialog, {
			open: roleDialogOpen,
			onClose: () => setRoleDialogOpen(false),
			targetRole: roleDialogTarget
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
			ref: pillRef,
			className: "md:hidden fixed bottom-[var(--cookie-banner-h,0px)] left-0 right-0 z-50 pointer-events-none px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))]",
			"aria-label": "Navigation mobile",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				"data-nav-pill": true,
				className: "pointer-events-auto mx-auto max-w-md bg-card border border-border/60 shadow-[0_20px_50px_-12px_hsl(var(--primary)/0.18)] rounded-3xl h-16 flex items-center justify-between px-1.5 relative",
				children: [
					leftTabs.map(renderTab),
					!fabHidden && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "relative flex-1 flex justify-center -mt-7",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								trackEvent("bottom_nav_fab_clicked", {
									source: "bottom_nav",
									metadata: {
										label: fab.label,
										to: fab.to,
										role: isOwnerView ? "owner" : "sitter",
										path
									}
								});
								navigate(fab.to);
							},
							"aria-label": fab.ariaLabel,
							className: "group flex flex-col items-center justify-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								"data-look-fab": look ? "pinceau" : void 0,
								style: look ? {
									backgroundImage: "url(/look/pinceau-court.webp)",
									backgroundSize: "100% 100%"
								} : void 0,
								className: look ? "w-[62px] h-[52px] flex items-center justify-center text-[hsl(40_60%_96%)] transition-transform duration-200 active:scale-90" : "w-14 h-14 bg-primary rounded-2xl shadow-lg shadow-primary/30 flex items-center justify-center text-primary-foreground transition-all duration-200 active:scale-90 group-hover:shadow-xl group-hover:shadow-primary/40 group-hover:-translate-y-0.5",
								children: fab.icon === "availability" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarCheck, {
									className: "h-7 w-7",
									strokeWidth: 2
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
									className: "h-7 w-7 transition-transform duration-300 group-active:rotate-90",
									strokeWidth: 2
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mt-1.5 text-primary font-heading italic text-[12px] font-semibold tracking-tight leading-none animate-in fade-in slide-in-from-bottom-1 duration-300",
								children: fab.label
							}, fab.label)]
						})
					}),
					rightTabs.map(renderTab),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Sheet, {
						open: sheetOpen,
						onOpenChange: setSheetOpen,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTrigger, {
							asChild: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								className: "flex flex-col items-center justify-center flex-1 h-full min-h-[44px] gap-1 text-muted-foreground hover:text-foreground transition-colors min-w-0 relative pt-1.5 active:scale-95 duration-150",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative",
									children: [look ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, {
										className: "h-6 w-6",
										strokeWidth: 1.8
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ellipsis, {
										className: "h-5 w-5",
										strokeWidth: 1.8
									}), moreBadge > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "absolute -top-1.5 -right-2 bg-destructive text-destructive-foreground text-[9px] rounded-full min-w-[16px] h-[16px] flex items-center justify-center px-1 font-bold tabular-nums border-2 border-card",
										children: moreBadge > 99 ? "99+" : moreBadge
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: cn(look ? "text-[13px]" : "text-[10px]", "font-medium tracking-tight leading-tight"),
									children: look ? "Menu" : "Plus"
								})]
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
							side: "bottom",
							className: "rounded-t-2xl max-h-[80vh] overflow-y-auto",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, {
									className: "sr-only",
									children: "Menu"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, {
									className: "sr-only",
									children: "Accueil du site, bascule de rôle et navigation principale."
								}),
								look ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
									fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "min-h-[420px]",
										"aria-hidden": true
									}),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookMenu, {
										role: isOwnerView ? "owner" : "sitter",
										outingsOpen,
										rewardsOpen,
										badges: navBadges,
										onClose: () => setSheetOpen(false),
										onPickRole: pickRole,
										onFeedback: () => setFeedbackOpen(true),
										onPremiumGate: (f) => {
											setGateFeature(f);
											setGateOpen(true);
										}
									})
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
										to: "/",
										onClick: () => setSheetOpen(false),
										"aria-label": "Accueil du site",
										className: "flex items-center gap-3 px-4 py-3 mb-3 min-h-[44px] rounded-lg text-sm font-medium text-foreground hover:bg-accent transition-colors",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, {
											className: "h-5 w-5",
											strokeWidth: 1.8,
											"aria-hidden": "true"
										}), "Accueil du site"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mb-4",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground mb-2 font-medium",
											children: "Profil actif"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center bg-accent rounded-lg p-1 gap-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												onClick: () => {
													if (user?.role === "both" || user?.role === "owner") setActiveRole("owner", "menu_plus");
													else {
														setSheetOpen(false);
														setRoleDialogTarget("proprio");
														setRoleDialogOpen(true);
													}
												},
												className: cn("flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-md text-sm font-medium transition-colors", (user?.role === "both" || user?.role === "owner") && activeRole === "owner" ? "bg-primary text-primary-foreground shadow-sm" : user?.role === "sitter" ? "text-muted-foreground/60" : "text-muted-foreground"),
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PawPrint, { className: "h-4 w-4" }),
													" Propriétaire",
													user?.role === "sitter" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-[11px] w-[11px]" })
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												onClick: () => {
													if (user?.role === "both" || user?.role === "sitter") setActiveRole("sitter", "menu_plus");
													else {
														setSheetOpen(false);
														setRoleDialogTarget("gardien");
														setRoleDialogOpen(true);
													}
												},
												className: cn("flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-md text-sm font-medium transition-colors", (user?.role === "both" || user?.role === "sitter") && activeRole === "sitter" ? "bg-primary text-primary-foreground shadow-sm" : user?.role === "owner" ? "text-muted-foreground/60" : "text-muted-foreground"),
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "h-4 w-4" }),
													" Gardien",
													user?.role === "owner" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-[11px] w-[11px]" })
												]
											})]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1",
										children: [sheetEntries.map((entry) => {
											const badge = entryBadge(entry, navBadges);
											const inner = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(entry.icon, {
													className: "h-5 w-5",
													strokeWidth: 1.8,
													"aria-hidden": "true"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "flex-1 truncate text-left",
													children: entry.label
												}),
												entry.beta && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[11px] leading-none uppercase tracking-wider font-bold bg-warning/15 text-warning-foreground px-1.5 py-0.5 rounded",
													children: "Bêta"
												}),
												entry.premiumLock && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crown, {
													className: "h-[11px] w-[11px] text-warning ml-1",
													"aria-hidden": "true"
												}),
												badge > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "bg-destructive text-destructive-foreground text-[10px] rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 font-semibold tabular-nums",
													children: badge > 99 ? "99+" : badge
												})
											] });
											if (entry.premiumLock) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => {
													setSheetOpen(false);
													setGateFeature(entry.premiumLock);
													setGateOpen(true);
												},
												className: cn(sheetItemCls(false), "w-full"),
												children: inner
											}, entry.to);
											return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavLink, {
												to: entry.to,
												onClick: () => setSheetOpen(false),
												className: ({ isActive }) => sheetItemCls(isActive),
												children: inner
											}, entry.to);
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "border-t border-border/50 pt-3 mt-3",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												variant: "outline",
												onClick: () => {
													setSheetOpen(false);
													setFeedbackOpen(true);
												},
												className: "w-full justify-start gap-2 text-sm text-foreground/60 border-dashed hover:text-foreground hover:border-foreground/30",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "h-[15px] w-[15px]" }), "Donner mon avis"]
											})
										})]
									})
								] })
							]
						})]
					})
				]
			})
		})
	] });
};
//#endregion
export { Sidebar as n, BottomNav as t };
