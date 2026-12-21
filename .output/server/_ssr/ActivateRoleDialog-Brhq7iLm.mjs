import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { o as useNavigate$1 } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as House } from "../_libs/lucide-react84.mjs";
import { t as PawPrint } from "../_libs/lucide-react120.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { a as DialogHeader, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { n as isFreeAccessForAll } from "./pricing-gUtb5pUh.mjs";
import { i as startConversation, t as buildFirstMessageDraft } from "./conversation-CF0uIE-S.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ActivateRoleDialog-Brhq7iLm.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var ActivateRoleDialog = ({ open, onClose, targetRole, contactContext }) => {
	useNavigate$1();
	const { user } = useAuth();
	const [loading, setLoading] = (0, import_react.useState)(false);
	const recipient = contactContext?.recipientFirstName?.trim() || "cette personne";
	const hasContactIntent = Boolean(contactContext) && targetRole === "proprio";
	const openContactConversation = async () => {
		if (!contactContext) return false;
		const { conversationId, error } = await startConversation({
			otherUserId: contactContext.recipientId,
			context: contactContext.conversationContext,
			sitId: contactContext.sitId ?? null,
			smallMissionId: contactContext.smallMissionId ?? null
		});
		if (!conversationId) {
			toast.error(error || "Impossible d'ouvrir la conversation. Réessayez.");
			return false;
		}
		const draft = contactContext.initialDraft?.trim() || buildFirstMessageDraft({
			context: contactContext.conversationContext,
			recipientFirstName: contactContext.recipientFirstName,
			city: contactContext.city
		});
		const url = `/messages?c=${conversationId}&draft=${encodeURIComponent(draft)}`;
		window.location.href = url;
		return true;
	};
	const handleActivateProprio = async () => {
		if (!user) return;
		setLoading(true);
		try {
			if (!(user.role === "both")) {
				const { error } = await supabase.rpc("change_user_role", {
					p_user_id: user.id,
					p_new_role: "both"
				});
				if (error) throw error;
			}
			if (hasContactIntent) {
				toast.success(`Votre espace propriétaire est activé. Voici votre brouillon pour ${recipient}.`);
				if (!await openContactConversation()) setTimeout(() => window.location.reload(), 400);
				return;
			}
			onClose();
			toast.success("Votre espace propriétaire est activé !");
			setTimeout(() => window.location.reload(), 500);
		} catch (e) {
			toast.error(e?.message || "Une erreur est survenue. Réessayez.");
		} finally {
			setLoading(false);
		}
	};
	const handleActivateGardien = async () => {
		if (!user) return;
		setLoading(true);
		try {
			if (isFreeAccessForAll()) {
				const { error } = await supabase.rpc("change_user_role", {
					p_user_id: user.id,
					p_new_role: "both"
				});
				if (error) throw error;
				onClose();
				toast.success("Votre espace gardien est activé !");
				setTimeout(() => window.location.href = "/dashboard?activated=true", 400);
				return;
			}
			const { data, error } = await supabase.functions.invoke("create-checkout-session", { body: {
				formula_type: "monthly",
				success_url: `${window.location.origin}/dashboard?activated=true`,
				cancel_url: `${window.location.origin}/dashboard?cancelled=true`
			} });
			if (error) throw error;
			if (data?.url) window.location.href = data.url;
		} catch (e) {
			toast.error(e?.message || "Une erreur est survenue. Réessayez.");
			setLoading(false);
		}
	};
	if (targetRole === "proprio") {
		const title = hasContactIntent ? `Activez votre profil propriétaire pour écrire à ${recipient}` : "Vous avez aussi des animaux à faire garder ?";
		const description = hasContactIntent ? "Guardiens sépare les espaces gardien et propriétaire. Pour envoyer un message côté propriétaire, activez votre profil propriétaire en un clic." : "Guardiens est gratuit. Activez l'espace propriétaire en un clic pour publier des annonces et trouver un gardien près de chez vous.";
		const primaryLabel = hasContactIntent ? loading ? "Activation..." : `Activer et écrire à ${recipient}` : loading ? "Activation..." : "Activer mon espace propriétaire";
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
			open,
			onOpenChange: (v) => !v && onClose(),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
				className: "sm:max-w-md",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, {
						className: "text-center items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PawPrint, { className: "h-10 w-10 text-primary" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
								className: "text-lg",
								children: title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
								className: "text-sm text-muted-foreground text-center",
								children: description
							})
						]
					}),
					hasContactIntent && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted-foreground text-center px-2",
						children: [
							"Après activation, vous arrivez directement sur la conversation avec ",
							recipient,
							", votre message est déjà préparé."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-2 pt-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							onClick: handleActivateProprio,
							disabled: loading,
							children: primaryLabel
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							onClick: onClose,
							disabled: loading,
							children: hasContactIntent ? "Plus tard" : "Pas maintenant"
						})]
					})
				]
			})
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange: (v) => !v && onClose(),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "sm:max-w-md",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, {
				className: "text-center items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(House, { className: "h-10 w-10 text-primary" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
						className: "text-lg",
						children: "Envie de garder des maisons aussi ?"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogDescription, {
						className: "text-sm text-muted-foreground text-center",
						children: [
							"L'espace gardien est ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "gratuit" }),
							"."
						]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-2 pt-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: handleActivateGardien,
					disabled: loading,
					children: loading ? "Redirection..." : "Activer mon espace gardien"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					onClick: onClose,
					disabled: loading,
					children: "Pas maintenant"
				})]
			})]
		})
	});
};
//#endregion
export { ActivateRoleDialog as t };
