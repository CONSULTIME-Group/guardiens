import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { a as useLocation$1, o as useNavigate$1 } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as Flag } from "../_libs/lucide-react67.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { c as SelectValue, i as SelectItem, n as SelectContent, s as SelectTrigger, t as Select } from "./select-Cd8WiE0p.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { t as Label } from "./label-BPuF5-mq.mjs";
import { n as RadioGroupItem, t as RadioGroup } from "./radio-group-DqJbfafE.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ReportButton-BUKUsy-t.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var reasonOptions = {
	profile: {
		label: "ce profil",
		reasons: [
			{
				value: "fake",
				label: "Faux profil"
			},
			{
				value: "inappropriate",
				label: "Contenu inapproprié"
			},
			{
				value: "harassment",
				label: "Harcèlement"
			},
			{
				value: "other",
				label: "Autre"
			}
		]
	},
	sit: {
		label: "cette annonce",
		reasons: [
			{
				value: "misleading",
				label: "Annonce trompeuse"
			},
			{
				value: "scam",
				label: "Arnaque suspectée"
			},
			{
				value: "inappropriate",
				label: "Contenu inapproprié"
			},
			{
				value: "other",
				label: "Autre"
			}
		]
	},
	review: {
		label: "cet avis",
		reasons: [
			{
				value: "fake",
				label: "Avis frauduleux"
			},
			{
				value: "inappropriate",
				label: "Contenu inapproprié"
			},
			{
				value: "defamation",
				label: "Diffamation"
			},
			{
				value: "other",
				label: "Autre"
			}
		]
	},
	mission_question: {
		label: "cette question",
		reasons: [
			{
				value: "inappropriate",
				label: "Contenu inapproprié"
			},
			{
				value: "harassment",
				label: "Harcèlement"
			},
			{
				value: "scam",
				label: "Arnaque suspectée"
			},
			{
				value: "other",
				label: "Autre"
			}
		]
	},
	outing: {
		label: "cette sortie",
		reasons: [
			{
				value: "commercial",
				label: "Activité commerciale"
			},
			{
				value: "child_care",
				label: "Garde d'enfants"
			},
			{
				value: "inappropriate",
				label: "Contenu inadapté"
			},
			{
				value: "other",
				label: "Autre"
			}
		]
	},
	small_mission: {
		label: "cette petite mission",
		reasons: [
			{
				value: "misleading",
				label: "Annonce trompeuse"
			},
			{
				value: "scam",
				label: "Arnaque suspectée"
			},
			{
				value: "inappropriate",
				label: "Contenu inapproprié"
			},
			{
				value: "other",
				label: "Autre"
			}
		]
	}
};
/** Fenêtre pendant laquelle un même membre ne signale qu'une fois la même cible. */
var DUPLICATE_WINDOW_HOURS = 24;
var ReportButton = ({ targetId, targetType, className, variant = "inline", targetFirstName, reasons }) => {
	const { user } = useAuth();
	const navigate = useNavigate$1();
	const location = useLocation$1();
	const [open, setOpen] = (0, import_react.useState)(false);
	const [reason, setReason] = (0, import_react.useState)("");
	const [details, setDetails] = (0, import_react.useState)("");
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const config = reasonOptions[targetType];
	const reasonList = reasons ?? config.reasons;
	const isProfileLink = variant === "profile-link";
	const detailsRequired = isProfileLink && reason === "other";
	const canSubmit = !!reason && !submitting && (!detailsRequired || details.trim().length > 0);
	/** Le brouillon survit à une fermeture : la remise à zéro suit un envoi abouti. */
	const closeKeepingDraft = () => setOpen(false);
	const resetAndClose = () => {
		setOpen(false);
		setReason("");
		setDetails("");
	};
	const handleSubmit = async () => {
		if (!user || !reason) return;
		setSubmitting(true);
		if (isProfileLink) {
			const since = (/* @__PURE__ */ new Date(Date.now() - DUPLICATE_WINDOW_HOURS * 3600 * 1e3)).toISOString();
			const { data: recent } = await supabase.from("reports").select("id").eq("reporter_id", user.id).eq("target_type", targetType).eq("target_id", targetId).gte("created_at", since).limit(1);
			if (recent && recent.length > 0) {
				setSubmitting(false);
				toast.info("Votre signalement des dernières 24 heures est déjà entre les mains de l'équipe.");
				closeKeepingDraft();
				return;
			}
		}
		const { error } = await supabase.from("reports").insert({
			reporter_id: user.id,
			target_id: targetId,
			target_type: targetType,
			report_type: targetType,
			reason,
			details: details.trim().slice(0, 300)
		});
		setSubmitting(false);
		if (error) toast.error("Erreur lors de l'envoi du signalement.");
		else {
			toast.success("Signalement envoyé. Merci pour votre vigilance.");
			resetAndClose();
		}
	};
	const openOrLogin = () => {
		if (user) {
			setOpen(true);
			return;
		}
		const redirect = `${location.pathname}${location.search}`;
		navigate(`/login?redirect=${encodeURIComponent(redirect)}`);
	};
	if (!user && !isProfileLink) return null;
	const dialogTitle = isProfileLink && targetFirstName ? `Signaler le profil de ${targetFirstName}` : `Signaler ${config.label}`;
	const dialogDescription = isProfileLink ? "Votre signalement est lu par l'équipe Guardiens, en toute confidentialité. Il reste strictement entre vous et nous." : "Aidez-nous à garder la communauté sûre. Votre signalement est confidentiel.";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [isProfileLink ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick: openOrLogin,
		className: `inline-flex items-center gap-2 min-h-[44px] w-full px-1 text-[13px] text-slate-500 underline underline-offset-4 hover:text-slate-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md ${className || ""}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flag, {
			className: "h-3.5 w-3.5 shrink-0",
			"aria-hidden": "true"
		}), "Signaler ce profil"]
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		onClick: () => setOpen(true),
		className: `inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive transition-colors ${className || ""}`,
		title: `Signaler ${config.label}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flag, { className: "h-3 w-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "hidden sm:inline",
			children: "Signaler"
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange: (o) => o ? setOpen(true) : closeKeepingDraft(),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-w-md",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: dialogTitle }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: dialogDescription })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4 py-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-medium mb-1.5",
						children: "Motif"
					}), isProfileLink ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioGroup, {
						value: reason,
						onValueChange: setReason,
						className: "gap-2.5",
						children: reasonList.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start gap-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioGroupItem, {
								value: r.value,
								id: `report-reason-${r.value}`,
								className: "mt-0.5"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: `report-reason-${r.value}`,
								className: "text-sm font-normal leading-snug cursor-pointer",
								children: r.label
							})]
						}, r.value))
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: reason,
						onValueChange: setReason,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Choisir un motif..." }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: reasonList.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: r.value,
							children: r.label
						}, r.value)) })]
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border border-border bg-accent/40 p-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "report-details",
								className: "text-sm font-medium mb-1.5 block",
								children: isProfileLink ? detailsRequired ? "Précisions (obligatoires pour ce motif)" : "Précisions" : "Expliquez ce qui se passe (recommandé)"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
								id: "report-details",
								placeholder: isProfileLink ? "Décrivez ce que vous avez constaté, en quelques lignes." : "Décrivez ce qui vous a semblé suspect ou inapproprié",
								value: details,
								onChange: (e) => setDetails(e.target.value.slice(0, 300)),
								maxLength: 300,
								rows: 4,
								required: detailsRequired
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground text-right mt-1",
								"aria-live": "polite",
								children: [details.length, "/300"]
							})
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogFooter, {
					className: isProfileLink ? "sm:justify-between sm:items-center" : void 0,
					children: isProfileLink ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: closeKeepingDraft,
						className: "text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground min-h-[44px] px-2",
						children: "Annuler"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: handleSubmit,
						disabled: !canSubmit,
						className: "rounded-full px-5",
						children: submitting ? "Envoi..." : "Envoyer le signalement"
					})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: closeKeepingDraft,
						children: "Annuler"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: handleSubmit,
						disabled: !canSubmit,
						children: submitting ? "Envoi..." : "Envoyer le signalement"
					})] })
				})
			]
		})
	})] });
};
//#endregion
export { ReportButton as t };
