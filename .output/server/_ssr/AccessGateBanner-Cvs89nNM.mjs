import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as Lock } from "../_libs/lucide-react101.mjs";
import { t as ShieldCheck } from "../_libs/lucide-react139.mjs";
import { t as Star } from "../_libs/lucide-react146.mjs";
import { t as User } from "../_libs/lucide-react160.mjs";
import { t as Progress } from "./progress-BP7Z0Kcp.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AccessGateBanner-Cvs89nNM.js
var import_jsx_runtime = require_jsx_runtime();
var AccessGateBanner = ({ level, profileCompletion, context = "guard", showIdentityRecommendation = false }) => {
	const { user, activeRole } = useAuth();
	const profilePath = (user?.role === "both" ? activeRole : user?.role) === "owner" ? "/owner-profile" : "/profile";
	if (level === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "rounded-lg p-5 space-y-3 bg-background border-l-4 border-primary",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-start gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "h-5 w-5 text-primary mt-0.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-semibold text-[15px] text-foreground",
						children: "Connectez-vous pour continuer"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "Inscrivez-vous pour accéder aux annonces et aux missions d'entraide. Guardiens est gratuit."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							asChild: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/inscription",
								children: "Créer mon compte"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "outline",
							asChild: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/login",
								children: "Se connecter"
							})
						})]
					})
				]
			})]
		})
	});
	if (level === 1) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "rounded-lg p-5 space-y-3 bg-background border-l-4 border-primary",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-start gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "h-5 w-5 text-primary mt-0.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3 w-full",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-semibold text-[15px] text-foreground",
						children: [
							"Votre profil est complété à ",
							profileCompletion,
							"%"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Progress, {
						value: profileCompletion,
						className: "h-2"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "Complétez votre profil pour accéder aux annonces et missions."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: profilePath,
							children: "Compléter mon profil →"
						})
					})
				]
			})]
		})
	});
	if (level === 2 && showIdentityRecommendation) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "rounded-lg p-4 space-y-2 bg-background border-l-4 border-primary",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-start gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-5 w-5 text-primary mt-0.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2 w-full",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-semibold text-[14px] text-foreground",
						children: "Recommandé : vérifiez votre identité"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "L'écusson « Identité vérifiée » rassure les autres membres au moment de choisir."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "outline",
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/settings?section=security&src=access_gate_banner",
							children: "Vérifier mon identité"
						})
					})
				]
			})]
		})
	});
	if (level === "3A" && context === "guard") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "rounded-lg p-5 space-y-3 bg-background border-l-4 border-primary",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-start gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "h-5 w-5 text-primary mt-0.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-semibold text-[15px] text-foreground",
						children: "Espace gardien requis pour postuler aux gardes"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "L'entraide est accessible, mais les gardes nécessitent l'activation de votre espace gardien."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/tarifs",
							children: "Voir les avantages →"
						})
					})
				]
			})]
		})
	});
	return null;
};
//#endregion
export { AccessGateBanner as t };
