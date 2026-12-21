import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { a as useLocation$1, i as Outlet$1, n as NavLink, o as useNavigate$1, r as Navigate } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as ArrowLeft } from "../_libs/lucide-react5.mjs";
import { t as Award } from "../_libs/lucide-react9.mjs";
import { i as Bug, n as ChartLine, r as CalendarHeart, t as LayoutDashboard } from "../_libs/lucide-react19.mjs";
import { t as Building2 } from "../_libs/lucide-react20.mjs";
import { t as CalendarCheck } from "../_libs/lucide-react21.mjs";
import { t as ChartColumn } from "../_libs/lucide-react29.mjs";
import { t as ChevronDown } from "../_libs/lucide-react32.mjs";
import { t as ChevronLeft } from "../_libs/lucide-react33.mjs";
import { t as ChevronRight } from "../_libs/lucide-react34.mjs";
import { t as ChevronUp } from "../_libs/lucide-react35.mjs";
import { t as CircleQuestionMark } from "../_libs/lucide-react40.mjs";
import { t as Compass } from "../_libs/lucide-react49.mjs";
import { t as FileText } from "../_libs/lucide-react66.mjs";
import { t as Flag } from "../_libs/lucide-react67.mjs";
import { t as Footprints } from "../_libs/lucide-react68.mjs";
import { t as Handshake } from "../_libs/lucide-react78.mjs";
import { t as HeartHandshake } from "../_libs/lucide-react80.mjs";
import { t as Inbox } from "../_libs/lucide-react90.mjs";
import { t as Lightbulb } from "../_libs/lucide-react98.mjs";
import { t as LogOut } from "../_libs/lucide-react102.mjs";
import { t as MailCheck } from "../_libs/lucide-react103.mjs";
import { t as Mail } from "../_libs/lucide-react104.mjs";
import { t as MapPin } from "../_libs/lucide-react106.mjs";
import { t as Map } from "../_libs/lucide-react107.mjs";
import { t as Megaphone } from "../_libs/lucide-react109.mjs";
import { t as Menu } from "../_libs/lucide-react111.mjs";
import { t as MessageSquare } from "../_libs/lucide-react113.mjs";
import { t as PawPrint } from "../_libs/lucide-react120.mjs";
import { t as Scale } from "../_libs/lucide-react131.mjs";
import { t as ScrollText } from "../_libs/lucide-react132.mjs";
import { t as Send } from "../_libs/lucide-react134.mjs";
import { t as Settings } from "../_libs/lucide-react136.mjs";
import { t as ShieldCheck } from "../_libs/lucide-react139.mjs";
import { t as Sparkles } from "../_libs/lucide-react143.mjs";
import { t as Sprout } from "../_libs/lucide-react144.mjs";
import { t as Star } from "../_libs/lucide-react146.mjs";
import { t as Stethoscope } from "../_libs/lucide-react147.mjs";
import { t as TriangleAlert } from "../_libs/lucide-react156.mjs";
import { t as UserX } from "../_libs/lucide-react159.mjs";
import { t as Users } from "../_libs/lucide-react161.mjs";
import { t as Wrench } from "../_libs/lucide-react166.mjs";
import { t as X } from "../_libs/lucide-react167.mjs";
import { t as useAdmin } from "./useAdmin-Ce4K94I0.mjs";
import { D as workListBadgeLabel, E as useWorkList, O as workListBadgeText } from "./useWorkList-wzjp_Iy4.mjs";
import { a as newsText, c as useAdminNews, i as newsLabel, o as newsTotalLabel, r as markAdminNewsSeen } from "./useAdminNews-CIDVzTzC.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminLayout-BUCVql6j.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Pastille chiffrée du menu admin. Lot ADM14 : une seule pastille, sur la vue
* d'ensemble (workListBadgeText, src/hooks/useWorkList.ts).
*/
var AdminBadgePill = ({ text, label, compact = false, className }) => {
	const shown = compact && text !== "?" && Number(text) > 99 ? "99+" : text;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: cn("bg-destructive text-destructive-foreground font-bold rounded-full flex items-center justify-center", compact ? "text-[9px] min-w-[14px] h-[14px] px-0.5" : "text-[10px] min-w-[18px] h-[18px] px-1", className),
		title: label,
		"aria-label": label,
		"data-testid": "admin-badge",
		children: shown
	});
};
/**
* Lot ADM14 : compteur gris des nouveautés (annonces, besoins) depuis la
* dernière visite de la page. Une information, jamais une tâche : ni rouge, ni
* compté dans la pastille de la vue d'ensemble.
*/
var AdminNewsPill = ({ text, label, compact = false, className }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
	className: cn("border border-border bg-muted text-foreground font-semibold rounded-full flex items-center justify-center", compact ? "text-[9px] min-w-[14px] h-[14px] px-0.5" : "text-[10px] min-w-[18px] h-[18px] px-1", className),
	title: label,
	"aria-label": label,
	"data-testid": "admin-news",
	children: text
});
var adminNavGroups = [
	{
		label: "AU QUOTIDIEN",
		items: [
			{
				to: "/admin",
				icon: LayoutDashboard,
				label: "Vue d'ensemble",
				end: true,
				workList: true
			},
			{
				to: "/admin/listings",
				icon: Megaphone,
				label: "Annonces",
				news: "listings"
			},
			{
				to: "/admin/small-missions",
				icon: Handshake,
				label: "Entraide",
				news: "entraide"
			},
			{
				to: "/admin/sorties",
				icon: CalendarHeart,
				label: "Sorties"
			},
			{
				to: "/admin/balades",
				icon: Footprints,
				label: "Balades"
			},
			{
				to: "/admin/users",
				icon: Users,
				label: "Utilisateurs"
			},
			{
				to: "/admin/contact-messages",
				icon: Mail,
				label: "Messages contact"
			},
			{
				to: "/admin/errors",
				icon: Bug,
				label: "Erreurs"
			}
		]
	},
	{
		label: "CHAQUE SEMAINE",
		items: [
			{
				to: "/admin/traffic",
				icon: ChartColumn,
				label: "Trafic"
			},
			{
				to: "/admin/alma",
				icon: Sparkles,
				label: "Alma"
			},
			{
				to: "/admin/pilotage-entraide",
				icon: ChartLine,
				label: "Pilotage entraide"
			}
		]
	},
	{
		label: "MEMBRES ET GARDES",
		tool: true,
		items: [
			{
				to: "/admin/sits-management",
				icon: CalendarCheck,
				label: "Gardes"
			},
			{
				to: "/admin/reports",
				icon: Flag,
				label: "Signalements"
			},
			{
				to: "/admin/verifications",
				icon: ShieldCheck,
				label: "Vérifications ID"
			},
			{
				to: "/admin/reviews",
				icon: Star,
				label: "Avis"
			},
			{
				to: "/admin/review-disputes",
				icon: TriangleAlert,
				label: "Contestations"
			},
			{
				to: "/admin/demandes-suppression",
				icon: UserX,
				label: "Demandes RGPD"
			}
		]
	},
	{
		label: "COMMUNAUTÉ",
		tool: true,
		items: [
			{
				to: "/admin/associations",
				icon: Building2,
				label: "Associations"
			},
			{
				to: "/admin/experiences",
				icon: Award,
				label: "Expériences"
			},
			{
				to: "/admin/skills",
				icon: Lightbulb,
				label: "Compétences"
			},
			{
				to: "/admin/messages",
				icon: MessageSquare,
				label: "Messagerie"
			}
		]
	},
	{
		label: "EMAILS",
		tool: true,
		items: [
			{
				to: "/admin/emails",
				icon: MailCheck,
				label: "Santé email"
			},
			{
				to: "/admin/emails-transactionnels",
				icon: Inbox,
				label: "Emails transactionnels"
			},
			{
				to: "/admin/nurturing",
				icon: Sprout,
				label: "Nurturing"
			},
			{
				to: "/admin/envois-groupes",
				icon: Send,
				label: "Envois groupés",
				end: true
			},
			{
				to: "/admin/envois-groupes/stats",
				icon: ChartColumn,
				label: "Stats campagnes"
			}
		]
	},
	{
		label: "CONTENU ET SYSTÈME",
		tool: true,
		items: [
			{
				to: "/admin/articles",
				icon: FileText,
				label: "Articles"
			},
			{
				to: "/admin/faq",
				icon: CircleQuestionMark,
				label: "FAQ"
			},
			{
				to: "/admin/guides",
				icon: Compass,
				label: "Guides locaux"
			},
			{
				to: "/admin/city-pages",
				icon: MapPin,
				label: "Pages villes"
			},
			{
				to: "/admin/departments",
				icon: Map,
				label: "Départements"
			},
			{
				to: "/admin/breeds",
				icon: PawPrint,
				label: "Fiches de race"
			},
			{
				to: "/admin/legal",
				icon: Scale,
				label: "Pages légales"
			},
			{
				to: "/admin/settings",
				icon: Settings,
				label: "Paramètres"
			},
			{
				to: "/admin/audit",
				icon: ScrollText,
				label: "Journal d'audit"
			},
			{
				to: "/admin/affinity",
				icon: HeartHandshake,
				label: "Affinité"
			},
			{
				to: "/admin/diagnostics",
				icon: Stethoscope,
				label: "Diagnostic"
			}
		]
	}
];
/** Lot ADM4 : la page courante est-elle dans les Outils ? (ouvre le groupe replié) */
function isToolPath(pathname, groups = adminNavGroups) {
	if (groups.filter((g) => !g.tool).flatMap((g) => g.items).map((i) => i.to.split("?")[0]).some((p) => pathname === p)) return false;
	return groups.filter((g) => g.tool).flatMap((g) => g.items).some((i) => {
		const p = i.to.split("?")[0];
		return pathname === p || pathname.startsWith(p + "/");
	});
}
var STORAGE_KEY = "admin.sidebar.collapsed";
var TOOLS_KEY = "admin.sidebar.tools-open";
/** Pastille de l'entrée : celle de la liste de travail, sinon rien. */
function navItemBadge(item, workBadge) {
	return item.workList ? workBadge : null;
}
/** Compteur gris de l'entrée : nouveautés depuis la dernière visite, sinon rien. */
function navItemNews(item, news) {
	if (!item.news) return null;
	const n = news[item.news];
	const text = newsText(n);
	return text && n ? {
		text,
		label: newsLabel(item.news, n)
	} : null;
}
var AdminSidebar = () => {
	const { logout } = useAuth();
	const navigate = useNavigate$1();
	const location = useLocation$1();
	const { model, error } = useWorkList();
	const workBadge = workListBadgeText(model, !!error);
	const news = useAdminNews();
	const [collapsed, setCollapsed] = (0, import_react.useState)(() => {
		if (typeof window === "undefined") return false;
		return localStorage.getItem(STORAGE_KEY) === "1";
	});
	(0, import_react.useEffect)(() => {
		if (typeof window !== "undefined") localStorage.setItem(STORAGE_KEY, collapsed ? "1" : "0");
	}, [collapsed]);
	const [toolsOpen, setToolsOpen] = (0, import_react.useState)(() => {
		try {
			return typeof window !== "undefined" && localStorage.getItem(TOOLS_KEY) === "1";
		} catch {
			return false;
		}
	});
	(0, import_react.useEffect)(() => {
		try {
			localStorage.setItem(TOOLS_KEY, toolsOpen ? "1" : "0");
		} catch {}
	}, [toolsOpen]);
	const dailyGroups = adminNavGroups.filter((g) => !g.tool);
	const toolGroups = adminNavGroups.filter((g) => g.tool);
	const onToolPage = isToolPath(location.pathname);
	const showTools = toolsOpen || onToolPage;
	const renderItem = (item) => {
		const badge = navItemBadge(item, workBadge);
		const fresh = navItemNews(item, news);
		const badgeLabel = badge ? workListBadgeLabel(badge) : fresh?.label;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(NavLink, {
			to: item.to,
			end: item.end,
			title: collapsed ? item.label : void 0,
			className: ({ isActive }) => cn("flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", collapsed && "justify-center", isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-accent hover:text-foreground"),
			"aria-label": collapsed ? `${item.label}${badgeLabel ? `, ${badgeLabel}` : ""}` : void 0,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "relative shrink-0",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(item.icon, { className: "h-4 w-4" }),
					collapsed && badge && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminBadgePill, {
						compact: true,
						text: badge,
						label: badgeLabel,
						className: "absolute -top-1.5 -right-2"
					}),
					collapsed && fresh && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminNewsPill, {
						compact: true,
						text: fresh.text,
						label: fresh.label,
						className: "absolute -top-1.5 -right-2"
					})
				]
			}), !collapsed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "truncate flex-1",
					children: item.label
				}),
				badge && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminBadgePill, {
					text: badge,
					label: badgeLabel,
					className: "ml-auto"
				}),
				fresh && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminNewsPill, {
					text: fresh.text,
					label: fresh.label,
					className: "ml-auto"
				})
			] })]
		}, item.to);
	};
	const renderGroup = (group, gi) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn(gi > 0 && "mt-3"),
		children: [
			!collapsed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "px-3 py-1.5 text-[10px] font-semibold tracking-widest text-muted-foreground/60 uppercase",
				children: group.label
			}),
			collapsed && gi > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "my-2 border-t border-border/60" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-0.5",
				children: group.items.map(renderItem)
			})
		]
	}, group.label);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
		className: cn("hidden md:flex flex-col border-r border-border bg-card h-screen sticky top-0 transition-[width] duration-200", collapsed ? "w-16" : "w-64"),
		"aria-label": "Navigation administration",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: cn("flex items-center gap-2 p-4 pb-3", collapsed ? "justify-center" : "justify-between"),
				children: [!collapsed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "font-heading text-lg font-bold tracking-tight text-foreground truncate",
					children: ["Guardiens ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-muted-foreground font-normal text-sm",
						children: "Admin"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setCollapsed((c) => !c),
					className: "p-1.5 rounded-md text-muted-foreground hover:bg-accent hover:text-foreground transition-colors",
					"aria-label": collapsed ? "Déplier la navigation" : "Replier la navigation",
					title: collapsed ? "Déplier" : "Replier",
					children: collapsed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-4 w-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "h-4 w-4" })
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
				className: "flex-1 px-2 overflow-y-auto",
				"aria-label": "Sections d'administration",
				children: [dailyGroups.map((group, gi) => renderGroup(group, gi)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3",
					children: collapsed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "my-2 border-t border-border/60" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => {
							setCollapsed(false);
							setToolsOpen(true);
						},
						title: "Outils",
						"aria-label": "Ouvrir les outils",
						className: cn("flex w-full items-center justify-center px-3 py-2 rounded-lg transition-colors", onToolPage ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-accent hover:text-foreground"),
						"data-testid": "admin-tools-collapsed",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wrench, {
							className: "h-4 w-4",
							"aria-hidden": true
						})
					})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setToolsOpen((o) => !o),
						"aria-expanded": showTools,
						className: "flex w-full items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-semibold tracking-widest text-muted-foreground/80 uppercase hover:bg-accent",
						"data-testid": "admin-tools-toggle",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "flex-1 text-left",
							children: "Outils"
						}), showTools ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronUp, {
							className: "h-3 w-3",
							"aria-hidden": true
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
							className: "h-3 w-3",
							"aria-hidden": true
						})]
					}), showTools && toolGroups.map((group, gi) => renderGroup(group, gi + 1))] })
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-2 border-t border-border space-y-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => navigate("/dashboard"),
					className: cn("flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground transition-colors w-full", collapsed && "justify-center"),
					title: collapsed ? "Retour à l'app" : void 0,
					"aria-label": "Retour à l'app",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4 shrink-0" }), !collapsed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Retour à l'app" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: logout,
					className: cn("flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground transition-colors w-full", collapsed && "justify-center"),
					title: collapsed ? "Déconnexion" : void 0,
					"aria-label": "Déconnexion",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "h-4 w-4 shrink-0" }), !collapsed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Déconnexion" })]
				})]
			})
		]
	});
};
var adminNavGroups_export = adminNavGroups;
/**
* Titres d'onglet pour les routes admin absentes de la sidebar
* (outils techniques et pages dynamiques).
*/
var ADMIN_TITLE_FALLBACKS = {
	"/admin/build-info": "Version en ligne",
	"/admin/prerender": "Instantanés des pages",
	"/admin/articles-longue-traine": "Articles longue traîne",
	"/admin/analysis-requests": "Demandes d'analyse",
	"/admin/hero-weights": "Poids des hero"
};
var resolveAdminTitle = (pathname, search = "") => {
	const path = pathname.replace(/\/+$/, "") || "/admin";
	if (path === "/admin/small-missions" && new URLSearchParams(search).get("tab") === "projets") return "Projets";
	const navLabel = adminNavGroups_export.flatMap((group) => group.items).find((item) => item.to.split("?")[0] === path)?.label;
	if (navLabel) return navLabel;
	if (ADMIN_TITLE_FALLBACKS[path]) return ADMIN_TITLE_FALLBACKS[path];
	if (path.startsWith("/admin/articles/")) return "Édition d'article";
	return "Administration";
};
var AdminLayout = () => {
	const { isAuthenticated, loading: authLoading, logout, user } = useAuth();
	const { isAdmin, loading: adminLoading } = useAdmin();
	const navigate = useNavigate$1();
	const location = useLocation$1();
	const adminTitle = resolveAdminTitle(location.pathname, location.search);
	const [mobileMenuOpen, setMobileMenuOpen] = (0, import_react.useState)(false);
	const [mobileToolsOpen, setMobileToolsOpen] = (0, import_react.useState)(false);
	const { model, error } = useWorkList(!authLoading && !adminLoading && isAuthenticated && isAdmin);
	const totalBadges = workListBadgeText(model, !!error);
	const news = useAdminNews(!authLoading && !adminLoading && isAuthenticated && isAdmin);
	(0, import_react.useEffect)(() => {
		if (isAdmin) markAdminNewsSeen(location.pathname, user?.id);
	}, [
		location.pathname,
		isAdmin,
		user?.id
	]);
	const mobileToolsShown = mobileToolsOpen || isToolPath(location.pathname);
	const newsAll = newsText((news.listings ?? 0) + (news.entraide ?? 0));
	const newsAllLabel = newsTotalLabel(news);
	if (authLoading || adminLoading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen flex items-center justify-center text-muted-foreground",
		children: "Chargement…"
	});
	if (!isAuthenticated) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, {
		to: "/login",
		replace: true
	});
	if (!isAdmin) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, {
		to: "/dashboard",
		replace: true
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"data-taille": "fixe",
		className: "flex min-h-screen bg-background",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
				title: `${adminTitle} | Admin Guardiens`,
				description: `${adminTitle} : administration Guardiens.`,
				noindex: true,
				nofollow: true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminSidebar, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "md:hidden fixed top-0 left-0 right-0 z-50 bg-card border-b border-border px-4 py-3 flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => navigate("/dashboard"),
						"aria-label": "Retour à l'app",
						className: "p-1.5 rounded-lg hover:bg-accent transition-colors",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-5 w-5 text-muted-foreground" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "font-body text-sm font-bold text-foreground",
						children: ["Guardiens ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-muted-foreground font-normal",
							children: "Admin"
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => setMobileMenuOpen(!mobileMenuOpen),
					"aria-label": mobileMenuOpen ? "Fermer le menu" : [
						"Ouvrir le menu",
						totalBadges ? workListBadgeLabel(totalBadges) : null,
						newsAllLabel
					].filter(Boolean).join(", "),
					"aria-expanded": mobileMenuOpen,
					className: "relative p-1.5 rounded-lg hover:bg-accent transition-colors",
					"data-testid": "admin-mobile-menu-button",
					children: [
						mobileMenuOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-5 w-5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, { className: "h-5 w-5" }),
						!mobileMenuOpen && totalBadges && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminBadgePill, {
							compact: true,
							text: totalBadges,
							label: workListBadgeLabel(totalBadges),
							className: "absolute -top-1 -right-1"
						}),
						!mobileMenuOpen && newsAll && newsAllLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminNewsPill, {
							compact: true,
							text: newsAll,
							label: newsAllLabel,
							className: "absolute -bottom-1 -right-1"
						})
					]
				})]
			}),
			mobileMenuOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "md:hidden fixed inset-0 z-40 bg-background/95 backdrop-blur-sm pt-16 overflow-y-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
					className: "px-4 py-4",
					children: [adminNavGroups_export.map((group, gi, arr) => {
						const toolsToggle = !!group.tool && !arr[gi - 1]?.tool ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setMobileToolsOpen((o) => !o),
							"aria-expanded": mobileToolsShown,
							className: "mb-3 flex w-full items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold tracking-widest text-muted-foreground uppercase hover:bg-accent",
							"data-testid": "admin-mobile-tools-toggle",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "flex-1 text-left",
								children: "Outils"
							}), mobileToolsShown ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronUp, {
								className: "h-4 w-4",
								"aria-hidden": true
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
								className: "h-4 w-4",
								"aria-hidden": true
							})]
						}, "tools-toggle") : null;
						if (group.tool && !mobileToolsShown) return toolsToggle;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_react.Fragment, { children: [toolsToggle, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "px-4 py-1.5 text-[10px] font-semibold tracking-widest text-muted-foreground/60 uppercase",
								children: group.label
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "space-y-0.5",
								children: group.items.map((item) => {
									const badge = navItemBadge(item, totalBadges);
									const fresh = navItemNews(item, news);
									const badgeLabel = badge ? workListBadgeLabel(badge) : fresh?.label;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(NavLink, {
										to: item.to,
										end: item.end,
										onClick: () => setMobileMenuOpen(false),
										className: ({ isActive }) => cn("flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors", isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-accent hover:text-foreground"),
										"aria-label": badgeLabel ? `${item.label}, ${badgeLabel}` : void 0,
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(item.icon, { className: "h-4 w-4 shrink-0" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "flex-1",
												children: item.label
											}),
											badge && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminBadgePill, {
												text: badge,
												label: badgeLabel,
												className: "ml-auto"
											}),
											fresh && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminNewsPill, {
												text: fresh.text,
												label: fresh.label,
												className: "ml-auto"
											})
										]
									}, item.to);
								})
							})]
						})] }, group.label);
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "border-t border-border mt-4 pt-4 space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => {
								setMobileMenuOpen(false);
								navigate("/dashboard");
							},
							className: "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground transition-colors w-full",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), "Retour à l'app"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => {
								setMobileMenuOpen(false);
								logout();
							},
							className: "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground transition-colors w-full",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "h-4 w-4" }), "Déconnexion"]
						})]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
				"data-admin-main": true,
				className: "flex-1 min-w-0 p-6 lg:p-8 overflow-x-clip pt-20 md:pt-6",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet$1, {})
			})
		]
	});
};
//#endregion
export { AdminLayout };
