import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { r as useQueryClient } from "../_libs/tanstack__react-query2.mjs";
import { t as useMutation } from "../_libs/tanstack__react-query3.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { n as useToast } from "./use-toast-KrvZ-dr_.mjs";
import { n as publicFirstName } from "./displayName-Cn8PBXP8.mjs";
import { n as formatSitPeriod } from "./dateRange-XhQCxsYU.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/InviteSitterDialog-BfmVmBy7.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Hook React Query pour les invitations envoyées par un propriétaire sur SES annonces.
* - list: toutes les invitations pour un sit donné
* - create: insère une nouvelle invitation (gère erreurs quota / doublon)
*/
function useSitInvitations(sitId) {
	return useQuery({
		queryKey: ["sit_invitations", sitId],
		queryFn: async () => {
			if (!sitId) return [];
			const { data, error } = await supabase.from("sit_invitations").select("*").eq("sit_id", sitId).order("created_at", { ascending: false });
			if (error) throw error;
			return data || [];
		},
		enabled: !!sitId
	});
}
function useSendSitInvitation(sitId, ownerId) {
	const qc = useQueryClient();
	const { toast } = useToast();
	return useMutation({
		mutationFn: async ({ sitterId, message }) => {
			const { error } = await supabase.from("sit_invitations").insert({
				sit_id: sitId,
				owner_id: ownerId,
				sitter_id: sitterId,
				message: message?.trim() || null
			});
			if (error) throw error;
			try {
				const [{ data: sitRow }, { data: ownerRow }, { data: sitterRow }] = await Promise.all([
					supabase.from("sits").select("title, start_date, end_date").eq("id", sitId).single(),
					supabase.from("profiles").select("first_name, city").eq("id", ownerId).single(),
					supabase.from("public_profiles").select("first_name").eq("id", sitterId).single()
				]);
				const { formatSitPeriod } = await import("./dateRange-XhQCxsYU.mjs").then((n) => n.t).then((n) => n.t);
				const { sendTransactionalEmail } = await import("./sendTransactionalEmail-3Pp8_ch6.mjs").then((n) => n.n).then((n) => n.n);
				const period = formatSitPeriod(sitRow?.start_date, sitRow?.end_date);
				await sendTransactionalEmail({
					templateName: "sit-invitation",
					recipientUserId: sitterId,
					idempotencyKey: `sit-invite-${sitId}-${sitterId}`,
					templateData: {
						sitterFirstName: sitterRow?.first_name ?? null,
						ownerFirstName: ownerRow?.first_name ?? null,
						sitTitle: sitRow?.title ?? null,
						sitCity: ownerRow?.city ?? null,
						sitPeriod: period ? `du ${period}` : null,
						message: message?.trim() || null,
						sitId
					}
				});
			} catch {}
		},
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["sit_invitations", sitId] });
			toast({
				title: "Invitation envoyée",
				description: "Le gardien recevra une notification."
			});
		},
		onError: (e) => {
			const msg = String(e?.message || "");
			if (msg.includes("duplicate") || msg.includes("unique")) toast({
				variant: "destructive",
				title: "Déjà invité",
				description: "Vous avez déjà invité ce gardien."
			});
			else if (msg.includes("row-level security") || msg.includes("policy")) toast({
				variant: "destructive",
				title: "Limite atteinte",
				description: "Vous avez atteint la limite de 20 invitations par 24 h, ou l'annonce n'est pas publiée."
			});
			else toast({
				variant: "destructive",
				title: "Envoi impossible",
				description: "Veuillez réessayer."
			});
		}
	});
}
/**
* Modal d'envoi d'une invitation à un gardien : message éditable (max 500 car),
* pré-rempli avec contexte de l'annonce. Vouvoiement strict.
*/
var MAX = 500;
var InviteSitterDialog = ({ open, onOpenChange, sitter, sitId, ownerId, sitTitle, sitCity, startDate, endDate }) => {
	const { mutate, isPending } = useSendSitInvitation(sitId, ownerId);
	const [message, setMessage] = (0, import_react.useState)("");
	const sitterFirstName = publicFirstName(sitter?.first_name);
	(0, import_react.useEffect)(() => {
		if (!open || !sitter) return;
		const period = formatSitPeriod(startDate, endDate);
		const intro = sitterFirstName ? `Bonjour ${sitterFirstName},` : "Bonjour,";
		const lieu = sitCity ? ` à ${sitCity}` : "";
		const dates = period ? ` du ${period}` : "";
		setMessage(`${intro}\n\nJe publie une garde${lieu}${dates}. Votre profil m'a tapé dans l'œil et je serais ravi(e) que vous y candidatiez si cela vous intéresse.\n\nÀ très vite !`);
	}, [
		open,
		sitter,
		sitterFirstName,
		sitCity,
		startDate,
		endDate
	]);
	const handleSend = () => {
		if (!sitter) return;
		mutate({
			sitterId: sitter.id,
			message
		}, { onSuccess: () => onOpenChange(false) });
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, { children: ["Inviter ", sitterFirstName || "ce gardien"] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogDescription, { children: [
				"Personnalisez votre message. Le gardien recevra une notification et un lien vers «",
				" ",
				sitTitle || "votre annonce",
				" »."
			] })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
				value: message,
				onChange: (e) => setMessage(e.target.value.slice(0, MAX)),
				rows: 8,
				className: "resize-none"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-muted-foreground text-right",
				children: [
					message.length,
					"/",
					MAX
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "ghost",
				onClick: () => onOpenChange(false),
				disabled: isPending,
				children: "Annuler"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				onClick: handleSend,
				disabled: isPending || message.trim().length < 10,
				children: isPending ? "Envoi…" : "Envoyer l'invitation"
			})] })
		] })
	});
};
//#endregion
export { useSitInvitations as n, InviteSitterDialog as t };
