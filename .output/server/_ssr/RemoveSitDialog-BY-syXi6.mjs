import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-BQ_bUnUG.mjs";
import { n as logger } from "./logger-Yp1Jdho3.mjs";
import { n as useToast } from "./use-toast-KrvZ-dr_.mjs";
import { a as removalPlan, i as loadSitApplications, o as removeSit } from "./RepublishAlmaDialog-C4O-nE9v.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/RemoveSitDialog-BY-syXi6.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot SUPPR1 : fenêtre unique « Supprimer l'annonce », depuis la fiche
* (Gérer cette garde) et depuis Mes annonces. Règles dans src/lib/removeSit.ts.
*/
var REMOVE_SIT_COPY = {
	title: "Supprimer cette annonce ?",
	delete: "L'annonce disparaît de Guardiens, définitivement.",
	withdraw: (n) => `L'annonce disparaît de Guardiens. ${n === 1 ? "La personne qui a candidaté reçoit" : `Les ${n} personnes qui ont candidaté reçoivent`} un message : l'annonce n'est plus d'actualité. Vos échanges restent dans la messagerie.`,
	cancelFirst: "Un gardien est confirmé pour cette garde. Annulez d'abord la garde : il sera prévenu, puis l'annonce sera close.",
	confirmDelete: "Supprimer",
	confirmWithdraw: "Supprimer et prévenir",
	goCancel: "Annuler la garde",
	doneDeleted: "Annonce supprimée",
	doneWithdrawn: "Annonce supprimée, les candidats sont prévenus"
};
var RemoveSitDialog = ({ open, onOpenChange, sit, ownerId, onRemoved, onCancelGarde }) => {
	const { toast } = useToast();
	const [plan, setPlan] = (0, import_react.useState)(null);
	const [candidates, setCandidates] = (0, import_react.useState)(0);
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [working, setWorking] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!open) return;
		let cancelled = false;
		setLoading(true);
		setPlan(null);
		loadSitApplications(sit.id).then((apps) => {
			if (cancelled) return;
			setCandidates(apps.open.length);
			setPlan(removalPlan({
				status: sit.status,
				applicationCount: apps.total,
				hasAccepted: apps.hasAccepted
			}));
		}).catch((e) => {
			logger.warn("[RemoveSitDialog] applications load failed", { error: String(e) });
			if (!cancelled) setPlan(null);
		}).finally(() => {
			if (!cancelled) setLoading(false);
		});
		return () => {
			cancelled = true;
		};
	}, [
		open,
		sit.id,
		sit.status
	]);
	const confirm = async () => {
		if (working) return;
		setWorking(true);
		try {
			const outcome = await removeSit({
				sitId: sit.id,
				sitTitle: sit.title ?? "",
				status: sit.status,
				ownerId
			});
			if (outcome.kind === "cancel_first") {
				setPlan("cancel_first");
				return;
			}
			toast({ title: outcome.kind === "deleted" ? REMOVE_SIT_COPY.doneDeleted : REMOVE_SIT_COPY.doneWithdrawn });
			onOpenChange(false);
			onRemoved();
		} catch (e) {
			logger.error("[RemoveSitDialog] remove failed", {
				sitId: sit.id,
				error: String(e)
			});
			toast({
				variant: "destructive",
				title: "Suppression impossible",
				description: "La suppression a échoué. Réessayez dans un instant."
			});
		} finally {
			setWorking(false);
		}
	};
	const description = loading ? null : plan === "delete" ? REMOVE_SIT_COPY.delete : plan === "withdraw" ? REMOVE_SIT_COPY.withdraw(candidates) : plan === "cancel_first" ? REMOVE_SIT_COPY.cancelFirst : "La suppression est momentanément indisponible. Réessayez dans un instant.";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
		open,
		onOpenChange: (o) => {
			if (!working) onOpenChange(o);
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: REMOVE_SIT_COPY.title }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, { children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
			className: "h-4 w-4 animate-spin",
			"aria-label": "Chargement"
		}) : description })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, {
			disabled: working,
			children: "Annuler"
		}), plan === "cancel_first" ? onCancelGarde && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			onClick: () => {
				onOpenChange(false);
				onCancelGarde();
			},
			children: REMOVE_SIT_COPY.goCancel
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
			variant: "destructive",
			disabled: loading || working || plan === null,
			onClick: () => void confirm(),
			children: [working && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-2 h-4 w-4 animate-spin" }), plan === "withdraw" ? REMOVE_SIT_COPY.confirmWithdraw : REMOVE_SIT_COPY.confirmDelete]
		})] })] })
	});
};
//#endregion
export { RemoveSitDialog as t };
