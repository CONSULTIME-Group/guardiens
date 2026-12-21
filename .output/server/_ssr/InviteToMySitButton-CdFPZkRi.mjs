import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as ArrowRight } from "../_libs/lucide-react6.mjs";
import { t as Calendar } from "../_libs/lucide-react25.mjs";
import { t as Check } from "../_libs/lucide-react31.mjs";
import { t as MapPin } from "../_libs/lucide-react106.mjs";
import { t as Plus } from "../_libs/lucide-react124.mjs";
import { t as Send } from "../_libs/lucide-react134.mjs";
import { a as DialogHeader, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { n as publicFirstName } from "./displayName-Cn8PBXP8.mjs";
import { n as formatSitPeriod } from "./dateRange-XhQCxsYU.mjs";
import { t as InviteSitterDialog } from "./InviteSitterDialog-BfmVmBy7.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/InviteToMySitButton-CdFPZkRi.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Bouton "Proposer une annonce" affichable n'importe où (carte gardien dans la
* recherche, profil public, etc.). Géré côté propriétaire :
*  - Charge les annonces publiées du user (rôle actif = owner)
*  - Si 0 annonce → CTA "Créer une annonce"
*  - Si 1 → ouvre directement le dialog d'invitation
*  - Si N → étape de sélection puis dialog d'invitation
*
* N'apparaît PAS si l'utilisateur n'est pas connecté ou n'est pas en mode
* propriétaire. Sinon, on affiche aussi un état "déjà invité" basé sur
* `sit_invitations` (coup d'œil rapide pour ne pas spammer).
*/
var InviteToMySitButton = ({ sitter, variant = "outline", size = "sm", label = "Proposer mon annonce", className, hideIfNoSits = false, onPublishedSitsResolved, hideIcon = false, source }) => {
	const { user, activeRole } = useAuth();
	const ownerId = user?.id ?? null;
	const isOwnerMode = !!user && (user.role === "owner" || user.role === "both" && activeRole === "owner");
	const isSelf = ownerId && sitter?.id === ownerId;
	const sitterFirstName = publicFirstName(sitter?.first_name) || "ce gardien";
	const [open, setOpen] = (0, import_react.useState)(false);
	const [publishedCount, setPublishedCount] = (0, import_react.useState)(hideIfNoSits ? null : 1);
	(0, import_react.useEffect)(() => {
		if (!hideIfNoSits) return;
		if (!isOwnerMode || !ownerId || isSelf) {
			setPublishedCount(0);
			return;
		}
		let cancel = false;
		(async () => {
			const { count } = await supabase.from("sits").select("id", {
				count: "exact",
				head: true
			}).eq("user_id", ownerId).eq("status", "published");
			if (cancel) return;
			const c = count ?? 0;
			setPublishedCount(c);
			onPublishedSitsResolved?.(c);
		})();
		return () => {
			cancel = true;
		};
	}, [
		hideIfNoSits,
		isOwnerMode,
		ownerId,
		isSelf,
		onPublishedSitsResolved
	]);
	const [sits, setSits] = (0, import_react.useState)(null);
	const [invitations, setInvitations] = (0, import_react.useState)([]);
	const [chosenSit, setChosenSit] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!open || !ownerId || !sitter?.id) return;
		let cancel = false;
		(async () => {
			const [{ data: sitRows }, { data: invRows }] = await Promise.all([supabase.from("sits").select("id, title, start_date, end_date, city").eq("user_id", ownerId).eq("status", "published").order("start_date", { ascending: true }), supabase.from("sit_invitations").select("sit_id, status").eq("owner_id", ownerId).eq("sitter_id", sitter.id)]);
			if (cancel) return;
			const { data: prof } = await supabase.from("profiles").select("city").eq("id", ownerId).maybeSingle();
			setSits((sitRows || []).map((s) => ({
				id: s.id,
				title: s.title,
				start_date: s.start_date,
				end_date: s.end_date,
				city: s.city ?? prof?.city ?? null
			})));
			setInvitations(invRows || []);
		})();
		return () => {
			cancel = true;
		};
	}, [
		open,
		ownerId,
		sitter?.id
	]);
	const invitedSitIds = (0, import_react.useMemo)(() => new Set(invitations.map((i) => i.sit_id)), [invitations]);
	(0, import_react.useEffect)(() => {
		if (!sits) return;
		const eligible = sits.filter((s) => !invitedSitIds.has(s.id));
		if (eligible.length === 1 && !chosenSit) setChosenSit(eligible[0]);
	}, [
		sits,
		invitedSitIds,
		chosenSit
	]);
	if (!isOwnerMode || !sitter || isSelf) return null;
	if (hideIfNoSits && (publishedCount === null || publishedCount === 0)) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
			variant,
			size,
			className,
			onClick: (e) => {
				e.preventDefault();
				e.stopPropagation();
				setChosenSit(null);
				setOpen(true);
				if (source) import("./analytics-B-PSPMub.mjs").then((n) => n.t).then((n) => n.t).then(({ trackEvent }) => trackEvent("sit_invite_opened", {
					source,
					metadata: { sitter_id: sitter?.id ?? null }
				}));
			},
			children: [hideIcon ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-3.5 w-3.5 mr-1.5" }), label]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
			open: open && !chosenSit,
			onOpenChange: (o) => {
				if (!o) {
					setOpen(false);
					setChosenSit(null);
				}
			},
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
				className: "max-w-lg",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, { children: ["Proposer une annonce à ", sitterFirstName] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Choisissez l'annonce que vous souhaitez lui proposer. Le gardien recevra une notification et pourra candidater en un clic." })] }), sits === null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground py-6 text-center",
					children: "Chargement…"
				}) : sits.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl border border-dashed border-border bg-card p-6 text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-foreground font-medium mb-1",
							children: "Vous n'avez aucune annonce publiée."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground mb-4",
							children: "Pour proposer une garde à ce gardien, créez d'abord une annonce."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/sits/new",
							onClick: () => setOpen(false),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-3.5 w-3.5 mr-1.5" }), " Créer mon annonce"]
							})
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-2 max-h-[60vh] overflow-y-auto",
					children: sits.map((s) => {
						const already = invitedSitIds.has(s.id);
						const period = formatSitPeriod(s.start_date, s.end_date);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: already,
							onClick: () => setChosenSit(s),
							className: `w-full text-left rounded-xl border p-3 transition ${already ? "border-border bg-muted/40 cursor-not-allowed opacity-70" : "border-border bg-card hover:border-primary/40 hover:bg-primary/[0.03]"}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 flex-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-medium text-sm truncate",
										children: s.title || "Annonce sans titre"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground mt-1",
										children: [period && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "inline-flex items-center gap-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "h-3 w-3" }),
												" ",
												period
											]
										}), s.city && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "inline-flex items-center gap-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-3 w-3" }),
												" ",
												s.city
											]
										})]
									})]
								}), already ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs text-success font-medium inline-flex items-center gap-1 shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3.5 w-3.5" }), " Déjà proposée"]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4 text-muted-foreground shrink-0" })]
							})
						}, s.id);
					})
				})]
			})
		}),
		chosenSit && ownerId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InviteSitterDialog, {
			open: open && !!chosenSit,
			onOpenChange: (o) => {
				if (!o) {
					setOpen(false);
					setChosenSit(null);
				}
			},
			sitter,
			sitId: chosenSit.id,
			ownerId,
			sitTitle: chosenSit.title || "",
			sitCity: chosenSit.city,
			startDate: chosenSit.start_date,
			endDate: chosenSit.end_date
		})
	] });
};
//#endregion
export { InviteToMySitButton as t };
