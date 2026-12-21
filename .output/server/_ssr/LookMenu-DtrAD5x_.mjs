import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { o as useNavigate$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as BookOpen } from "../_libs/lucide-react17.mjs";
import { t as Calendar } from "../_libs/lucide-react25.mjs";
import { t as ChevronDown } from "../_libs/lucide-react32.mjs";
import { t as ChevronRight } from "../_libs/lucide-react34.mjs";
import { t as Handshake } from "../_libs/lucide-react78.mjs";
import { t as KeyRound } from "../_libs/lucide-react93.mjs";
import { t as User } from "../_libs/lucide-react160.mjs";
import { t as Users } from "../_libs/lucide-react161.mjs";
import { t as useAdmin } from "./useAdmin-Ce4K94I0.mjs";
import { n as buildLookMenu, t as LOOK_MENU_TITLE } from "./lookMenu-DP4V_1t2.mjs";
import { n as entryBadge } from "./navModel-nOXgjbDG.mjs";
import { d as gradeTitle } from "./keysGrades-guDFvJqy.mjs";
import { o as useCarnet } from "./Carnet-vthtaUPZ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/LookMenu-DtrAD5x_.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot LIS3 : contenu du menu du téléphone avec l'allure « pinceau » (maquette « Navigation après · menu ouvert »).
* Le seul choix du rôle, puis 6 entrées au plus ; « Mon profil », « À lire » et « Associations et projets »
* se déplient sur leurs liens. Pied : « Donner mon avis » et « Accueil du site ».
*/
var ICONS = {
	annonces: Calendar,
	entraide: Handshake,
	recompenses: KeyRound,
	profil: User,
	lire: BookOpen,
	assos: Users
};
function LookMenu({ role, outingsOpen, rewardsOpen, badges, onClose, onPickRole, onFeedback, onPremiumGate }) {
	const { user, logout } = useAuth();
	const { isAdmin } = useAdmin();
	const { enabled: carnetOn, grade } = useCarnet();
	const navigate = useNavigate$1();
	const [open, setOpen] = (0, import_react.useState)(null);
	if (!user) return null;
	const entries = buildLookMenu({
		role,
		userId: user.id,
		outingsOpen,
		rewardsOpen,
		isAdmin
	});
	const gradeSub = carnetOn && grade ? gradeTitle(Math.max(1, Math.min(6, grade.level || 1)), grade.commune) : null;
	const go = (key) => {
		onClose();
		trackEvent("look_menu_clicked", { metadata: { key } });
	};
	const roleBtn = (r, label) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		onClick: () => onPickRole(r),
		"aria-pressed": role === r,
		className: cn("flex-1 rounded-[10px] text-[17px] min-h-[44px]", role === r ? "bg-foreground font-semibold text-background" : "text-foreground"),
		children: label
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-3",
		"data-testid": "look-menu",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "m-0 pr-12 font-heading text-[24px] font-semibold",
				children: LOOK_MENU_TITLE
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex rounded-[14px] border border-border bg-card p-1",
				role: "group",
				"aria-label": "Espace",
				"data-testid": "look-menu-role",
				children: [roleBtn("owner", "Je fais garder"), roleBtn("sitter", "Je garde")]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "m-0 list-none p-0",
				children: entries.map((e) => {
					const Icon = ICONS[e.key];
					const badge = entryBadge({
						to: e.to ?? "",
						icon: Icon,
						label: e.label,
						badgeKey: e.badgeKey
					}, badges);
					const sub = e.key === "recompenses" && gradeSub ? gradeSub : e.sub;
					const head = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
							className: "h-[22px] w-[22px]",
							"aria-hidden": "true"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "flex min-w-0 flex-1 flex-col gap-0.5 text-left",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex items-center gap-2 text-[18px] font-semibold text-foreground",
							children: [e.label, badge > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rounded-full bg-destructive px-[7px] text-[12px] leading-[20px] text-destructive-foreground",
								children: badge > 99 ? "99+" : badge
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[14.5px] leading-snug text-muted-foreground",
							children: sub
						})]
					})] });
					const rowCls = "flex w-full items-center gap-3.5 min-h-[64px] py-1.5 text-foreground no-underline";
					if (!e.children) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "border-b border-border",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: e.to,
							onClick: () => go(e.key),
							className: rowCls,
							"data-testid": `look-menu-${e.key}`,
							children: [head, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
								className: "h-5 w-5 shrink-0 text-muted-foreground",
								"aria-hidden": "true"
							})]
						})
					}, e.key);
					const isOpen = open === e.key;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "border-b border-border",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setOpen(isOpen ? null : e.key),
							"aria-expanded": isOpen,
							className: rowCls,
							"data-testid": `look-menu-${e.key}`,
							children: [head, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
								className: cn("h-5 w-5 shrink-0 text-muted-foreground transition-transform", isOpen && "rotate-180"),
								"aria-hidden": "true"
							})]
						}), isOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "m-0 mb-2 list-none pl-[58px] pr-1",
							"data-testid": `look-menu-${e.key}-links`,
							children: e.children.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: c.action === "logout" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									onClose();
									Promise.resolve(logout()).catch(() => {});
									navigate("/");
								},
								className: "flex min-h-[44px] w-full items-center text-left text-[16px] text-destructive",
								children: c.label
							}) : c.premiumLock ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									onClose();
									onPremiumGate(c.premiumLock);
								},
								className: "flex min-h-[44px] w-full items-center text-left text-[16px]",
								children: c.label
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: c.to,
								onClick: () => go(`${e.key}:${c.label}`),
								className: "flex min-h-[44px] items-center gap-2 text-[16px] text-foreground no-underline",
								children: [c.label, c.beta && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rounded bg-warning/15 px-1.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-warning-foreground",
									children: "Bêta"
								})]
							}) }, c.label))
						})]
					}, e.key);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between px-0.5 text-[15px]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => {
						onClose();
						onFeedback();
					},
					className: "min-h-[44px] text-primary underline underline-offset-[3px]",
					children: "Donner mon avis"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/",
					onClick: () => go("site"),
					className: "flex min-h-[44px] items-center text-muted-foreground underline underline-offset-[3px]",
					children: "Accueil du site"
				})]
			})
		]
	});
}
//#endregion
export { LookMenu as default };
