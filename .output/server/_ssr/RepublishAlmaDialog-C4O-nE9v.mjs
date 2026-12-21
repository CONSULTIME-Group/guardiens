import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { o as useNavigate$1 } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { a as DialogHeader, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { n as RadioGroupItem, t as RadioGroup } from "./radio-group-DqJbfafE.mjs";
import { n as logger } from "./logger-Yp1Jdho3.mjs";
import { t as AlmaAvatar } from "./AlmaAvatar-DqH4FO5F.mjs";
import { n as declineOpenApplications, t as OPEN_APPLICATION_STATUSES } from "./declineOpenApplications-CVAkckGl.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/RepublishAlmaDialog-C4O-nE9v.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot SUPPR1 (29/10/2026, retour de Laurence : « supprimer mon annonce, je
* n'ai pas pu trouver l'option ») : un seul geste « Supprimer l'annonce »,
* dont l'effet dépend de l'état réel de l'annonce (décision de Jérémie du
* 29/10/2026) :
*  - aucune candidature : suppression réelle ;
*  - des candidatures, aucun gardien retenu : l'annonce est retirée (statut
*    cancelled, motif `deleted_by_owner`, jamais servie au public ni listée
*    chez le propriétaire), chaque candidat ouvert est prévenu par le chemin du
*    déclin groupé (message dans la conversation et email) ;
*  - gardien confirmé : on annule d'abord la garde, pour que le gardien soit
*    prévenu ;
*  - garde en cours, terminée ou archivée : historique et avis conservés, pas
*    de bouton.
*
* Le retrait n'écrit jamais `cancelled_by` : ni compteur d'annulations du
* propriétaire, ni notification « Garde annulée » (triggers notify_sit_cancelled
* et trigger_update_cancellations, conditionnés à cancelled_by).
*/
var DELETED_BY_OWNER_REASON = "deleted_by_owner";
/** Statuts où le bouton n'apparaît pas : l'historique de la garde reste. */
var KEEP_HISTORY = /* @__PURE__ */ new Set([
	"completed",
	"archived",
	"in_progress"
]);
var CONFIRMED = /* @__PURE__ */ new Set(["confirmed"]);
function canShowRemoveSit(status) {
	return !!status && !KEEP_HISTORY.has(status);
}
/** Décision pure, testée isolément. */
function removalPlan(input) {
	const status = input.status || "";
	if (!canShowRemoveSit(status)) return null;
	if (CONFIRMED.has(status) || input.hasAccepted) return "cancel_first";
	return input.applicationCount > 0 ? "withdraw" : "delete";
}
/** Annonce retirée par son propriétaire : absente de ses listes. */
function isDeletedByOwner(s) {
	return s.status === "cancelled" && s.cancellation_reason === "deleted_by_owner";
}
/** Lecture fraîche des candidatures, juste avant de décider. */
async function loadSitApplications(sitId) {
	const { data, error } = await supabase.from("applications").select("id, sitter_id, status, created_at").eq("sit_id", sitId);
	if (error) throw error;
	const rows = data || [];
	const openStatuses = new Set(OPEN_APPLICATION_STATUSES);
	return {
		total: rows.length,
		hasAccepted: rows.some((r) => r.status === "accepted"),
		open: rows.filter((r) => openStatuses.has(r.status)).map((r) => ({
			id: r.id,
			sitter_id: r.sitter_id,
			created_at: r.created_at,
			status: r.status,
			first_name: ""
		}))
	};
}
/**
* Exécute le geste. Relit les candidatures au dernier moment : une
* candidature arrivée entre l'ouverture de la fenêtre et le clic fait passer
* de la suppression au retrait, jamais l'inverse.
*/
async function removeSit(params) {
	const { sitId, sitTitle, status, ownerId } = params;
	const apps = await loadSitApplications(sitId);
	const plan = removalPlan({
		status,
		applicationCount: apps.total,
		hasAccepted: apps.hasAccepted
	});
	if (plan === null) throw new Error("REMOVE_NOT_ALLOWED");
	if (plan === "cancel_first") return { kind: "cancel_first" };
	if (plan === "delete") {
		const { data, error } = await supabase.from("sits").delete().eq("id", sitId).eq("user_id", ownerId).select("id");
		if (error) throw error;
		if (!data || data.length === 0) throw new Error("SIT_NOT_FOUND");
		return { kind: "deleted" };
	}
	const result = apps.open.length > 0 ? await declineOpenApplications({
		applications: apps.open,
		sitId,
		sitTitle,
		ownerId
	}) : {
		declined: 0,
		failed: 0,
		skipped: 0
	};
	const { data, error } = await supabase.from("sits").update({
		status: "cancelled",
		cancellation_reason: DELETED_BY_OWNER_REASON,
		cancelled_at: (/* @__PURE__ */ new Date()).toISOString()
	}).eq("id", sitId).eq("user_id", ownerId).select("id");
	if (error) throw error;
	if (!data || data.length === 0) throw new Error("SIT_NOT_FOUND");
	if (result.failed > 0) logger.warn("[removeSit] declines failed", {
		sitId,
		failed: result.failed
	});
	return {
		kind: "withdrawn",
		notified: result.declined,
		failed: result.failed
	};
}
/**
* <RepublishAlmaDialog />, Alma propose 2 modes pour republier une annonce archivée.
*
* Mode "copy"  : redirige vers /sits/create?from={sitId}&mode=copy → pré-remplit tel quel.
* Mode "adapt" : redirige vers /sits/create?from={sitId}&mode=adapt&prompt={text} → Alma
*                réutilise la logique draft-sit-from-prompt avec le contexte de l'ancienne
*                annonce comme base et le prompt utilisateur comme delta.
*
* Vouvoiement owner (l'utilisateur qui republie est toujours un propriétaire).
*/
function RepublishAlmaDialog({ open, onOpenChange, sitId, sourceTitle }) {
	const navigate = useNavigate$1();
	const [mode, setMode] = (0, import_react.useState)("copy");
	const [prompt, setPrompt] = (0, import_react.useState)("");
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const handleConfirm = () => {
		setSubmitting(true);
		try {
			trackEvent("alma_republish_mode_selected", {
				source: "republish_dialog",
				metadata: {
					mode,
					sit_id: sitId
				}
			});
		} catch {}
		const params = new URLSearchParams();
		params.set("from", sitId);
		params.set("mode", mode);
		if (mode === "adapt" && prompt.trim()) params.set("prompt", prompt.trim().slice(0, 800));
		navigate(`/sits/create?${params.toString()}`);
		onOpenChange(false);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "sm:max-w-lg",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3 mb-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaAvatar, { size: 32 }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] font-semibold uppercase tracking-wider text-primary/80",
							children: "Alma"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
							className: "text-base font-semibold leading-tight",
							children: "Republier votre annonce"
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
					className: "text-sm text-muted-foreground",
					children: sourceTitle ? `Je repars de « ${sourceTitle} ». Choisissez comment vous voulez la republier.` : "Je repars de votre annonce précédente. Choisissez comment vous voulez la republier."
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(RadioGroup, {
					value: mode,
					onValueChange: (v) => setMode(v),
					className: "space-y-2 pt-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						htmlFor: "mode-copy",
						className: "flex items-start gap-3 rounded-xl border border-border p-3 hover:bg-muted/40 cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioGroupItem, {
							value: "copy",
							id: "mode-copy",
							className: "mt-1"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium",
							children: "Copier tel quel, ajuster les dates"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground mt-0.5",
							children: "Tous les champs sont pré-remplis. Vous saisirez uniquement les nouvelles dates."
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						htmlFor: "mode-adapt",
						className: "flex items-start gap-3 rounded-xl border border-border p-3 hover:bg-muted/40 cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioGroupItem, {
							value: "adapt",
							id: "mode-adapt",
							className: "mt-1"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-medium",
									children: "Adapter avec Alma"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground mt-0.5",
									children: "Précisez ce qui change, je réécris le brouillon avant que vous ne repreniez la main."
								}),
								mode === "adapt" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
									value: prompt,
									onChange: (e) => setPrompt(e.target.value),
									placeholder: "Précisez ce qui change (nouvelles dates, nouveau contexte, différentes préférences…)",
									maxLength: 800,
									className: "mt-2 min-h-[80px] text-sm",
									"aria-label": "Décrivez les changements"
								})
							]
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-end gap-2 pt-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						onClick: () => onOpenChange(false),
						disabled: submitting,
						children: "Annuler"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: handleConfirm,
						disabled: submitting || mode === "adapt" && prompt.trim().length < 10,
						children: mode === "adapt" ? "Adapter avec Alma" : "Continuer"
					})]
				})
			]
		})
	});
}
//#endregion
export { removalPlan as a, loadSitApplications as i, canShowRemoveSit as n, removeSit as o, isDeletedByOwner as r, RepublishAlmaDialog as t };
