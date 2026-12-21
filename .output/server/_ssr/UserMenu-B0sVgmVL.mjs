import { r as __exportAll } from "../_runtime.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { o as useNavigate$1 } from "./router-compat-DEGK96FF.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { i as __exportAll$1 } from "./heroBank-Cw4tEII8.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as CircleUserRound } from "../_libs/lucide-react41.mjs";
import { t as CreditCard } from "../_libs/lucide-react51.mjs";
import { t as Eye } from "../_libs/lucide-react63.mjs";
import { t as Heart } from "../_libs/lucide-react81.mjs";
import { t as KeyRound } from "../_libs/lucide-react93.mjs";
import { t as LifeBuoy } from "../_libs/lucide-react97.mjs";
import { t as LogOut } from "../_libs/lucide-react102.mjs";
import { t as Settings } from "../_libs/lucide-react136.mjs";
import { t as Shield } from "../_libs/lucide-react141.mjs";
import { t as Star } from "../_libs/lucide-react146.mjs";
import { t as useAdmin } from "./useAdmin-Ce4K94I0.mjs";
import { c as DropdownMenuSeparator, f as DropdownMenuTrigger, i as DropdownMenuItem, n as DropdownMenuContent, t as DropdownMenu } from "./dropdown-menu-3_ZBhBD4.mjs";
import { n as AvatarFallback, r as AvatarImage, t as Avatar } from "./avatar-CNkpB1gL.mjs";
import { i as useKeysEnabled } from "./useKeysGrades-Bz7u7-47.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/UserMenu-B0sVgmVL.js
var UserMenu_B0sVgmVL_exports = /* @__PURE__ */ __exportAll({
	n: () => UserMenu_exports,
	t: () => UserMenu
});
var import_jsx_runtime = require_jsx_runtime();
var buildUserMenuEntries = (opts) => {
	const entries = [
		{
			key: "profile",
			label: "Mon profil",
			icon: CircleUserRound,
			to: opts.profileTo
		},
		{
			key: "public",
			label: "Mon profil public",
			icon: Eye,
			to: opts.publicTo
		},
		{
			key: "favorites",
			label: "Mes favoris",
			icon: Heart,
			to: "/favoris"
		},
		{
			key: "reviews",
			label: "Mes avis",
			icon: Star,
			to: "/mes-avis"
		}
	];
	if (opts.keysEnabled) entries.push({
		key: "rewards",
		label: "Centre de récompenses",
		icon: KeyRound,
		to: "/recompenses"
	});
	entries.push("separator");
	if (opts.isSitterView) entries.push({
		key: "subscription",
		label: "Mon accès",
		icon: CreditCard,
		to: "/mon-abonnement"
	});
	entries.push({
		key: "settings",
		label: "Paramètres",
		icon: Settings,
		to: "/settings"
	}, {
		key: "help",
		label: "Aide & contact",
		icon: LifeBuoy,
		to: "/contact"
	});
	if (opts.isAdmin) entries.push({
		key: "admin",
		label: "Espace admin",
		icon: Shield,
		to: "/admin"
	});
	entries.push("separator", {
		key: "logout",
		label: "Déconnexion",
		icon: LogOut,
		action: "logout",
		danger: true
	});
	return entries;
};
var UserMenu_exports = /* @__PURE__ */ __exportAll$1({ default: () => UserMenu });
/**
* Avatar de l'utilisateur connecté, point d'entrée vers tout ce qui le
* concerne : identité, réglages, abonnement, aide. Ce menu ne porte jamais
* de pastille de notification (voir userMenuModel.ts). Il est monté tel
* quel sur desktop (barre latérale) et sur mobile (barre du haut).
*/
var UserMenu = ({ compact = false, className }) => {
	const { user, activeRole, logout } = useAuth();
	const { isAdmin } = useAdmin();
	const keys = useKeysEnabled();
	const navigate = useNavigate$1();
	if (!user) return null;
	const effectiveRole = user.role === "both" ? activeRole : user.role;
	const isOwnerView = effectiveRole === "owner";
	const initial = (user.firstName?.charAt(0) || "?").toUpperCase();
	const displayName = user.firstName || "Mon compte";
	const entries = buildUserMenuEntries({
		profileTo: isOwnerView ? "/owner-profile" : "/profile",
		publicTo: isOwnerView ? `/gardiens/${user.id}?tab=proprio` : `/gardiens/${user.id}`,
		isSitterView: effectiveRole === "sitter",
		isAdmin,
		keysEnabled: keys.enabled
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenu, {
		modal: false,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuTrigger, {
			asChild: true,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				"aria-label": "Mon compte et mon profil",
				className: cn("shrink-0 inline-flex items-center justify-center rounded-full transition-colors hover:bg-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 min-h-11 min-w-11", className),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Avatar, {
					className: cn("border border-border", compact ? "h-8 w-8" : "h-9 w-9"),
					children: [user.avatarUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
						src: user.avatarUrl,
						alt: ""
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarFallback, {
						className: "text-xs font-semibold bg-muted",
						children: initial
					})]
				})
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuContent, {
			align: "end",
			className: "w-56",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "px-2 py-1.5 text-xs text-muted-foreground truncate",
					children: displayName
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuSeparator, {}),
				entries.map((entry, index) => entry === "separator" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuSeparator, {}, `sep-${index}`) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuItem, {
					onSelect: () => {
						if (entry.action === "logout") Promise.resolve(logout()).catch(() => {});
						else if (entry.to) {
							const to = entry.to;
							requestAnimationFrame(() => navigate(to));
						}
					},
					className: cn("gap-2 min-h-11", entry.danger && "text-destructive focus:text-destructive"),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(entry.icon, {
						className: "h-4 w-4",
						"aria-hidden": "true"
					}), entry.label]
				}, entry.key))
			]
		})]
	});
};
//#endregion
export { UserMenu_B0sVgmVL_exports as n, UserMenu as t };
