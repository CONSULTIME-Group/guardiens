import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { a as useLocation$1, c as useSearchParams, o as useNavigate$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { t as SITE_URL } from "./seo-CbbSMBCV.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { r as isLookOn } from "./lookPreview-BVTqDLEb.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { r as useQueryClient } from "../_libs/tanstack__react-query2.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as Archive } from "../_libs/lucide-react4.mjs";
import { t as ArrowRight } from "../_libs/lucide-react6.mjs";
import { t as BookOpen } from "../_libs/lucide-react17.mjs";
import { t as Calendar } from "../_libs/lucide-react25.mjs";
import { t as Check } from "../_libs/lucide-react31.mjs";
import { t as ChevronDown } from "../_libs/lucide-react32.mjs";
import { t as ChevronRight } from "../_libs/lucide-react34.mjs";
import { t as ChevronUp } from "../_libs/lucide-react35.mjs";
import { t as CircleCheck } from "../_libs/lucide-react38.mjs";
import { t as CircleX } from "../_libs/lucide-react43.mjs";
import { t as Circle } from "../_libs/lucide-react44.mjs";
import { t as Clock } from "../_libs/lucide-react46.mjs";
import { n as Crosshair, t as SlidersHorizontal } from "../_libs/lucide-react52.mjs";
import { t as GraduationCap } from "../_libs/lucide-react73.mjs";
import { t as Heart } from "../_libs/lucide-react81.mjs";
import { t as History } from "../_libs/lucide-react82.mjs";
import { t as House } from "../_libs/lucide-react84.mjs";
import { t as Image } from "../_libs/lucide-react89.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { t as MailCheck } from "../_libs/lucide-react103.mjs";
import { t as MapPin } from "../_libs/lucide-react106.mjs";
import { t as Minus } from "../_libs/lucide-react115.mjs";
import { t as PawPrint } from "../_libs/lucide-react120.mjs";
import { t as Pencil } from "../_libs/lucide-react122.mjs";
import { t as Plus } from "../_libs/lucide-react124.mjs";
import { t as RefreshCw } from "../_libs/lucide-react126.mjs";
import { t as RotateCcw } from "../_libs/lucide-react128.mjs";
import { t as Search } from "../_libs/lucide-react133.mjs";
import { t as Send } from "../_libs/lucide-react134.mjs";
import { t as Settings2 } from "../_libs/lucide-react135.mjs";
import { t as Share2 } from "../_libs/lucide-react137.mjs";
import { t as ShieldCheck } from "../_libs/lucide-react139.mjs";
import { t as Star } from "../_libs/lucide-react146.mjs";
import { t as Trash2 } from "../_libs/lucide-react153.mjs";
import { t as Users } from "../_libs/lucide-react161.mjs";
import { t as X } from "../_libs/lucide-react167.mjs";
import { t as Zap } from "../_libs/lucide-react168.mjs";
import { n as computeAffinityResultFull } from "./affinityScore-BKfYB9ND.mjs";
import { n as buildAccordDeGardeData, r as fetchAccordHouseGuide } from "./accordDeGarde-P6yU1DaG.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
import { t as differenceInDays } from "../_libs/date-fns16.mjs";
import { t as formatDistanceToNow } from "../_libs/date-fns19.mjs";
import { t as parseISO } from "../_libs/date-fns31.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { c as SelectValue, i as SelectItem, n as SelectContent, s as SelectTrigger, t as Select } from "./select-Cd8WiE0p.mjs";
import { t as Badge } from "./badge-BkDxt5Of.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-Bj_w_qst.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-BQ_bUnUG.mjs";
import { t as DEPT_NAMES } from "./departments-DVbRxmXx.mjs";
import { i as getSitPublishRequirements, n as getBlockingBlockers, o as needsCreateFormToPublish, t as buildSitPublishInput } from "./sit-publish-rules-BGtnv6RS.mjs";
import { t as Label } from "./label-BPuF5-mq.mjs";
import { i as TooltipTrigger, n as TooltipContent, t as Tooltip } from "./tooltip-qyu3b7-h.mjs";
import { t as Switch } from "./switch-JMM3RlDN.mjs";
import { t as avatarImageUrl } from "./storageImage-nyidlxFN.mjs";
import { i as daysFromToday, t as calendarDate } from "./calendarDate-DnA-j8WG.mjs";
import { n as AvatarFallback, r as AvatarImage, t as Avatar } from "./avatar-CNkpB1gL.mjs";
import { t as useIsMobile } from "./use-mobile-BHjt32rF.mjs";
import { n as CollapsibleContent, r as CollapsibleTrigger, t as Collapsible } from "./collapsible-CFDy3ouQ.mjs";
import { t as Slider } from "./slider-D4k-d2bf.mjs";
import { n as RadioGroupItem, t as RadioGroup } from "./radio-group-DqJbfafE.mjs";
import { n as logger } from "./logger-Yp1Jdho3.mjs";
import { n as PopoverContent, r as PopoverTrigger, t as Popover } from "./popover-Bj1dH3EN.mjs";
import { t as sendTransactionalEmail } from "./sendTransactionalEmail-3Pp8_ch6.mjs";
import { n as useToast, t as toast$1 } from "./use-toast-KrvZ-dr_.mjs";
import { t as LookMaybeFold } from "./LookMaybeFold-DVFgf43M.mjs";
import { c as usePublicGrades } from "./useKeysGrades-Bz7u7-47.mjs";
import { n as publicFirstName } from "./displayName-Cn8PBXP8.mjs";
import { t as LazyAccordDeGarde } from "./LazyAccordDeGarde-BYQz-cnS.mjs";
import { n as otherCandidatesNotice, r as useAcceptApplication } from "./acceptCopy-CFZ4K-8F.mjs";
import { n as declineOpenApplications, r as formatOpenApplicationLabel, t as OPEN_APPLICATION_STATUSES } from "./declineOpenApplications-CVAkckGl.mjs";
import { n as declineApplication, t as KIND_DECLINE_MESSAGES } from "./applicationDecline-Ds5mcY_y.mjs";
import { t as VerifiedBadge } from "./VerifiedBadge-BqKK3-W1.mjs";
import { n as useViewerOwnerForAffinity } from "./useViewerOwnerForAffinity-DQiTOAk4.mjs";
import { t as OwnerToSitterAffinity } from "./OwnerToSitterAffinity-Ku5JkIor.mjs";
import { o as sitterProfileHref } from "./sitterProfileV2-D6IaRP12.mjs";
import { n as PricingRecipientNotice } from "./PricingNotices-CpixO45j.mjs";
import { o as isCapReached } from "./applicationCap-CWJHsmab.mjs";
import { d as gradeTitle, f as isPublicLevel } from "./keysGrades-guDFvJqy.mjs";
import { t as TrustHaloAvatar } from "./TrustHaloAvatar-omrtnQEd.mjs";
import { n as cardImage } from "./keysMenagerie-BsFXwPyA.mjs";
import { r as haversineDistance, t as geocodeCity } from "./geocode--nw7k58q.mjs";
import { i as shouldPromptAnimalMention, n as animalToPresent, r as presentAnimalTitle, t as AnimalMentionDialog } from "./AnimalMentionDialog-QC9UqtEK.mjs";
import { t as getSitPublishBlockers } from "./sitPublishRules-CvOsWrdT.mjs";
import { i as loadHomePhotoGap } from "./homePhotos-DmFW2MX8.mjs";
import { c as propertyPhotoUrls, i as PUBLISH_PHOTO_PROMPT_HREF, o as countPropertyPhotos, u as shouldPromptPublishPhotos } from "./publishPhotoPrompt-BqQvJ__h.mjs";
import { t as PublishPhotoPromptDialog } from "./PublishPhotoPromptDialog-DzSnB3o2.mjs";
import { n as GradeEmblem } from "./GradeInfo-DGQjpF2S.mjs";
import { n as MissingSitCityInline } from "./MissingSitCityBanner-BxKnYkkB.mjs";
import { n as canShowRemoveSit, t as RepublishAlmaDialog } from "./RepublishAlmaDialog-C4O-nE9v.mjs";
import { t as SitPhotoManager } from "./SitPhotoManager-DST4PaGU.mjs";
import { t as useFavorites } from "./useFavorites-DD7ueJnU.mjs";
import { d as proposalTimeLeft } from "./sitProposal-BjgVfnKh.mjs";
import { a as getMemberPublicFirstName, i as getMemberInitial, n as getMemberAvatarUrl, o as isMemberLinkable } from "./memberUtils-DX1baRTP.mjs";
import { n as formatSitPeriod } from "./dateRange-XhQCxsYU.mjs";
import { t as ProBadge } from "./ProBadge-B51gBNep.mjs";
import { n as specialtyLabel } from "./proSpecialties-Dds3Bwrv.mjs";
import { n as useSitInvitations, t as InviteSitterDialog } from "./InviteSitterDialog-BfmVmBy7.mjs";
import { t as ProAvatarBadge } from "./ProAvatarBadge-DMehCnBN.mjs";
import { s as usePublicCardsMany } from "./useKeysRewards-Dww7XQMx.mjs";
import { a as SitFooterReassurance, c as useSitDerived, i as SitDetailHeader, n as PostConfirmationChecklist, o as SitImmersiveBody, r as ReviewsTab, s as SitImmersiveHero, t as CancelSitModal } from "./ReviewsTab-Cd0Pttni.mjs";
import { t as RemoveSitDialog } from "./RemoveSitDialog-BY-syXi6.mjs";
import { t as PushMomentOffer } from "./PushMomentOffer-BMZpaptY.mjs";
import { n as closedSitNotice } from "./ownSitAccess-DlmU5N-H.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/accueil-rencontre-440-BhPQ5z9K.js
var accueil_rencontre_440_default = "/assets/accueil-rencontre-440-DTqrqpye.webp";
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/OwnerSitView-BC4bMFBp.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function buildPlatformCandidates(params) {
	const byId = new Map(params.profiles.map((p) => [p.id, p]));
	const order = [];
	const appBySitter = /* @__PURE__ */ new Map();
	for (const a of params.openApplications) {
		if (!a.sitter_id) continue;
		if (!appBySitter.has(a.sitter_id)) {
			appBySitter.set(a.sitter_id, a.id);
			order.push(a.sitter_id);
		}
	}
	for (const id of params.conversationSitterIds) {
		if (!id || id === params.ownerId || order.includes(id)) continue;
		order.push(id);
	}
	const out = order.map((id) => {
		const p = byId.get(id);
		return {
			sitterId: id,
			firstName: (p?.first_name ?? "").trim() || "Membre",
			city: p?.city?.trim() || null,
			avatarUrl: p?.avatar_url || null,
			applicationId: appBySitter.get(id) ?? null
		};
	});
	return [...out.filter((c) => c.applicationId), ...out.filter((c) => !c.applicationId)];
}
/**
* Lot L4 : encart dans la gestion d'une annonce publiée sans fiche animal
* alors que le titre ou la description en cite un. Ouvre l'ajout d'animal.
*/
function PresentAnimalBanner({ sit, petCount }) {
	const navigate = useNavigate$1();
	const animal = animalToPresent(sit, petCount);
	if (!animal) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-lg border border-border bg-card p-4 text-sm text-card-foreground flex flex-col sm:flex-row sm:items-center gap-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex-1",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-medium",
				children: presentAnimalTitle(animal)
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-muted-foreground",
				children: "Votre annonce en parle, mais sa fiche n'a pas encore de présentation : les gardiens aiment savoir qui ils vont rencontrer."
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			size: "sm",
			onClick: () => {
				trackEvent("sit_animal_mention_add_pets", {
					source: "owner_view_published",
					metadata: { sit_id: sit.id }
				});
				navigate("/owner-profile?section=animals");
			},
			children: "Ajouter mon animal"
		})]
	});
}
/**
* Affiché au propriétaire quand sa garde commence dans ≤ 15 jours.
*
* Logique d'affichage :
* - On vérifie d'abord le nombre de gardiens d'urgence dans un rayon de 100 km autour de la ville.
* - count > 0 → bandeau complet "Alerter les gardiens d'urgence" (l'envoi cible 35 km).
* - count = 0 → bandeau replié, dépliable, expliquant que personne n'est encore disponible
*   dans la zone mais que ça évolue vite.
* - Erreur réseau ou ville non géocodée → on n'affiche rien (silencieux).
*/
var EmergencyAlertBanner = ({ sitId, sitCity, startDate }) => {
	const [alerting, setAlerting] = (0, import_react.useState)(false);
	const [alerted, setAlerted] = (0, import_react.useState)(false);
	const [dismissed, setDismissed] = (0, import_react.useState)(false);
	const [nearbyCount, setNearbyCount] = (0, import_react.useState)(null);
	const [expanded, setExpanded] = (0, import_react.useState)(false);
	const daysUntilStart = startDate ? daysFromToday(startDate) : null;
	const inWindow = daysUntilStart !== null && daysUntilStart <= 15 && daysUntilStart >= 0;
	(0, import_react.useEffect)(() => {
		if (!inWindow || dismissed) return;
		let cancelled = false;
		(async () => {
			try {
				const { data, error } = await supabase.functions.invoke("alert-emergency-sitters", { body: {
					sitCity,
					countOnly: true,
					radiusKm: 100
				} });
				if (cancelled) return;
				if (error) {
					setNearbyCount(null);
					return;
				}
				setNearbyCount(typeof data?.count === "number" ? data.count : 0);
			} catch {
				if (!cancelled) setNearbyCount(null);
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [
		inWindow,
		dismissed,
		sitCity
	]);
	if (!inWindow || dismissed) return null;
	if (nearbyCount === null) return null;
	const handleAlert = async () => {
		setAlerting(true);
		try {
			const { data, error } = await supabase.functions.invoke("alert-emergency-sitters", { body: {
				sitId,
				sitCity
			} });
			if (error) throw error;
			const count = data?.alerted || 0;
			setAlerted(true);
			toast.success(count > 0 ? `${count} gardien${count > 1 ? "s" : ""} d'urgence alerté${count > 1 ? "s" : ""} à proximité de ${sitCity}.` : "Aucun gardien d'urgence disponible dans votre zone pour le moment.");
		} catch {
			toast.error("Impossible d'alerter les gardiens d'urgence.");
		} finally {
			setAlerting(false);
		}
	};
	if (nearbyCount === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mb-6 rounded-xl border border-border bg-muted/30 px-4 py-3 relative",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				onClick: () => setDismissed(true),
				className: "absolute top-2.5 right-2.5 text-muted-foreground hover:text-foreground",
				"aria-label": "Fermer",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-3.5 w-3.5" })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				onClick: () => setExpanded((v) => !v),
				className: "flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground w-full text-left pr-6",
				"aria-expanded": expanded,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "h-4 w-4 shrink-0" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Gardiens d'urgence dans votre zone" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: `h-4 w-4 ml-auto transition-transform ${expanded ? "rotate-180" : ""}` })
				]
			}),
			expanded && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 text-sm text-muted-foreground space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Aucun gardien d'urgence n'est encore disponible près de ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: sitCity }),
					". Le réseau s'étoffe vite, n'hésitez pas à publier votre annonce, elle reste visible de tous les gardiens."
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/gardien-urgence",
						className: "text-primary hover:underline",
						children: "En savoir plus sur les gardiens d'urgence →"
					})
				})]
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mb-6 rounded-xl border-2 border-primary/30 bg-primary/5 p-4 md:p-5 relative",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			onClick: () => setDismissed(true),
			className: "absolute top-3 right-3 text-muted-foreground hover:text-foreground",
			"aria-label": "Fermer",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-start gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "inline-flex items-center justify-center h-10 w-10 rounded-full bg-primary/10 shrink-0 mt-0.5",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "h-5 w-5 text-primary" })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2 flex-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-heading text-base font-semibold",
						children: "Besoin d'un gardien rapidement ?"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted-foreground",
						children: [
							"Votre garde commence dans ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
								daysUntilStart,
								" jour",
								daysUntilStart > 1 ? "s" : ""
							] }),
							".",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
								" ",
								nearbyCount,
								" gardien",
								nearbyCount > 1 ? "s" : "",
								" d'urgence"
							] }),
							" ",
							nearbyCount > 1 ? "sont disponibles" : "est disponible",
							" à proximité de ",
							sitCity,
							", des membres expérimentés (5+ gardes, note ≥ 4.7, identité vérifiée) qui peuvent recevoir une alerte prioritaire."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted-foreground",
						children: [
							"Ils recevront une notification et pourront consulter votre annonce pour postuler.",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/gardien-urgence",
								className: "text-primary hover:underline",
								children: "En savoir plus →"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-center gap-3 pt-1",
						children: alerted ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							variant: "outline",
							disabled: true,
							className: "gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4 text-primary" }), " Gardiens alertés"]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							onClick: handleAlert,
							disabled: alerting,
							className: "gap-1.5",
							children: alerting ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }), " Envoi en cours…"] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "h-4 w-4" }), " Alerter les gardiens d'urgence"] })
						})
					})
				]
			})]
		})]
	});
};
var formatDate = (d) => d ? format(new Date(d), "d MMM yyyy", { locale: fr }) : ",";
var roleLabel = (role) => {
	switch (role) {
		case "admin": return "Admin";
		case "owner": return "Propriétaire";
		case "system": return "Système";
		default: return "Utilisateur";
	}
};
var SitDateHistory = ({ sitId }) => {
	const [changes, setChanges] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [open, setOpen] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const load = async () => {
			const { data, error } = await supabase.from("sit_date_changes").select("*").eq("sit_id", sitId).order("changed_at", { ascending: false });
			if (error || !data) {
				setLoading(false);
				return;
			}
			const rows = data;
			const ids = Array.from(new Set(rows.map((r) => r.changed_by).filter(Boolean)));
			if (ids.length > 0) {
				const { data: profiles } = await supabase.from("profiles").select("id, first_name, last_name").in("id", ids);
				const nameById = /* @__PURE__ */ new Map();
				(profiles || []).forEach((p) => {
					const name = [p.first_name, p.last_name].filter(Boolean).join(" ").trim();
					nameById.set(p.id, name || "Utilisateur");
				});
				rows.forEach((r) => {
					if (r.changed_by) r.actor_name = nameById.get(r.changed_by) || null;
				});
			}
			setChanges(rows);
			setLoading(false);
		};
		load();
	}, [sitId]);
	if (loading || changes.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-4 rounded-xl border border-border bg-card",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: () => setOpen((v) => !v),
			className: "w-full flex items-center justify-between gap-2 p-4 text-left",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "h-4 w-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-sm font-medium",
					children: [
						"Historique des dates (",
						changes.length,
						")"
					]
				})]
			}), open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronUp, { className: "h-4 w-4 text-muted-foreground" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "h-4 w-4 text-muted-foreground" })]
		}), open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "border-t border-border divide-y divide-border",
			children: changes.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "p-4 text-sm space-y-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-baseline justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "font-medium",
						children: [c.actor_name || roleLabel(c.changed_by_role), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-muted-foreground font-normal",
							children: [
								" ",
								"· ",
								roleLabel(c.changed_by_role)
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs text-muted-foreground",
						children: format(new Date(c.changed_at), "d MMM yyyy 'à' HH:mm", { locale: fr })
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-muted-foreground",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "line-through",
							children: [
								formatDate(c.old_start_date),
								" → ",
								formatDate(c.old_end_date)
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mx-2",
							children: "⟶"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-foreground font-medium",
							children: [
								formatDate(c.new_start_date),
								" → ",
								formatDate(c.new_end_date)
							]
						})
					]
				})]
			}, c.id))
		})]
	});
};
/**
* Lot RCH5 (14/11/2026) : distance du candidat au propriétaire, en km arrondis,
* entre les centres de commune publics (latitude_approx). Null si une position manque.
*/
function candidateDistanceKm(owner, sitter) {
	const ok = (p) => !!p && typeof p.latitude_approx === "number" && typeof p.longitude_approx === "number";
	if (!ok(owner) || !ok(sitter)) return null;
	const d = haversineDistance(owner.latitude_approx, owner.longitude_approx, sitter.latitude_approx, sitter.longitude_approx);
	return Number.isFinite(d) ? Math.max(1, Math.round(d)) : null;
}
var EmergencyBadge = ({ size = "sm", showTooltip = true }) => {
	const badge = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `inline-flex items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-amber-500 text-white shadow-sm ${size === "sm" ? "h-5 w-5" : "h-6 w-6"}`,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, {
			className: size === "sm" ? "h-3 w-3" : "h-3.5 w-3.5",
			fill: "currentColor"
		})
	});
	if (!showTooltip) return badge;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tooltip, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TooltipTrigger, {
		asChild: true,
		children: badge
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TooltipContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-xs",
		children: "Gardien d'urgence, expérimenté et éligible aux alertes prioritaires"
	}) })] });
};
var statusStyles = {
	pending: {
		label: "En attente",
		className: "bg-primary/10 text-primary"
	},
	viewed: {
		label: "En attente",
		className: "bg-primary/10 text-primary"
	},
	discussing: {
		label: "En discussion",
		className: "bg-accent text-foreground"
	},
	accepted: {
		label: "Acceptée",
		className: "bg-primary/10 text-primary"
	},
	rejected: {
		label: "Déclinée",
		className: "bg-muted text-muted-foreground"
	},
	cancelled: {
		label: "Annulée",
		className: "bg-muted text-muted-foreground"
	}
};
var statusOrder = {
	pending: 0,
	viewed: 0,
	discussing: 1,
	accepted: 2,
	rejected: 3,
	cancelled: 4
};
var ApplicationsList = ({ sitId, sitTitle, petNames, startDate, endDate, propertyId, sitStatus, statusFilter = null }) => {
	const { user } = useAuth();
	const { owner: viewerOwner } = useViewerOwnerForAffinity();
	const [sitContext, setSitContext] = (0, import_react.useState)({
		accepts_sitter_pets: void 0,
		accepts_sitter_children: void 0
	});
	const [applications, setApplications] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [confirmApp, setConfirmApp] = (0, import_react.useState)(null);
	const [declineApp, setDeclineApp] = (0, import_react.useState)(null);
	const [declineMessage, setDeclineMessage] = (0, import_react.useState)("");
	const [declineCustom, setDeclineCustom] = (0, import_react.useState)(false);
	const [declinedOpen, setDeclinedOpen] = (0, import_react.useState)(true);
	const [sortMode, setSortMode] = (0, import_react.useState)("affinity");
	const sitterGrades = usePublicGrades(applications.map((a) => a.sitter_id));
	const sitterCards = usePublicCardsMany(applications.map((a) => a.sitter_id));
	const navigate = useNavigate$1();
	const declineTemplates = KIND_DECLINE_MESSAGES;
	const load = async () => {
		const { data } = await supabase.from("applications").select("*").eq("sit_id", sitId).order("created_at", { ascending: false });
		if (!data) {
			setLoading(false);
			return;
		}
		const sitterIds = [...new Set(data.map((a) => a.sitter_id).filter(Boolean))];
		if (sitterIds.length === 0) {
			setApplications([]);
			setLoading(false);
			return;
		}
		const [{ data: sitterProfs }, { data: ownerPoint }] = await Promise.all([supabase.from("public_profiles").select("id, first_name, city, avatar_url, bio, identity_verified, completed_sits_count, is_founder, latitude_approx, longitude_approx").in("id", sitterIds), user?.id ? supabase.from("public_profiles").select("latitude_approx, longitude_approx").eq("id", user.id).maybeSingle() : Promise.resolve({ data: null })]);
		const sitterProfMap = /* @__PURE__ */ new Map();
		(sitterProfs ?? []).forEach((p) => sitterProfMap.set(p.id, p));
		const missingSitterIds = sitterIds.filter((id) => id && !sitterProfMap.has(id));
		if (missingSitterIds.length > 0) {
			const { data: anon } = await supabase.rpc("get_member_display", { _ids: missingSitterIds });
			anon?.forEach((p) => {
				sitterProfMap.set(p.id, {
					id: p.id,
					first_name: p.first_name,
					avatar_url: p.avatar_url,
					is_deleted: Boolean(p.is_deleted)
				});
			});
		}
		data.forEach((row) => {
			row.sitter = row.sitter_id ? sitterProfMap.get(row.sitter_id) ?? null : null;
			row.distanceKm = candidateDistanceKm(ownerPoint, row.sitter);
		});
		const [spRes, revRes, badgeRes, emRes, sitCtxRes] = await Promise.all([
			supabase.from("sitter_profiles_affinity").select("user_id, experience_years, life_pace, lifestyle, availability_during, has_vehicle, has_license, languages, interests, work_during_sit, sensitivities, animal_types, sitter_type, travels_with_children, travels_with_own_animals, special_animal_skills, farm_animals_ok").in("user_id", sitterIds),
			supabase.from("reviews").select("reviewee_id, overall_rating").in("reviewee_id", sitterIds).eq("published", true),
			supabase.from("public_badge_attributions").select("user_id, badge_id").in("user_id", sitterIds),
			supabase.from("emergency_sitter_profiles").select("user_id").in("user_id", sitterIds).eq("is_active", true),
			supabase.from("sits").select("accepts_sitter_pets, accepts_sitter_children").eq("id", sitId).maybeSingle()
		]);
		const spMap = /* @__PURE__ */ new Map();
		(spRes.data || []).forEach((r) => spMap.set(r.user_id, r));
		const revMap = /* @__PURE__ */ new Map();
		(revRes.data || []).forEach((r) => {
			const arr = revMap.get(r.reviewee_id) || [];
			arr.push(r.overall_rating);
			revMap.set(r.reviewee_id, arr);
		});
		const badgeGrouped = /* @__PURE__ */ new Map();
		(badgeRes.data || []).forEach((b) => {
			const inner = badgeGrouped.get(b.user_id) || /* @__PURE__ */ new Map();
			inner.set(b.badge_id, (inner.get(b.badge_id) || 0) + 1);
			badgeGrouped.set(b.user_id, inner);
		});
		const emSet = new Set((emRes.data || []).map((r) => r.user_id));
		const enriched = data.map((app) => {
			const sp = spMap.get(app.sitter_id) || null;
			const ratings = revMap.get(app.sitter_id) || [];
			const avgRating = ratings.length > 0 ? (ratings.reduce((s, n) => s + n, 0) / ratings.length).toFixed(1) : null;
			const inner = badgeGrouped.get(app.sitter_id);
			const badgeCounts = inner ? Array.from(inner.entries()).map(([badge_key, count]) => ({
				badge_key,
				count
			})).sort((a, b) => b.count - a.count) : [];
			const affinityInput = sp ? {
				animal_types: sp.animal_types,
				life_pace: sp.life_pace,
				lifestyle: sp.lifestyle,
				languages: sp.languages,
				interests: sp.interests,
				work_during_sit: sp.work_during_sit,
				availability_during: sp.availability_during,
				sensitivities: sp.sensitivities,
				sitter_type: sp.sitter_type,
				experience_years: sp.experience_years,
				travels_with_children: sp.travels_with_children,
				travels_with_own_animals: sp.travels_with_own_animals,
				special_animal_skills: sp.special_animal_skills,
				farm_animals_ok: sp.farm_animals_ok,
				has_vehicle: sp.has_vehicle,
				has_license: sp.has_license
			} : null;
			return {
				...app,
				sitterProfile: sp,
				sitterAffinityInput: affinityInput,
				avgRating,
				reviewCount: ratings.length,
				badgeCounts,
				isEmergencySitter: emSet.has(app.sitter_id)
			};
		});
		enriched.sort((a, b) => (statusOrder[a.status] ?? 99) - (statusOrder[b.status] ?? 99));
		setApplications(enriched);
		setSitContext({
			accepts_sitter_pets: sitCtxRes.data?.accepts_sitter_pets ?? null,
			accepts_sitter_children: sitCtxRes.data?.accepts_sitter_children ?? null
		});
		setLoading(false);
	};
	(0, import_react.useEffect)(() => {
		load();
	}, [sitId]);
	const { acceptApplication, accepting, accordDialog } = useAcceptApplication({
		onAccepted: () => {
			setConfirmApp(null);
			load();
		},
		onAccordClosed: () => {
			setConfirmApp(null);
			load();
		}
	});
	const handleAccept = async (app) => {
		if (!await acceptApplication({
			applicationId: app.id,
			sitId,
			sitterId: app.sitter_id,
			sitterFirstName: getMemberPublicFirstName(app.sitter, "")
		})) {
			setConfirmApp(null);
			load();
		}
	};
	const [declining, setDeclining] = (0, import_react.useState)(false);
	const handleDecline = async (app, message) => {
		if (declining) return;
		setDeclining(true);
		try {
			if (!user) return;
			const changed = await declineApplication({
				applicationId: app.id,
				sitId,
				sitterId: app.sitter_id,
				sitTitle,
				ownerId: user.id,
				message
			});
			toast$1({ title: changed ? "Candidature déclinée" : "Cette candidature a déjà reçu une réponse." });
			setDeclineApp(null);
			setDeclineMessage("");
			setDeclineCustom(false);
			load();
		} catch (error) {
			logger.error("handleDecline error", { error: String(error) });
			toast$1({
				title: "Erreur",
				description: "Impossible de décliner la candidature.",
				variant: "destructive"
			});
		} finally {
			setDeclining(false);
		}
	};
	const handleReinvite = async (app) => {
		try {
			const { error } = await supabase.rpc("reopen_application", { p_application_id: app.id });
			if (error) throw error;
			toast$1({
				title: "Candidature rouverte",
				description: `${getMemberPublicFirstName(app.sitter, "Le gardien")} peut reprendre la discussion et repostuler.`
			});
			load();
		} catch (err) {
			toast$1({
				title: "Impossible de rouvrir la candidature",
				description: err?.message ?? "Une erreur est survenue.",
				variant: "destructive"
			});
		}
	};
	startDate && endDate && differenceInDays(parseISO(endDate), parseISO(startDate));
	const rawActive = applications.filter((a) => !["rejected", "cancelled"].includes(a.status));
	const declinedApps = applications.filter((a) => ["rejected", "cancelled"].includes(a.status));
	const affinityByApp = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		if (!viewerOwner) return map;
		const ownerWithSit = {
			...viewerOwner,
			accepts_sitter_pets: sitContext.accepts_sitter_pets ?? void 0,
			accepts_sitter_children: sitContext.accepts_sitter_children ?? void 0
		};
		rawActive.forEach((app) => {
			if (!app.sitterAffinityInput) return;
			const res = computeAffinityResultFull(ownerWithSit, app.sitterAffinityInput);
			map.set(app.id, res.score);
		});
		return map;
	}, [
		rawActive,
		viewerOwner,
		sitContext.accepts_sitter_pets,
		sitContext.accepts_sitter_children
	]);
	const activeApps = (0, import_react.useMemo)(() => {
		let arr = [...rawActive];
		if (statusFilter === "pending") arr = arr.filter((a) => a.status === "pending" || a.status === "viewed" || a.status === "discussing");
		else if (statusFilter === "viewed") arr = arr.filter((a) => a.status === "viewed");
		else if (statusFilter === "discussing") arr = arr.filter((a) => a.status === "discussing");
		else if (statusFilter === "declined") arr = [];
		const isPending = (s) => s === "pending" || s === "viewed";
		arr.sort((a, b) => {
			const pa = isPending(a.status) ? 0 : 1;
			const pb = isPending(b.status) ? 0 : 1;
			if (pa !== pb) return pa - pb;
			if (sortMode === "affinity") {
				const sa = affinityByApp.get(a.id) ?? -1;
				const sb = affinityByApp.get(b.id) ?? -1;
				if (sa !== sb) return sb - sa;
			} else if (sortMode === "rating") {
				const ra = a.avgRating ? parseFloat(a.avgRating) : -1;
				const rb = b.avgRating ? parseFloat(b.avgRating) : -1;
				if (ra !== rb) return rb - ra;
			}
			const da = new Date(a.created_at ?? 0).getTime();
			return new Date(b.created_at ?? 0).getTime() - da;
		});
		return arr;
	}, [
		rawActive,
		sortMode,
		affinityByApp,
		statusFilter
	]);
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-muted-foreground",
		children: "Chargement des candidatures..."
	});
	const renderCard = (app) => {
		const sitter = app.sitter;
		const status = statusStyles[app.status] || statusStyles.pending;
		const completedSits = sitter?.completed_sits_count || 0;
		const isPendingLike = app.status === "pending" || app.status === "viewed";
		const receivedLabel = app.created_at ? `Reçue ${formatDistanceToNow(new Date(app.created_at), {
			addSuffix: true,
			locale: fr
		})}` : null;
		const affinityScore = affinityByApp.get(app.id);
		const affinityClass = typeof affinityScore === "number" ? affinityScore >= 70 ? "bg-success/10 text-success" : affinityScore >= 50 ? "bg-warning/10 text-warning-foreground" : "bg-muted text-muted-foreground" : null;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-card border border-border rounded-2xl p-5 mb-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start gap-3",
					children: [
						(() => {
							const avatarInner = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrustHaloAvatar, {
									size: "h-12 w-12",
									verified: sitter?.identity_verified,
									avgRating: app.avgRating ? parseFloat(app.avgRating) : null,
									sitsCount: completedSits,
									children: getMemberAvatarUrl(sitter) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: avatarImageUrl(getMemberAvatarUrl(sitter), 48),
										alt: `Photo de ${getMemberPublicFirstName(sitter, "gardien")}`,
										className: "w-full h-full object-cover"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-full h-full rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium text-lg",
										children: getMemberInitial(sitter)
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProAvatarBadge, {
									status: sitter?.pro_status,
									size: "sm"
								}),
								isPublicLevel(sitterGrades[app.sitter_id]?.level) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "pointer-events-none absolute -bottom-1 -right-1.5",
									"data-testid": "application-grade-badge",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GradeEmblem, {
										level: sitterGrades[app.sitter_id].level,
										city: sitterGrades[app.sitter_id].commune,
										size: 26
									})
								})
							] });
							return isMemberLinkable(sitter) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: sitterProfileHref(app.sitter_id, "candidature"),
								className: "shrink-0 relative block",
								"aria-label": `Voir le profil de ${getMemberPublicFirstName(sitter, "ce gardien")}`,
								children: avatarInner
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "shrink-0 relative block",
								children: avatarInner
							});
						})(),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1 min-w-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 flex-wrap",
									children: [
										isMemberLinkable(sitter) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: sitterProfileHref(app.sitter_id, "candidature"),
											className: "text-base font-semibold text-foreground hover:underline",
											children: getMemberPublicFirstName(sitter, "Gardien")
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-base font-semibold text-foreground",
											children: getMemberPublicFirstName(sitter, "Gardien")
										}),
										sitter?.identity_verified && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerifiedBadge, { size: "sm" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProBadge, {
											status: sitter?.pro_status,
											size: "sm"
										}),
										app.isEmergencySitter && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmergencyBadge, {
											size: "sm",
											showTooltip: true
										}),
										receivedLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-xs text-muted-foreground font-normal",
											children: ["· ", receivedLabel]
										})
									]
								}),
								isPublicLevel(sitterGrades[app.sitter_id]?.level) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-semibold text-primary mt-0.5",
									"data-testid": "application-grade-title",
									children: gradeTitle(sitterGrades[app.sitter_id].level, sitterGrades[app.sitter_id].commune)
								}),
								(sitterCards[app.sitter_id]?.length ?? 0) > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "mt-1 flex flex-wrap gap-1.5",
									"aria-label": "Cartes choisies",
									"data-testid": "application-cards",
									children: sitterCards[app.sitter_id].slice(0, 3).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "inline-flex items-center gap-1.5 rounded-full border border-[#E4D3BF] bg-[#F6EFE6] py-0.5 pl-1 pr-2.5 text-[12px] text-foreground",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: cardImage(c.code),
											alt: "",
											loading: "lazy",
											width: 400,
											height: 400,
											className: "h-5 w-5 object-contain"
										}), c.titre]
									}, c.code))
								}),
								(sitter?.pro_status === "declared" || sitter?.pro_status === "verified") && specialtyLabel(sitter?.pro_specialty) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm text-muted-foreground mt-0.5",
									children: ["Professionnel : ", specialtyLabel(sitter?.pro_specialty)]
								}),
								app.pricing_flag && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PricingRecipientNotice, { className: "mt-1.5" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3 text-sm text-muted-foreground flex-wrap mt-0.5",
									children: [
										sitter?.city && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "inline-flex items-center gap-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-3 w-3" }),
												sitter.city,
												typeof app.distanceKm === "number" ? ` · ${app.distanceKm} km` : ""
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
											completedSits,
											" garde",
											completedSits !== 1 ? "s" : "",
											" sur Guardiens"
										] }),
										app.avgRating ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "inline-flex items-center gap-1 text-primary",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "h-3 w-3 fill-current" }),
												app.avgRating,
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-muted-foreground",
													children: [
														"(",
														app.reviewCount,
														" avis)"
													]
												})
											]
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "italic",
											children: "Aucun avis"
										}),
										app.badgeCounts && app.badgeCounts.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
											app.badgeCounts.reduce((n, b) => n + b.count, 0),
											" écusson",
											app.badgeCounts.reduce((n, b) => n + b.count, 0) > 1 ? "s" : ""
										] })
									]
								}),
								app.sitterAffinityInput && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: `mt-2 inline-flex rounded-full px-2 py-0.5 ${affinityClass ?? ""}`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OwnerToSitterAffinity, {
										sitterProfile: app.sitterAffinityInput,
										context: "owner_applications_list",
										targetId: app.sitter_id,
										size: "sm",
										showCta: false,
										scope: "list",
										displayKey: "score"
									})
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: `px-3 py-1 rounded-full text-xs font-medium shrink-0 inline-flex items-center gap-1.5 ${status.className}`,
							children: [isPendingLike && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "relative flex h-1.5 w-1.5",
								"aria-hidden": "true",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-60" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "relative inline-flex rounded-full h-1.5 w-1.5 bg-primary" })]
							}), status.label]
						})
					]
				}),
				app.message && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "bg-muted/50 rounded-xl p-3 text-sm text-foreground/80 my-3 italic",
					children: app.message
				}),
				(app.status === "pending" || app.status === "viewed") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 mt-4 flex-wrap",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: sitterProfileHref(app.sitter_id, "candidature"),
							target: "_blank",
							className: "border border-border rounded-full px-4 py-2 text-sm text-foreground hover:border-primary transition-colors",
							children: "Voir le profil"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: async () => {
								if (!user) return;
								const { startConversationAndNavigate } = await import("./conversation-CF0uIE-S.mjs").then((n) => n.n).then((n) => n.n);
								if (await startConversationAndNavigate({
									otherUserId: app.sitter_id,
									context: "sit_application",
									sitId
								}, navigate)) await supabase.from("applications").update({ status: "discussing" }).eq("id", app.id);
							},
							className: "border border-primary text-primary rounded-full px-4 py-2 text-sm hover:bg-primary/10 transition-colors",
							children: "Contacter"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setConfirmApp(app),
							className: "bg-primary text-primary-foreground rounded-full px-4 py-2 text-sm font-medium hover:bg-primary/90 transition-colors",
							children: "Accepter"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							size: "sm",
							onClick: () => {
								setDeclineApp(app);
								setDeclineMessage(KIND_DECLINE_MESSAGES[0]);
								setDeclineCustom(false);
							},
							className: "text-muted-foreground hover:text-destructive ml-auto",
							children: "Décliner"
						})
					]
				}),
				app.status === "discussing" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 mt-4 flex-wrap",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: sitterProfileHref(app.sitter_id, "candidature"),
							target: "_blank",
							className: "border border-border rounded-full px-4 py-2 text-sm text-foreground hover:border-primary transition-colors",
							children: "Voir le profil"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: async () => {
								if (!user) return;
								const { startConversationAndNavigate } = await import("./conversation-CF0uIE-S.mjs").then((n) => n.n).then((n) => n.n);
								await startConversationAndNavigate({
									otherUserId: app.sitter_id,
									context: "sit_application",
									sitId
								}, navigate);
							},
							className: "border border-primary text-primary rounded-full px-4 py-2 text-sm hover:bg-primary/10 transition-colors",
							children: "Contacter"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setConfirmApp(app),
							className: "bg-primary text-primary-foreground rounded-full px-4 py-2 text-sm font-medium hover:bg-primary/90 transition-colors",
							children: "Accepter"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							size: "sm",
							onClick: () => {
								setDeclineApp(app);
								setDeclineMessage(KIND_DECLINE_MESSAGES[0]);
								setDeclineCustom(false);
							},
							className: "text-muted-foreground hover:text-destructive ml-auto",
							children: "Décliner"
						})
					]
				}),
				app.status === "accepted" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-primary font-medium inline-flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4" }), sitStatus === "completed" || sitStatus === "archived" ? "Garde terminée" : "Garde confirmée"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: async () => {
							const { data: conv } = await supabase.from("conversations").select("id").eq("sit_id", sitId).eq("sitter_id", app.sitter_id).maybeSingle();
							if (conv) navigate(`/messages?c=${conv.id}`);
							else navigate("/messages");
						},
						className: "inline-block border border-border rounded-full px-4 py-2 text-sm text-foreground hover:border-primary transition-colors",
						children: "Voir la messagerie"
					})]
				}),
				(app.status === "rejected" || app.status === "cancelled") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-4 items-center mt-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: sitterProfileHref(app.sitter_id, "candidature"),
							target: "_blank",
							className: "text-xs text-primary hover:underline",
							children: "Voir le profil →"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: async () => {
								if (!user) return;
								const { startConversationAndNavigate } = await import("./conversation-CF0uIE-S.mjs").then((n) => n.n).then((n) => n.n);
								await startConversationAndNavigate({
									otherUserId: app.sitter_id,
									context: "sit_application",
									sitId
								}, navigate);
							},
							className: "text-xs text-primary hover:underline",
							children: "Contacter →"
						}),
						app.status === "rejected" && sitStatus === "published" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							size: "sm",
							onClick: (e) => {
								e.stopPropagation();
								handleReinvite(app);
							},
							children: "Rouvrir cette candidature"
						})
					]
				})
			]
		}, app.id);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		applications.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-[14px]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: accueil_rencontre_440_default,
				alt: "",
				"aria-hidden": "true",
				width: 84,
				height: 104,
				loading: "lazy",
				className: "h-[104px] w-[84px] shrink-0 object-contain"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[15px] leading-relaxed text-muted-foreground",
				children: "Chaque candidature s'affiche ici et vous arrive aussi par email."
			})]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			activeApps.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-end gap-2 mb-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					htmlFor: "app-sort",
					className: "text-xs text-muted-foreground",
					children: "Trier par"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
					value: sortMode,
					onValueChange: (v) => setSortMode(v),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
						id: "app-sort",
						className: "h-8 w-[180px] text-sm",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: "affinity",
							children: "Affinité"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: "rating",
							children: "Note"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: "recent",
							children: "Plus récentes"
						})
					] })]
				})]
			}),
			activeApps.map(renderCard),
			declinedApps.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Collapsible, {
				open: declinedOpen,
				onOpenChange: setDeclinedOpen,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CollapsibleTrigger, {
					className: "flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mt-4 mb-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: `h-4 w-4 transition-transform ${declinedOpen ? "rotate-180" : ""}` }),
						"Candidatures déclinées (",
						declinedApps.length,
						")"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CollapsibleContent, { children: declinedApps.map(renderCard) })]
			})
		] }),
		confirmApp && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
			open: !!confirmApp,
			onOpenChange: () => setConfirmApp(null),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
				className: "max-w-md",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, {
					className: "font-heading",
					children: [
						"Choisir ",
						getMemberPublicFirstName(confirmApp.sitter, "ce gardien"),
						" pour votre garde ?"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2 text-sm text-muted-foreground",
						"data-testid": "rej1-accept-notice",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "m-0",
								children: [
									"La garde est alors confirmée avec ",
									getMemberPublicFirstName(confirmApp.sitter, "ce gardien"),
									"."
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "m-0",
								children: otherCandidatesNotice(rawActive.filter((a) => a.id !== confirmApp.id).map((a) => getMemberPublicFirstName(a.sitter, "")))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "m-0",
								children: "Vous pourrez revenir sur ce choix pendant une heure, depuis la conversation."
							})
						]
					})
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex justify-end gap-2 mt-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => setConfirmApp(null),
						children: "Annuler"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: () => handleAccept(confirmApp),
						disabled: accepting,
						children: ["Choisir ", getMemberPublicFirstName(confirmApp.sitter, "ce gardien")]
					})]
				})]
			})
		}),
		declineApp && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
			open: !!declineApp,
			onOpenChange: (o) => {
				if (!o) {
					setDeclineApp(null);
					setDeclineMessage("");
					setDeclineCustom(false);
				}
			},
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
				className: "max-w-md",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, {
						className: "font-heading",
						children: [
							"Décliner la candidature de ",
							getMemberPublicFirstName(declineApp.sitter, "ce gardien"),
							" ?"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Le gardien sera notifié. Vous pouvez toujours accepter d'autres candidatures." })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3 mt-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-medium text-foreground",
								children: "Un mot aimable pour le gardien"
							}),
							declineTemplates.map((tpl, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									setDeclineMessage(tpl);
									setDeclineCustom(false);
								},
								className: `w-full text-left p-3 rounded-lg border text-sm transition-colors ${declineMessage === tpl && !declineCustom ? "border-primary bg-primary/5 text-foreground" : "border-border bg-card text-muted-foreground hover:border-primary/50"}`,
								children: tpl
							}, i)),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									setDeclineCustom(true);
									if (declineTemplates.includes(declineMessage)) setDeclineMessage("");
								},
								className: `w-full text-left p-3 rounded-lg border text-sm transition-colors ${declineCustom ? "border-primary bg-primary/5 text-foreground" : "border-border bg-card text-muted-foreground hover:border-primary/50"}`,
								children: "Écrire un message personnalisé"
							}),
							declineCustom && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								value: declineMessage,
								onChange: (e) => setDeclineMessage(e.target.value),
								placeholder: "Votre message au gardien…",
								maxLength: 300,
								rows: 3,
								className: "w-full rounded-lg border border-border bg-background p-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/30"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-end gap-2 mt-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							onClick: () => {
								setDeclineApp(null);
								setDeclineMessage("");
								setDeclineCustom(false);
							},
							children: "Annuler"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "destructive",
							onClick: () => handleDecline(declineApp, declineMessage),
							disabled: declining,
							"data-testid": "msg2-decline-confirm",
							children: declining ? "Envoi…" : "Décliner la candidature"
						})]
					})
				]
			})
		}),
		accordDialog
	] });
};
/**
* AccordOwnerStatusBanner.tsx
*
* Bandeau de statut de l'accord de garde côté propriétaire.
* Cas gérés :
*   owner_pending    : accord disponible, pas encore signé par le propriétaire
*   owner_declined   : refus explicite du propriétaire (tracé en base)
*   gardien_pending  : propriétaire signé, en attente du gardien
*   gardien_declined : refus explicite du gardien (visible du propriétaire)
*   both_signed      : signatures complètes
* Ne s'affiche que pour les gardes confirmées (confirmed / in_progress / completed).
*
* La signature du propriétaire repasse par la modale AccordDeGarde, ouverte
* par le parent via la prop onSignAccord.
*/
function AccordOwnerStatusBanner({ sitId, sitStatus, onSignAccord, refreshKey }) {
	const [status, setStatus] = (0, import_react.useState)(null);
	const [later, setLater] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (![
			"confirmed",
			"in_progress",
			"completed"
		].includes(sitStatus)) return;
		let cancelled = false;
		supabase.rpc("get_garde_accord_status", { p_garde_id: sitId }).then(({ data }) => {
			if (cancelled) return;
			const d = data ?? null;
			const proprio = d?.proprio ?? null;
			const gardien = d?.gardien ?? null;
			setStatus({
				owner_signed: !!proprio?.accepted,
				sitter_signed: !!gardien?.accepted,
				owner_declined: !!proprio?.declined && !proprio?.accepted,
				sitter_declined: !!gardien?.declined && !gardien?.accepted
			});
		});
		return () => {
			cancelled = true;
		};
	}, [
		sitId,
		sitStatus,
		refreshKey
	]);
	if (!status) return null;
	const description = "Ce document résume les dates, ce que chacun s'engage à faire, et les contacts utiles pour cette garde.";
	if (!status.owner_signed && !status.owner_declined) {
		if (later) return null;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-xl border border-primary/30 bg-primary/5 p-4 space-y-2",
			"data-testid": "accord-owner-pending",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-medium text-sm",
					children: "Un accord de garde, si vous le souhaitez"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Facultatif. Il met par écrit les dates, ce que chacun prévoit et les contacts utiles."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-medium text-pastel-sage-ink",
					children: "Guardiens est gratuit, pour vous comme pour votre gardien."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2 pt-1",
					children: [onSignAccord && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						className: "min-h-11 rounded-full px-5",
						onClick: onSignAccord,
						children: "Lire l'accord"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "outline",
						className: "min-h-11 rounded-full px-5",
						onClick: () => setLater(true),
						children: "Plus tard"
					})]
				})
			]
		});
	}
	if (status.owner_declined) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl border border-border bg-muted/40 p-4 space-y-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-medium text-sm",
				children: "Vous avez choisi de ne pas signer l'accord de garde."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: description
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Ce choix est visible de votre gardien. Vous pouvez changer d'avis à tout moment : l'accord reste disponible."
			}),
			onSignAccord && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				size: "sm",
				variant: "outline",
				className: "mt-2",
				onClick: onSignAccord,
				children: "Relire et signer l'accord"
			})
		]
	});
	if (status.sitter_declined) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl border border-border bg-muted/40 p-4 space-y-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-medium text-sm",
				children: "Votre gardien a choisi de ne pas signer l'accord de garde."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: description
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "C'est un choix explicite, pas un simple oubli. La garde reste confirmée ; un message pour en parler ensemble est souvent la meilleure suite."
			})
		]
	});
	if (!status.sitter_signed) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl border border-border bg-muted/40 p-4 space-y-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-medium text-sm",
				children: "En attente de signature du gardien."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: description
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Vous avez signé l'accord de garde. Votre gardien en a été prévenu et peut le signer à son tour depuis la page de la garde."
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl border border-success/30 bg-success/5 p-4 space-y-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "font-medium text-sm text-success",
			children: "Garde confirmée, accord signé des deux côtés."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted-foreground",
			children: "Vous pouvez retrouver l'accord dans votre espace à tout moment."
		})]
	});
}
/**
* Bloc "Gérer cette garde", visible uniquement par le propriétaire.
* Centralise les actions de gestion : modifier, partager, annuler.
*
* Affiché en bas de la page d'annonce pour ne pas polluer la lecture,
* mais visuellement clair (pas un lien tertiaire microscopique).
*/
var OwnerSitManagement = ({ sitId, propertyId, status, canCancel, inProgress = false, onCancelClick, onShareClick, canUnpublish, onUnpublishClick, canArchive, onArchiveClick, canRemove, onRemoveClick }) => {
	const location = useLocation$1();
	const ref = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (location.hash !== "#gerer-cette-garde") return;
		const t = window.setTimeout(() => ref.current?.scrollIntoView({
			behavior: "smooth",
			block: "start"
		}), 300);
		return () => window.clearTimeout(t);
	}, [location.hash]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		ref,
		id: "gerer-cette-garde",
		className: "mt-10 mb-6 rounded-xl border border-border bg-muted/30 p-5 md:p-6 scroll-mt-24",
		"aria-labelledby": "owner-management-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 mb-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings2, {
					className: "h-4 w-4 text-muted-foreground",
					"aria-hidden": "true"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "owner-management-title",
					className: "font-heading font-semibold text-base",
					children: "Gérer cette garde"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground mb-4",
				children: "Toutes les actions disponibles pour cette annonce."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 md:grid-cols-4 gap-2",
				children: [
					status === "archived" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						size: "sm",
						asChild: true,
						className: "justify-start gap-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: `/sits/create?from=${sitId}&mode=copy`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "h-3.5 w-3.5" }), "Republier"]
						})
					}) : status !== "completed" && status !== "cancelled" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						size: "sm",
						asChild: true,
						className: "justify-start gap-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: `/sits/${sitId}/edit`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "h-3.5 w-3.5" }), "Modifier"]
						})
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						size: "sm",
						asChild: true,
						className: "justify-start gap-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: `/house-guide/${propertyId}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "h-3.5 w-3.5" }), "Guide maison"]
						})
					}),
					onShareClick && status === "published" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "outline",
						size: "sm",
						onClick: onShareClick,
						className: "justify-start gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "h-3.5 w-3.5" }), "Partager"]
					}),
					canUnpublish && onUnpublishClick && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "outline",
						size: "sm",
						onClick: onUnpublishClick,
						className: "justify-start gap-2 text-destructive-text hover:text-destructive-text hover:bg-destructive/10 border-destructive/30 hover:border-destructive/50",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-3.5 w-3.5" }), "Dépublier l'annonce"]
					}),
					canArchive && onArchiveClick && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "outline",
						size: "sm",
						onClick: onArchiveClick,
						className: "justify-start gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Archive, { className: "h-3.5 w-3.5" }), "Archiver l'annonce"]
					}),
					canRemove && onRemoveClick && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "outline",
						size: "sm",
						onClick: onRemoveClick,
						className: "justify-start gap-2 text-destructive-text hover:text-destructive-text hover:bg-destructive/10 border-destructive/30 hover:border-destructive/50",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-3.5 w-3.5" }), "Supprimer l'annonce"]
					}),
					canCancel && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "outline",
						size: "sm",
						onClick: onCancelClick,
						className: "justify-start gap-2 text-destructive-text hover:text-destructive-text hover:bg-destructive/10 border-destructive/30 hover:border-destructive/50",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-3.5 w-3.5" }), inProgress ? "Mettre fin à la garde" : "Annuler la garde"]
					})
				]
			}),
			canCancel && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground mt-3",
				children: inProgress ? "La garde est en cours. Prévenez d'abord votre gardien : il reçoit aussi une notification dès votre confirmation." : "L'annulation est définitive. Le gardien sera notifié immédiatement."
			}),
			canUnpublish && !canCancel && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground mt-3",
				children: "Dépublier remet l'annonce en brouillon : elle ne sera plus visible des gardiens mais vous pourrez la republier à tout moment."
			})
		]
	});
};
/**
* DraftChecklist, état de complétude d'une annonce en brouillon avant publication.
*
* Les règles ne sont plus portées ici : elles viennent de la source unique
* `src/lib/sitPublishRules.ts`, partagée avec le formulaire de création,
* la vue propriétaire et le bandeau d'accès.
*
* Le bouton "Publier" reste grisé tant qu'un élément manque.
*/
var DraftChecklist = ({ blockers, requirements, publishing, onPublish, editHref, publishLabel = "Publier l'annonce", readyMessage = "Tout est prêt. Publiez votre annonce pour qu'elle apparaisse dans la recherche." }) => {
	const missingIds = new Set(blockers.map((b) => b.id));
	const knownIds = new Set(requirements.map((r) => r.id));
	const items = requirements.map((r) => ({
		...r,
		ok: !missingIds.has(r.id),
		fix: blockers.find((b) => b.id === r.id)?.action
	}));
	for (const b of blockers) if (!knownIds.has(b.id)) items.push({
		id: b.id,
		label: b.label,
		ok: false,
		fix: b.action
	});
	/**
	* Seuls les blocages non informatifs verrouillent la publication. Un blocage
	* informatif signale une étape restante dans le formulaire de création : le
	* bouton doit rester actif, sans quoi le propriétaire n'a plus aucune sortie
	* depuis sa fiche.
	*/
	const allOk = getBlockingBlockers(blockers).length === 0;
	const doneCount = items.filter((i) => i.ok).length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mb-6 rounded-2xl border border-border bg-accent/40 p-5 md:p-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-start justify-between gap-3 mb-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "font-heading text-base font-semibold",
				children: [
					"Brouillon, ",
					doneCount,
					" / ",
					items.length,
					" prêts"
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: allOk ? readyMessage : "Complétez les éléments ci-dessous pour publier votre annonce."
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				onClick: onPublish,
				disabled: !allOk || publishing,
				className: "gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-4 w-4" }), publishing ? "Publication…" : publishLabel]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "space-y-1.5",
			children: items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: cn("flex items-center gap-2 text-sm", item.ok ? "text-muted-foreground line-through" : "text-foreground"),
				children: [
					item.ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4 text-primary shrink-0" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Circle, { className: "h-4 w-4 text-muted-foreground shrink-0" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: item.label }),
					!item.ok && (item.fix || editHref) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: item.fix || editHref,
						className: "text-primary underline underline-offset-2 shrink-0",
						children: "Compléter"
					})
				]
			}, item.id))
		})]
	});
};
/**
* Récapitulatif post-publication.
* S'ouvre automatiquement dès que l'annonce passe à `published` et indique
* de manière claire quels gardiens vont être atteints :
*  - Vos favoris (gardiens sauvegardés)
*  - Les gardiens du département (déduit du code postal du propriétaire)
*  - Le total potentiel (gardiens actifs en France)
*
* Deux CTA permettent de lancer immédiatement les invitations sans devoir
* scroller ou changer d'onglet :
*  - « Inviter mes favoris » → ouvre l'onglet favoris
*  - « Cibler le département » → pré-sélectionne le département dans la
*    recherche et ouvre l'onglet correspondant
*/
var getDeptCodeFromPostal = (postal) => {
	if (!postal || postal.length < 2) return null;
	const p2 = postal.slice(0, 2);
	if (postal.startsWith("20")) {
		const num = parseInt(postal.slice(0, 5), 10);
		if (!isNaN(num)) return num >= 20200 ? "2B" : "2A";
		return "2A";
	}
	if (postal.startsWith("97") || postal.startsWith("98")) return postal.slice(0, 3);
	return p2;
};
var PostPublishRecapDialog = ({ open, onOpenChange, ownerId, ownerPostalCode, onInviteFavorites, onTargetDepartment }) => {
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [favCount, setFavCount] = (0, import_react.useState)(0);
	const [deptCount, setDeptCount] = (0, import_react.useState)(0);
	const [totalCount, setTotalCount] = (0, import_react.useState)(0);
	const deptCode = getDeptCodeFromPostal(ownerPostalCode);
	const deptName = deptCode ? DEPT_NAMES[deptCode] : null;
	(0, import_react.useEffect)(() => {
		if (!open) return;
		let cancel = false;
		setLoading(true);
		(async () => {
			const favRes = await supabase.from("favorites").select("target_id", {
				count: "exact",
				head: false
			}).eq("user_id", ownerId).eq("target_type", "sitter");
			const totalRes = await supabase.from("public_profiles").select("id", {
				count: "exact",
				head: true
			}).eq("role", "sitter").neq("id", ownerId);
			let deptRes = { count: 0 };
			if (deptCode) deptRes = { count: (await supabase.from("public_profiles").select("id", {
				count: "exact",
				head: true
			}).eq("role", "sitter").neq("id", ownerId).like("postal_code", `${deptCode}%`)).count ?? 0 };
			if (cancel) return;
			setFavCount(favRes.data?.length ?? 0);
			setTotalCount(totalRes.count ?? 0);
			setDeptCount(deptRes.count ?? 0);
			setLoading(false);
		})();
		return () => {
			cancel = true;
		};
	}, [
		open,
		ownerId,
		deptCode
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-w-lg",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 mb-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-5 w-5 text-success" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							className: "text-[11px] bg-success/10 text-success border-success/30",
							variant: "outline",
							children: "Annonce publiée"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
						className: "text-xl",
						children: "Votre annonce est en ligne"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Voici les gardiens que vous pouvez contacter dès maintenant. Le bouche-à-oreille démarre toujours mieux quand vous proposez vous-même votre annonce." })
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2 py-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RecapRow, {
							icon: Heart,
							label: "Vos gardiens favoris",
							value: loading ? "…" : favCount.toString(),
							hint: favCount === 0 ? "Aucun favori, sauvegardez les profils qui vous plaisent en parcourant la recherche." : "Profils que vous avez sauvegardés."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RecapRow, {
							icon: MapPin,
							label: deptName ? `Dans votre département (${deptCode}, ${deptName})` : "Dans votre département",
							value: loading ? "…" : deptCount.toString(),
							hint: !deptCode ? "Renseignez votre code postal pour cibler les gardiens de votre département." : deptCount === 0 ? "Aucun gardien recensé pour l'instant. Élargissez la zone." : "Gardiens à proximité de votre logement."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RecapRow, {
							icon: Users,
							label: "Réseau total en France",
							value: loading ? "…" : totalCount.toString(),
							hint: "Tous les gardiens actifs accessibles via la recherche avancée."
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, {
					className: "flex-col sm:flex-row gap-2 sm:gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							onClick: () => onOpenChange(false),
							className: "sm:order-1 order-3",
							children: "Plus tard"
						}),
						deptCode && deptCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: "outline",
							onClick: () => {
								onTargetDepartment(deptCode);
								onOpenChange(false);
							},
							className: "gap-1.5 order-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-3.5 w-3.5" }),
								"Cibler le ",
								deptCode
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							onClick: () => {
								onInviteFavorites();
								onOpenChange(false);
							},
							className: "gap-1.5 order-1 sm:order-3",
							disabled: favCount === 0 && deptCount === 0,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-3.5 w-3.5" }),
								favCount > 0 ? "Inviter mes favoris" : "Lancer les invitations",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-3.5 w-3.5" })
							]
						})
					]
				})
			]
		})
	});
};
var RecapRow = ({ icon: Icon, label, value, hint }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "flex items-start gap-3 rounded-xl border border-border bg-card p-3",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-4 w-4 text-primary" })
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex-1 min-w-0",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm font-medium",
				children: label
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-base font-heading font-semibold text-primary tabular-nums",
				children: value
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted-foreground mt-0.5",
			children: hint
		})]
	})]
});
/**
* Dialogue d'envoi groupé : invite en un clic les N gardiens disponibles
* les plus proches du propriétaire.
*
* - Vivier : role=sitter, sitter_profiles.is_available=true, hors
*   propriétaire, hors gardiens déjà invités sur cette annonce. Aucun filtre
*   de confiance ni plafond de lecture : tout le vivier disponible est trié
*   (décision du 20/08/2026 : tri, jamais de filtre de pool).
* - Distance : coordonnées approchées de la vue publique, géocodage de la
*   ville en repli, tri croissant AVANT le plafond d'affichage (tracé).
* - Quota : respect de la limite 20 invitations / 24 h (cap = 20 - déjà envoyé).
* - Vouvoiement strict.
*/
var MAX_MESSAGE = 500;
var DEFAULT_TARGET = 20;
var BulkInviteNearestDialog = ({ open, onOpenChange, sitId, ownerId, sitTitle, sitCity, startDate, endDate, ownerCoords, alreadyInvitedIds, remainingQuota, targetCount = DEFAULT_TARGET }) => {
	const { toast } = useToast();
	const qc = useQueryClient();
	const cache = (0, import_react.useRef)(/* @__PURE__ */ new Map());
	const cap = Math.max(0, Math.min(targetCount, remainingQuota));
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [candidates, setCandidates] = (0, import_react.useState)([]);
	const [message, setMessage] = (0, import_react.useState)("");
	const [sending, setSending] = (0, import_react.useState)(false);
	const [progress, setProgress] = (0, import_react.useState)(0);
	const [done, setDone] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!open) return;
		const period = formatSitPeriod(startDate, endDate);
		const lieu = sitCity ? ` à ${sitCity}` : "";
		const dates = period ? ` du ${period}` : "";
		setMessage(`Bonjour,\n\nJe publie une garde${lieu}${dates}. Votre profil correspond à ce que je recherche et je serais ravi(e) que vous y candidatiez si cela vous intéresse.\n\nÀ très vite !`);
		setProgress(0);
		setDone(false);
	}, [
		open,
		sitCity,
		startDate,
		endDate
	]);
	(0, import_react.useEffect)(() => {
		if (!open) return;
		let cancel = false;
		setLoading(true);
		(async () => {
			const excluded = new Set(alreadyInvitedIds);
			const { data: availRows } = await supabase.from("sitter_profiles").select("user_id").eq("is_available", true);
			const availableIds = (availRows || []).map((r) => r.user_id).filter((id) => id && id !== ownerId && !excluded.has(id));
			if (availableIds.length === 0) {
				if (!cancel) {
					setCandidates([]);
					setLoading(false);
				}
				return;
			}
			const { data } = await supabase.from("public_profiles").select("id, first_name, avatar_url, city, latitude_approx, longitude_approx").in("id", availableIds).neq("id", ownerId);
			const rows = (data || []).filter((r) => !excluded.has(r.id));
			const uniqueCities = Array.from(new Set(rows.filter((r) => r.latitude_approx == null || r.longitude_approx == null).map((r) => (r.city || "").trim()).filter((c) => c.length > 0)));
			await Promise.all(uniqueCities.map(async (c) => {
				if (cache.current.has(c)) return;
				const g = await geocodeCity(c);
				cache.current.set(c, g ? {
					lat: g.lat,
					lng: g.lng
				} : null);
			}));
			const enriched = rows.map((r) => {
				let d = null;
				if (r.latitude_approx != null && r.longitude_approx != null) d = haversineDistance(ownerCoords.lat, ownerCoords.lng, r.latitude_approx, r.longitude_approx);
				else {
					const g = cache.current.get((r.city || "").trim());
					if (g) d = haversineDistance(ownerCoords.lat, ownerCoords.lng, g.lat, g.lng);
				}
				return {
					id: r.id,
					first_name: r.first_name,
					avatar_url: r.avatar_url,
					city: r.city,
					distance_km: d === null ? null : Math.round(d)
				};
			});
			enriched.sort((a, b) => {
				return (a.distance_km ?? Number.POSITIVE_INFINITY) - (b.distance_km ?? Number.POSITIVE_INFINITY);
			});
			const shown = enriched.slice(0, cap);
			const excludedByCap = enriched.length - shown.length;
			if (cap > 0 && excludedByCap > 0) console.info(`[bulk-invite] plafond d'affichage ${cap} : ${excludedByCap} gardiens disponibles plus éloignés non proposés.`);
			if (!cancel) {
				setCandidates(shown);
				setLoading(false);
			}
		})();
		return () => {
			cancel = true;
		};
	}, [open]);
	const handleSendAll = async () => {
		if (candidates.length === 0) return;
		setSending(true);
		setProgress(0);
		let ok = 0;
		let fail = 0;
		const trimmed = message.trim() || null;
		for (let i = 0; i < candidates.length; i++) {
			const c = candidates[i];
			const { error } = await supabase.from("sit_invitations").insert({
				sit_id: sitId,
				owner_id: ownerId,
				sitter_id: c.id,
				message: trimmed
			});
			if (error) {
				fail++;
				if (String(error.message || "").includes("row-level security") || String(error.message || "").includes("policy")) break;
			} else ok++;
			setProgress(i + 1);
		}
		setSending(false);
		setDone(true);
		qc.invalidateQueries({ queryKey: ["sit_invitations", sitId] });
		toast({
			title: ok > 0 ? `${ok} invitation${ok > 1 ? "s" : ""} envoyée${ok > 1 ? "s" : ""}` : "Aucune invitation envoyée",
			description: fail > 0 ? `${fail} échec${fail > 1 ? "s" : ""} (déjà invité ou quota atteint).` : "Les gardiens ont reçu une notification.",
			variant: ok > 0 ? "default" : "destructive"
		});
		if (ok > 0) setTimeout(() => onOpenChange(false), 800);
	};
	const subtitle = (0, import_react.useMemo)(() => {
		if (cap === 0) return "Quota atteint (20 invitations / 24 h).";
		if (loading) return "Recherche des gardiens à proximité…";
		if (candidates.length === 0) return "Aucun gardien disponible trouvé à proximité.";
		const max = candidates.reduce((m, c) => c.distance_km !== null && c.distance_km > m ? c.distance_km : m, 0);
		if (max === 0) return `${candidates.length} gardien${candidates.length > 1 ? "s" : ""} disponible${candidates.length > 1 ? "s" : ""}.`;
		return `${candidates.length} gardien${candidates.length > 1 ? "s" : ""} disponible${candidates.length > 1 ? "s" : ""} dans un rayon de ${max} km.`;
	}, [
		loading,
		candidates,
		cap
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-w-lg",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, {
					className: "flex items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crosshair, { className: "h-5 w-5 text-primary" }),
						"Inviter les ",
						cap || targetCount,
						" gardiens à proximité"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: subtitle })] }),
				loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "py-10 flex flex-col items-center gap-2 text-muted-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-6 w-6 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm",
						children: "Calcul des distances…"
					})]
				}) : candidates.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "py-6 text-center text-sm text-muted-foreground",
					children: cap === 0 ? "Vous avez déjà envoyé 20 invitations dans les dernières 24 h. Réessayez plus tard." : "Aucun gardien disponible n'a pu être localisé. Élargissez votre recherche manuellement."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "max-h-48 overflow-y-auto rounded-lg border border-border bg-muted/30 p-2 space-y-1.5",
							children: candidates.map((c) => {
								const firstName = publicFirstName(c.first_name) || "Gardien";
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 text-sm",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Avatar, {
											className: "h-7 w-7",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
												src: c.avatar_url || void 0,
												alt: firstName
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarFallback, {
												className: "text-[10px]",
												children: firstName.slice(0, 1).toUpperCase()
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-medium truncate flex-1",
											children: firstName
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs text-muted-foreground truncate",
											children: c.city
										}),
										c.distance_km !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-xs font-medium text-primary tabular-nums shrink-0",
											children: [c.distance_km, " km"]
										})
									]
								}, c.id);
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground mb-1.5",
								children: "Message commun envoyé à chaque gardien"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
								value: message,
								onChange: (e) => setMessage(e.target.value.slice(0, MAX_MESSAGE)),
								rows: 5,
								className: "resize-none text-sm",
								disabled: sending
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[11px] text-muted-foreground text-right mt-1",
								children: [
									message.length,
									"/",
									MAX_MESSAGE
								]
							})
						] }),
						sending && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs text-center text-muted-foreground",
							children: [
								"Envoi en cours… ",
								progress,
								"/",
								candidates.length
							]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					onClick: () => onOpenChange(false),
					disabled: sending,
					children: done ? "Fermer" : "Annuler"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: handleSendAll,
					disabled: sending || loading || candidates.length === 0 || message.trim().length < 10,
					children: sending ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 mr-1.5 animate-spin" }), " Envoi…"] }) : done ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4 mr-1.5" }), " Terminé"] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-4 w-4 mr-1.5" }),
						" Envoyer aux ",
						candidates.length,
						" gardiens"
					] })
				})] })
			]
		})
	});
};
/**
* Bloc « Inviter des gardiens » affiché sur la fiche annonce côté propriétaire
* (statut = published). Deux onglets :
*  - Mes favoris : gardiens favoris du propriétaire, bouton « Inviter ».
*  - Trouver des gardiens : recherche par nom / ville parmi les profils 'sitter'.
*
* Les états par sitter (non invité / invité / a candidaté) sont calculés à
* partir de la table `sit_invitations` (hook useSitInvitations).
*/
var NEARBY_RADIUS_KM = 20;
var ANIMAL_OPTIONS = [
	{
		label: "Chiens",
		value: "dog"
	},
	{
		label: "Chats",
		value: "cat"
	},
	{
		label: "Chevaux",
		value: "horse"
	},
	{
		label: "Ferme",
		value: "farm_animal"
	},
	{
		label: "NAC",
		value: "nac"
	}
];
var EXPERIENCE_OPTIONS = [
	{
		label: "Toutes",
		value: 0
	},
	{
		label: "1 garde+",
		value: 1
	},
	{
		label: "3 gardes+",
		value: 3
	},
	{
		label: "5 gardes+",
		value: 5
	}
];
var RADIUS_OPTIONS = [
	5,
	10,
	15,
	30,
	50,
	100
];
var InviteSittersBlock = ({ sitId, ownerId, sitTitle, sitCity, ownerPostalCode = null, ownerCountry = null, startDate, endDate, highlight = false }) => {
	const isInternational = !!ownerCountry && ownerCountry !== "FR" && ownerCountry.toLowerCase() !== "france";
	const { data: favorites = [] } = useFavorites("sitter");
	const { data: invitations = [] } = useSitInvitations(sitId);
	const invitedById = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		invitations.forEach((i) => map.set(i.sitter_id, i.status));
		return map;
	}, [invitations]);
	const favoriteIds = (0, import_react.useMemo)(() => favorites.map((f) => f.target_id), [favorites]);
	const [favSitters, setFavSitters] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		let cancel = false;
		if (favoriteIds.length === 0) {
			setFavSitters([]);
			return;
		}
		(async () => {
			const { data } = await supabase.from("public_profiles").select("id, first_name, avatar_url, city, bio").in("id", favoriteIds).eq("role", "sitter");
			if (!cancel) setFavSitters(data || []);
		})();
		return () => {
			cancel = true;
		};
	}, [favoriteIds]);
	const [query, setQuery] = (0, import_react.useState)("");
	const [searchMode, setSearchMode] = (0, import_react.useState)("dept");
	const [deptCode, setDeptCode] = (0, import_react.useState)("");
	const [radiusKm, setRadiusKm] = (0, import_react.useState)(15);
	const [animals, setAnimals] = (0, import_react.useState)([]);
	const [minExperience, setMinExperience] = (0, import_react.useState)(0);
	const [verifiedOnly, setVerifiedOnly] = (0, import_react.useState)(false);
	const [withPhotoOnly, setWithPhotoOnly] = (0, import_react.useState)(false);
	const [searchResults, setSearchResults] = (0, import_react.useState)([]);
	const [searching, setSearching] = (0, import_react.useState)(false);
	const [ownerCoords, setOwnerCoords] = (0, import_react.useState)(null);
	const [ownerCoordsLoading, setOwnerCoordsLoading] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!sitCity || ownerCoords) return;
		setOwnerCoordsLoading(true);
		geocodeCity(sitCity).then((r) => {
			if (r) setOwnerCoords({
				lat: r.lat,
				lng: r.lng
			});
			setOwnerCoordsLoading(false);
		});
	}, [sitCity, ownerCoords]);
	const cityGeoCache = (0, import_react.useRef)(/* @__PURE__ */ new Map());
	const activeAdvancedFilters = animals.length + (minExperience > 0 ? 1 : 0) + (verifiedOnly ? 1 : 0) + (withPhotoOnly ? 1 : 0);
	(0, import_react.useEffect)(() => {
		const q = query.trim();
		const radiusActive = searchMode === "radius" && !!ownerCoords;
		if (q.length < 2 && !deptCode && !radiusActive && activeAdvancedFilters === 0) {
			setSearchResults([]);
			return;
		}
		setSearching(true);
		const t = setTimeout(async () => {
			let req = supabase.from("public_profiles").select("id, first_name, avatar_url, city, bio, postal_code, identity_verified, completed_sits_count").eq("role", "sitter").neq("id", ownerId);
			if (q.length >= 2) req = req.or(`first_name.ilike.%${q}%,city.ilike.%${q}%`);
			if (searchMode === "dept" && deptCode) req = req.like("postal_code", `${deptCode}%`);
			if (verifiedOnly) req = req.eq("identity_verified", true);
			if (withPhotoOnly) req = req.not("avatar_url", "is", null);
			if (minExperience > 0) req = req.gte("completed_sits_count", minExperience);
			let allowedAnimalIds = null;
			if (animals.length > 0) {
				const { data: animalRows } = await supabase.from("public_sitter_profiles").select("user_id").overlaps("animal_types", animals);
				allowedAnimalIds = new Set((animalRows || []).map((r) => r.user_id));
			}
			const limit = radiusActive ? 200 : 30;
			const { data } = await req.limit(allowedAnimalIds ? 500 : limit);
			let rows = data || [];
			if (allowedAnimalIds) rows = rows.filter((r) => allowedAnimalIds.has(r.id)).slice(0, limit);
			if (radiusActive && ownerCoords) {
				const uniqueCities = Array.from(new Set(rows.map((r) => (r.city || "").trim()).filter((c) => c.length > 0)));
				await Promise.all(uniqueCities.map(async (c) => {
					if (cityGeoCache.current.has(c)) return;
					const g = await geocodeCity(c);
					cityGeoCache.current.set(c, g ? {
						lat: g.lat,
						lng: g.lng
					} : null);
				}));
				rows = rows.map((r) => {
					const g = r.city ? cityGeoCache.current.get(r.city.trim()) : null;
					if (!g) return {
						...r,
						distance_km: null
					};
					const d = haversineDistance(ownerCoords.lat, ownerCoords.lng, g.lat, g.lng);
					return {
						...r,
						distance_km: Math.round(d)
					};
				}).filter((r) => r.distance_km !== null && r.distance_km <= radiusKm).sort((a, b) => (a.distance_km ?? Number.POSITIVE_INFINITY) - (b.distance_km ?? Number.POSITIVE_INFINITY)).slice(0, 30);
			}
			setSearchResults(rows);
			setSearching(false);
		}, 300);
		return () => clearTimeout(t);
	}, [
		query,
		searchMode,
		deptCode,
		radiusKm,
		ownerCoords,
		animals,
		minExperience,
		verifiedOnly,
		withPhotoOnly,
		ownerId,
		activeAdvancedFilters
	]);
	const resetAdvanced = () => {
		setAnimals([]);
		setMinExperience(0);
		setVerifiedOnly(false);
		setWithPhotoOnly(false);
	};
	const toggleAnimal = (v) => setAnimals((prev) => prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v]);
	const [inviteTarget, setInviteTarget] = (0, import_react.useState)(null);
	const sentCount = invitations.filter((i) => i.status === "sent" || i.status === "viewed").length;
	const appliedCount = invitations.filter((i) => i.status === "applied").length;
	const navigate = useNavigate$1();
	const openSitterConversation = async (sitterId) => {
		const { startConversationAndNavigate } = await import("./conversation-CF0uIE-S.mjs").then((n) => n.n).then((n) => n.n);
		await startConversationAndNavigate({
			otherUserId: sitterId,
			context: "sit_application",
			sitId
		}, navigate);
	};
	const renderCard = (s) => {
		const status = invitedById.get(s.id);
		const firstName = publicFirstName(s.first_name) || "Gardien";
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-3 p-3 rounded-xl border border-border bg-card hover:border-primary/40 transition",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Avatar, {
					className: "h-10 w-10 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
						src: s.avatar_url || void 0,
						alt: firstName
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarFallback, { children: firstName.slice(0, 1).toUpperCase() })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0 flex-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: `/gardiens/${s.id}`,
						className: "font-medium text-sm hover:underline truncate block",
						children: firstName
					}), s.city && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted-foreground truncate",
						children: [s.city, typeof s.distance_km === "number" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "ml-1 text-primary font-medium",
							children: [
								"· ",
								s.distance_km,
								" km"
							]
						})]
					})]
				}),
				status === "applied" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-xs flex items-center gap-1 text-success font-medium",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3.5 w-3.5" }), " A candidaté"]
				}) : status === "declined" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "shrink-0 flex flex-col items-end gap-0.5 text-right",
					"data-testid": "invite-status-declined",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs font-medium text-secondary",
						children: "Indisponible à ces dates"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "min-h-11 text-xs font-semibold text-primary underline-offset-4 hover:underline",
						onClick: () => void openSitterConversation(s.id),
						children: "Lire son mot"
					})]
				}) : status ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-xs flex items-center gap-1 text-muted-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MailCheck, { className: "h-3.5 w-3.5" }), " Invité"]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					size: "sm",
					variant: "outline",
					onClick: () => setInviteTarget(s),
					className: "shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-3.5 w-3.5 mr-1" }), " Inviter"]
				})
			]
		}, s.id);
	};
	const deptOptions = (0, import_react.useMemo)(() => Object.entries(DEPT_NAMES).sort(([a], [b]) => a.localeCompare(b)), []);
	const hasSearchCriteria = query.trim().length >= 2 || searchMode === "dept" && !!deptCode || searchMode === "radius" && !!ownerCoords || activeAdvancedFilters > 0;
	const [activeTab, setActiveTab] = (0, import_react.useState)(highlight ? "search" : "favorites");
	const [recapOpen, setRecapOpen] = (0, import_react.useState)(false);
	const [recapShown, setRecapShown] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (highlight && !recapShown) {
			setRecapOpen(true);
			setRecapShown(true);
		}
	}, [highlight, recapShown]);
	const [bulkOpen, setBulkOpen] = (0, import_react.useState)(false);
	const [showPicker, setShowPicker] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (sentCount > 0) setShowPicker(true);
	}, [sentCount]);
	const [nearbyCount, setNearbyCount] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!ownerCoords || isInternational) return;
		let cancelled = false;
		supabase.rpc("count_eligible_sitters", {
			p_lat: ownerCoords.lat,
			p_lng: ownerCoords.lng,
			p_radius_km: NEARBY_RADIUS_KM
		}).then(({ data }) => {
			if (!cancelled && typeof data === "number") setNearbyCount(data);
		});
		return () => {
			cancelled = true;
		};
	}, [ownerCoords, isInternational]);
	const remainingQuota = Math.max(0, 20 - sentCount);
	const alreadyInvitedIds = (0, import_react.useMemo)(() => Array.from(invitedById.keys()), [invitedById]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		id: "invite-sitters-block",
		className: `mt-8 mb-8 rounded-2xl border-2 bg-primary/[0.03] p-5 md:p-6 transition-all ${highlight ? "border-primary/60 shadow-[0_0_0_4px_hsl(var(--primary)/0.12)] animate-pulse-once" : "border-primary/20"}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-4",
				children: [
					sentCount === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#8A5D3B]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							className: "inline-block h-px w-[18px] bg-current"
						}), "Première chose à faire"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-heading text-xl md:text-2xl font-semibold leading-snug",
						children: "Proposez votre annonce aux gardiens à proximité"
					}),
					nearbyCount !== null && nearbyCount > 0 && !isInternational ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 text-[15px] leading-relaxed text-foreground/80",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
								className: "text-foreground",
								children: [
									nearbyCount,
									" gardien",
									nearbyCount > 1 ? "s" : ""
								]
							}),
							" ",
							nearbyCount > 1 ? "sont inscrits" : "est inscrit",
							" à moins de ",
							NEARBY_RADIUS_KM,
							" km de ",
							sitCity || "chez vous",
							". Ils reçoivent votre annonce avec votre message."
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-[15px] leading-relaxed text-foreground/80",
						children: "Envoyez votre annonce directement à des gardiens : vos favoris, par prénom ou ville, par département, ou par la recherche avancée."
					}),
					(sentCount > 0 || appliedCount > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-primary/80 mt-2 font-medium",
						children: [
							sentCount,
							" invitation",
							sentCount > 1 ? "s" : "",
							" envoyée",
							sentCount > 1 ? "s" : "",
							appliedCount > 0 && ` · ${appliedCount} candidature${appliedCount > 1 ? "s" : ""} reçue${appliedCount > 1 ? "s" : ""}`,
							sentCount >= 20 && ", limite de 20 par 24 h atteinte"
						]
					}),
					ownerCoords && remainingQuota > 0 && !isInternational && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: () => setBulkOpen(true),
						className: "mt-4 h-[52px] w-full gap-2 rounded-full text-base font-semibold sm:w-auto sm:px-8",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crosshair, {
								className: "h-4 w-4",
								"aria-hidden": "true"
							}),
							"Inviter les ",
							Math.min(20, remainingQuota, nearbyCount && nearbyCount > 0 ? nearbyCount : 20),
							" plus proches"
						]
					}),
					!showPicker && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setShowPicker(true),
						"aria-expanded": false,
						"aria-controls": "invite-picker",
						className: "mt-3 block min-h-[44px] text-sm font-semibold text-primary underline underline-offset-4 hover:text-primary/80",
						children: "Choisir moi-même parmi les profils"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				id: "invite-picker",
				hidden: !showPicker,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
					value: activeTab,
					onValueChange: (v) => setActiveTab(v),
					className: "w-full",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, {
							className: "bg-background/80",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
								value: "favorites",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: "h-4 w-4 mr-1.5" }),
									" Mes favoris (",
									favSitters.length,
									")"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
								value: "search",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-4 w-4 mr-1.5" }), " Rechercher"]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
							value: "favorites",
							className: "mt-4",
							children: favSitters.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-dashed border-border bg-card p-6 text-center",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: "h-8 w-8 text-muted-foreground/40 mx-auto mb-2" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-muted-foreground",
										children: "Vos gardiens favoris se rangent ici."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground mt-1 mb-3",
										children: "En parcourant les profils, cliquez sur le cœur pour sauvegarder les gardiens qui vous plaisent. Vous pourrez ensuite les inviter ici en un clic."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/recherche",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											variant: "outline",
											size: "sm",
											children: ["Parcourir les gardiens ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-3.5 w-3.5 ml-1" })]
										})
									})
								]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid sm:grid-cols-2 gap-2",
								children: favSitters.map(renderCard)
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
							value: "search",
							className: "mt-4 space-y-3",
							children: [
								isInternational && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-lg border border-primary/30 bg-primary/5 p-3 text-xs text-foreground",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-medium mb-1",
										children: "Annonce internationale"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-muted-foreground",
										children: "Votre annonce est hors France : la recherche par département et le rayon géographique sont désactivés (notre base de gardiens est principalement française). Vous pouvez toujours rechercher par prénom/ville et inviter directement, ou inviter depuis vos favoris."
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "inline-flex rounded-lg border border-border bg-background/80 p-0.5 text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setSearchMode("dept"),
										className: `px-3 py-1.5 rounded-md transition flex items-center gap-1.5 ${searchMode === "dept" ? "bg-primary text-primary-foreground font-medium" : "text-muted-foreground hover:text-foreground"}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-3.5 w-3.5" }), " Département"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setSearchMode("radius"),
										disabled: !sitCity,
										title: !sitCity ? "Renseignez votre ville pour activer la recherche par rayon" : void 0,
										className: `px-3 py-1.5 rounded-md transition flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed ${searchMode === "radius" ? "bg-primary text-primary-foreground font-medium" : "text-muted-foreground hover:text-foreground"}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crosshair, { className: "h-3.5 w-3.5" }), " Rayon depuis ma ville"]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid sm:grid-cols-[1fr_220px] gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "relative",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											placeholder: "Prénom ou ville du gardien…",
											value: query,
											onChange: (e) => setQuery(e.target.value),
											className: "pl-9 bg-background/80"
										})]
									}), searchMode === "dept" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
										value: deptCode || "all",
										onValueChange: (v) => setDeptCode(v === "all" ? "" : v),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectTrigger, {
											className: "bg-background/80",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-4 w-4 mr-1.5 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Tous les départements" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, {
											className: "max-h-72",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
												value: "all",
												children: "Tous les départements"
											}), deptOptions.map(([code, name]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectItem, {
												value: code,
												children: [
													code,
													", ",
													name
												]
											}, code))]
										})]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
										value: String(radiusKm),
										onValueChange: (v) => setRadiusKm(parseInt(v, 10)),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectTrigger, {
											className: "bg-background/80",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crosshair, { className: "h-4 w-4 mr-1.5 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: RADIUS_OPTIONS.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectItem, {
											value: String(r),
											children: [r, " km"]
										}, r)) })]
									})]
								}),
								searchMode === "radius" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-lg border border-border bg-background/60 p-3 space-y-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between gap-2 text-xs",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "flex items-center gap-1.5 text-muted-foreground",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crosshair, { className: "h-3.5 w-3.5" }), sitCity ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
													"Autour de ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "font-medium text-foreground",
														children: sitCity
													}),
													ownerPostalCode && ` (${ownerPostalCode})`
												] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-destructive",
													children: "Ville du propriétaire manquante"
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-medium text-primary tabular-nums",
												children: [radiusKm, " km"]
											})]
										}),
										sitCity && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
											value: [radiusKm],
											onValueChange: (v) => setRadiusKm(v[0]),
											min: 5,
											max: 100,
											step: 5,
											className: "py-1"
										}),
										ownerCoordsLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-muted-foreground flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-3 w-3 animate-spin" }), " Localisation de votre ville…"]
										}),
										!ownerCoordsLoading && !ownerCoords && sitCity && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-destructive",
											children: [
												"Impossible de localiser « ",
												sitCity,
												" ». Réessayez ou utilisez le mode département."
											]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-3 flex-wrap",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Popover, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PopoverTrigger, {
										asChild: true,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											variant: "outline",
											size: "sm",
											className: "gap-1.5",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, { className: "h-3.5 w-3.5" }),
												"Filtres avancés",
												activeAdvancedFilters > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
													className: "ml-1 h-5 min-w-5 px-1.5 text-[10px] bg-primary text-primary-foreground",
													children: activeAdvancedFilters
												})
											]
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PopoverContent, {
										className: "w-80 p-4 space-y-4",
										align: "start",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
												className: "text-xs font-medium flex items-center gap-1.5 mb-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PawPrint, { className: "h-3.5 w-3.5" }), " Animaux acceptés"]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex flex-wrap gap-1.5",
												children: ANIMAL_OPTIONS.map((a) => {
													const active = animals.includes(a.value);
													return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: () => toggleAnimal(a.value),
														className: active ? "bg-primary text-primary-foreground rounded-full px-2.5 py-1 text-xs" : "border border-border rounded-full px-2.5 py-1 text-xs text-muted-foreground hover:border-primary",
														children: a.label
													}, a.value);
												})
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
												className: "text-xs font-medium flex items-center gap-1.5 mb-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GraduationCap, { className: "h-3.5 w-3.5" }), " Expérience minimum"]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex flex-wrap gap-1.5",
												children: EXPERIENCE_OPTIONS.map((e) => {
													const active = minExperience === e.value;
													return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: () => setMinExperience(e.value),
														className: active ? "bg-primary text-primary-foreground rounded-full px-2.5 py-1 text-xs" : "border border-border rounded-full px-2.5 py-1 text-xs text-muted-foreground hover:border-primary",
														children: e.label
													}, e.value);
												})
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between gap-3",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
													htmlFor: "invite-verified",
													className: "text-xs font-medium flex items-center gap-1.5 cursor-pointer",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-3.5 w-3.5" }), " Identité vérifiée seulement"]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
													id: "invite-verified",
													checked: verifiedOnly,
													onCheckedChange: setVerifiedOnly
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between gap-3",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
													htmlFor: "invite-photo",
													className: "text-xs font-medium flex items-center gap-1.5 cursor-pointer",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Image, { className: "h-3.5 w-3.5" }), " Avec photo de profil"]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
													id: "invite-photo",
													checked: withPhotoOnly,
													onCheckedChange: setWithPhotoOnly
												})]
											}),
											activeAdvancedFilters > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												variant: "ghost",
												size: "sm",
												className: "w-full text-xs text-muted-foreground",
												onClick: resetAdvanced,
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-3.5 w-3.5 mr-1" }), " Réinitialiser les filtres"]
											})
										]
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/recherche",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											variant: "ghost",
											size: "sm",
											className: "gap-1.5 text-xs text-muted-foreground hover:text-primary",
											children: ["Voir aussi sur la carte ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-3.5 w-3.5" })]
										})
									})]
								}),
								activeAdvancedFilters > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-1.5",
									children: [
										animals.map((a) => {
											const opt = ANIMAL_OPTIONS.find((o) => o.value === a);
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
												variant: "secondary",
												className: "gap-1 pr-1",
												children: [opt?.label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => toggleAnimal(a),
													className: "hover:text-destructive",
													"aria-label": `Retirer ${opt?.label}`,
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-3 w-3" })
												})]
											}, a);
										}),
										minExperience > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
											variant: "secondary",
											className: "gap-1 pr-1",
											children: [EXPERIENCE_OPTIONS.find((e) => e.value === minExperience)?.label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setMinExperience(0),
												className: "hover:text-destructive",
												"aria-label": "Retirer expérience",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-3 w-3" })
											})]
										}),
										verifiedOnly && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
											variant: "secondary",
											className: "gap-1 pr-1",
											children: ["Vérifié", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setVerifiedOnly(false),
												className: "hover:text-destructive",
												"aria-label": "Retirer vérifié",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-3 w-3" })
											})]
										}),
										withPhotoOnly && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
											variant: "secondary",
											className: "gap-1 pr-1",
											children: ["Avec photo", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setWithPhotoOnly(false),
												className: "hover:text-destructive",
												"aria-label": "Retirer photo",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-3 w-3" })
											})]
										})
									]
								}),
								!hasSearchCriteria ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-dashed border-border bg-card p-6 text-center",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-8 w-8 text-muted-foreground/40 mx-auto mb-2" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm text-muted-foreground",
											children: "Tapez au moins 2 caractères, sélectionnez un département ou activez le rayon depuis votre ville."
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground mt-1",
											children: "Astuce : choisir le département de votre logement permet d'inviter les gardiens à proximité."
										})
									]
								}) : searching ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground py-4",
									children: "Recherche en cours…"
								}) : searchResults.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-dashed border-border bg-card p-6 text-center",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-8 w-8 text-muted-foreground/40 mx-auto mb-2" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm text-muted-foreground",
											children: "Aucun gardien trouvé avec ces critères."
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground mt-1",
											children: "Essayez un autre département, élargissez la recherche, ou utilisez la recherche avancée."
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: "/recherche",
											className: "inline-block mt-3",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												variant: "outline",
												size: "sm",
												children: ["Recherche avancée ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-3.5 w-3.5 ml-1" })]
											})
										})
									]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid sm:grid-cols-2 gap-2",
									children: searchResults.map(renderCard)
								})
							]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InviteSitterDialog, {
				open: !!inviteTarget,
				onOpenChange: (o) => !o && setInviteTarget(null),
				sitter: inviteTarget,
				sitId,
				ownerId,
				sitTitle,
				sitCity,
				startDate,
				endDate
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PostPublishRecapDialog, {
				open: recapOpen,
				onOpenChange: setRecapOpen,
				ownerId,
				ownerPostalCode,
				onInviteFavorites: () => {
					setActiveTab("favorites");
					requestAnimationFrame(() => {
						document.getElementById("invite-sitters-block")?.scrollIntoView({
							behavior: "smooth",
							block: "start"
						});
					});
				},
				onTargetDepartment: (code) => {
					setActiveTab("search");
					setDeptCode(code);
					requestAnimationFrame(() => {
						document.getElementById("invite-sitters-block")?.scrollIntoView({
							behavior: "smooth",
							block: "start"
						});
					});
				}
			}),
			ownerCoords && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BulkInviteNearestDialog, {
				open: bulkOpen,
				onOpenChange: setBulkOpen,
				sitId,
				ownerId,
				sitTitle,
				sitCity,
				startDate,
				endDate,
				ownerCoords,
				alreadyInvitedIds,
				remainingQuota
			})
		]
	});
};
/**
* Propositions privées envoyées pour une garde, vues par son
* propriétaire (état, délai restant, lien vers chaque proposition).
* Ne rend rien tant qu'aucune proposition n'a été envoyée.
*/
/** Libellé de l'état d'une proposition, du point de vue du propriétaire. */
function sentProposalStateLabel(row, now = /* @__PURE__ */ new Date()) {
	if (row.status === "applied") return "A dit oui : confirmez la garde dans les candidatures";
	if (row.status === "declined") return "A décliné";
	if (row.status === "closed") return "Proposition close";
	const left = row.expires_at ? proposalTimeLeft(row.expires_at, now) : null;
	if (!left) return "Expirée sans réponse";
	return `${row.status === "viewed" ? "Vue" : "Envoyée"}, ${left.charAt(0).toLowerCase()}${left.slice(1)}`;
}
var SentProposalsBlock = ({ sitId, isDraft }) => {
	const [rows, setRows] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		(async () => {
			const { data } = await supabase.from("sit_invitations").select("id, sitter_id, status, expires_at").eq("sit_id", sitId).eq("kind", "private").order("created_at", { ascending: true });
			const list = data ?? [];
			if (list.length > 0) {
				const { data: people } = await supabase.from("public_profiles").select("id, first_name").in("id", list.map((r) => r.sitter_id));
				const names = new Map((people ?? []).map((p) => [p.id, p.first_name]));
				list.forEach((r) => r.first_name = names.get(r.sitter_id) ?? null);
			}
			if (!cancelled) setRows(list);
		})();
		return () => {
			cancelled = true;
		};
	}, [sitId]);
	if (rows.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-labelledby": "propositions-envoyees",
		className: "mt-6 rounded-2xl border border-border bg-card p-5",
		"data-sent-proposals": true,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "propositions-envoyees",
				className: "text-lg font-semibold text-foreground",
				children: "Propositions envoyées"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted-foreground",
				children: isDraft ? "Cette garde n'est visible que par les gardiens à qui vous l'avez proposée." : "Ces gardiens ont reçu votre garde en proposition personnelle."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 divide-y divide-border",
				children: rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex flex-wrap items-center justify-between gap-2 py-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[15px] font-medium text-foreground",
							children: r.first_name || "Gardien"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-sm text-muted-foreground",
							children: sentProposalStateLabel(r)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: `/propositions/${r.id}`,
							className: "text-sm font-semibold text-primary",
							children: "Voir la proposition"
						})
					]
				}, r.id))
			})
		]
	});
};
/**
* Lot PUB1 (01/11/2026, maquette « Annonce en ligne » v4) : ce qui va se passer
* après la publication, affiché tant que l'annonce publiée n'a reçu aucune
* candidature. Trois étapes vraies : alerte des gardiens qui suivent le secteur
* (tâche planifiée toutes les 15 minutes), échange par la messagerie, rencontre
* facultative puis choix.
*/
var STEPS = [
	"Les gardiens qui suivent votre secteur reçoivent votre annonce dans le quart d'heure.",
	"Vous lisez les profils et vous échangez par la messagerie.",
	"Vous vous rencontrez si vous le souhaitez, puis vous choisissez votre gardien."
];
var PublishedNextSteps = () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
	"aria-labelledby": "published-next-steps",
	className: "mt-8 mb-8",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		id: "published-next-steps",
		className: "flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#8A5D3B]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			"aria-hidden": "true",
			className: "inline-block h-px w-[18px] bg-current"
		}), "Ce qui va se passer"]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
		className: "mt-2",
		children: STEPS.map((text, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
			className: "flex gap-[14px] border-b border-border py-[14px] last:border-b-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary",
				children: i + 1
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-0.5 text-[15px] leading-relaxed text-foreground",
				children: text
			})]
		}, text))
	})]
});
var BOOSTS = {
	home: {
		key: "home",
		title: "Montrez votre maison",
		text: "Les gardiens se projettent quand ils voient où ils vivront : l'extérieur, la pièce de vie, la chambre.",
		href: "/owner-profile?section=housing"
	},
	pet: {
		key: "pet",
		title: "Présentez vos animaux",
		text: "Leur nom, leur caractère, leurs habitudes : les gardiens les lisent avant de postuler.",
		href: "/owner-profile?section=animals"
	},
	avatar: {
		key: "avatar",
		title: "Ajoutez une photo de vous",
		text: "Un visage rassure avant le premier message.",
		href: "/owner-profile?section=identity"
	},
	bio: {
		key: "bio",
		title: "Écrivez quelques lignes sur vous",
		text: "Qui vous êtes, ce que vous aimez chez vous, ce qui compte pour vous.",
		href: "/owner-profile?section=identity"
	}
};
function publishedProfileBoosts(i) {
	const out = [];
	if (i.homePhotoGap && i.homePhotoGap !== "none") out.push(BOOSTS.home);
	if (i.petsCount === 0) out.push(BOOSTS.pet);
	if (!i.avatarUrl) out.push(BOOSTS.avatar);
	if ((i.bio?.trim().length ?? 0) < 50) out.push(BOOSTS.bio);
	return out;
}
/**
* Lot ONB1 (point 5) : après « Ce qui va se passer », trois compléments
* rapides du profil, seulement ceux qui manquent. Facultatifs, aucune
* lecture de plus (données déjà chargées par la fiche). Lot PHOTO1 : les
* photos du logement viennent en tête quand elles manquent.
*/
var PublishedProfileBoosts = ({ avatarUrl, bio, petsCount, sitId, homePhotoGap }) => {
	const items = publishedProfileBoosts({
		avatarUrl,
		bio,
		petsCount,
		homePhotoGap
	});
	if (items.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-labelledby": "published-profile-boosts",
		className: "mb-8",
		"data-testid": "published-profile-boosts",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				id: "published-profile-boosts",
				className: "flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#8A5D3B]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					className: "inline-block h-px w-[18px] bg-current"
				}), "Pour que les gardiens vous connaissent"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-[15px] leading-relaxed text-foreground",
				children: items.length > 1 ? "Ces ajouts prennent une minute chacun, quand vous voulez." : "Cet ajout prend une minute, quand vous voulez."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 space-y-2",
				children: items.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: b.href,
					onClick: () => void trackEvent("published_profile_boost_clicked", {
						source: "/sits/:id",
						metadata: {
							item: b.key,
							sit_id: sitId
						}
					}),
					className: "flex items-center gap-3 rounded-card border border-border bg-card p-3 hover:bg-muted/40",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "min-w-0 flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-[15px] font-semibold text-foreground",
							children: b.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-sm text-muted-foreground",
							children: b.text
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
						className: "h-4 w-4 shrink-0 text-muted-foreground",
						"aria-hidden": "true"
					})]
				}) }, b.key))
			})
		]
	});
};
/**
* Bloc affiché dans l'onglet "Candidatures" du propriétaire, annonce publiée.
*
* Lot Y1 (décision du fondateur du 13/10/2026) : une annonce au plafond reste
* publiée, ouverte et visible ; seules les nouvelles candidatures sont
* refusées côté serveur. Deux cas :
* - mode "full" : plafond atteint, le propriétaire relève le nombre de
*   candidatures souhaitées (seule écriture : max_applications) ;
* - mode "closed" : le propriétaire a fermé lui-même les candidatures
*   (accepting_applications à false), il les rouvre et peut relever le plafond.
*
* Extrait de OwnerSitView pour clarifier le composant principal.
*/
var ReopenApplicationsCard = ({ sit, setSit, internalAppCount, mode }) => {
	const { toast } = useToast();
	const [extraCount, setExtraCount] = (0, import_react.useState)(3);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const base = Math.max(sit.max_applications || 0, internalAppCount);
	const newMax = Math.min(50, base + extraCount);
	const title = mode === "full" ? "Candidatures complètes" : "Candidatures closes";
	const description = mode === "full" ? `Votre annonce a reçu les ${sit.max_applications} candidature${(sit.max_applications || 0) > 1 ? "s" : ""} prévue${(sit.max_applications || 0) > 1 ? "s" : ""}. Elle reste visible, et vous pouvez en accueillir davantage.` : "Vous avez fermé les candidatures. Vous pouvez les rouvrir à tout moment.";
	const submit = async () => {
		setSaving(true);
		const patch = mode === "full" ? { max_applications: newMax } : { accepting_applications: true };
		const { error } = await supabase.from("sits").update(patch).eq("id", sit.id);
		setSaving(false);
		if (error) {
			toast({
				variant: "destructive",
				title: "La modification n'a pas pu être enregistrée, réessayez."
			});
			return;
		}
		setSit({
			...sit,
			...patch
		});
		toast(mode === "full" ? {
			title: "Nombre de candidatures relevé",
			description: `Votre annonce peut recevoir jusqu'à ${newMax} candidatures.`
		} : {
			title: "Candidatures rouvertes",
			description: "Votre annonce accueille de nouveau des candidatures."
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl border border-primary/20 bg-primary/5 p-4 space-y-3",
		"data-testid": `owner-applications-${mode}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm font-semibold text-foreground",
			children: title
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted-foreground mt-0.5",
			children: description
		})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-2 flex-wrap",
			children: [mode === "full" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						size: "icon",
						className: "h-8 w-8",
						onClick: () => setExtraCount((c) => Math.max(1, c - 1)),
						disabled: extraCount <= 1,
						"aria-label": "Diminuer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, { className: "h-3.5 w-3.5" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "w-8 text-center text-sm font-medium",
						"aria-live": "polite",
						children: extraCount
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						size: "icon",
						className: "h-8 w-8",
						onClick: () => setExtraCount((c) => Math.min(20, c + 1)),
						disabled: extraCount >= 20,
						"aria-label": "Augmenter",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-3.5 w-3.5" })
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				size: "sm",
				disabled: saving,
				onClick: submit,
				children: mode === "full" ? `Accueillir ${extraCount} candidature${extraCount > 1 ? "s" : ""} de plus` : "Rouvrir les candidatures"
			})]
		})]
	});
};
/**
* Éditeur des champs spécifiques à la garde (logement_override / animaux_override),
* affiché en tête de l'onglet Logement côté propriétaire.
*
* La logique de debounce et de flush est gérée par le parent (OwnerSitView)
* via la prop `saveOverride`, voir le hook flushOverrides associé.
*/
var SitOverridesEditor = ({ logementOverride, setLogementOverride, animauxOverride, setAnimauxOverride, saveOverride }) => {
	const logementId = (0, import_react.useId)();
	const animauxId = (0, import_react.useId)();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "bg-card rounded-xl border border-border p-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-sm font-medium text-foreground mb-1",
				children: "Spécifique à cette garde (optionnel)"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground mb-3",
				children: "Ces informations s'appliquent uniquement à cette garde et complètent votre profil."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					htmlFor: logementId,
					className: "text-sm font-medium text-foreground block mb-1",
					children: "Précisions sur le logement"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					id: logementId,
					rows: 3,
					className: "flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
					placeholder: "Ex : La chambre d'amis sera fermée, accès jardin uniquement le matin...",
					value: logementOverride,
					onChange: (e) => {
						setLogementOverride(e.target.value);
						saveOverride("logement_override", e.target.value);
					}
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					htmlFor: animauxId,
					className: "text-sm font-medium text-foreground block mb-1",
					children: "Précisions sur les animaux"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					id: animauxId,
					rows: 3,
					className: "flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
					placeholder: "Ex : Rex aura besoin d'une promenade supplémentaire le soir pendant cette période...",
					value: animauxOverride,
					onChange: (e) => {
						setAnimauxOverride(e.target.value);
						saveOverride("animaux_override", e.target.value);
					}
				})] })]
			})
		]
	});
};
/**
* Orchestrateur "fiche annonce immersive".
*
* Responsabilités :
*  - Composer Hero, Quick facts, 4 onglets (Garde / Animaux / Logement / Attentes), Sidebar
*
* Le détail de chaque section vit dans `./tabs/*` pour rester maintenable.
* Le hero et le corps sont également exportés séparément (SitImmersiveHero /
* SitImmersiveBody) pour permettre à SitterSitView de placer l'action et la
* rencontre entre le hero et le reste du contenu.
*
* IMPORTANT : on ré-exporte `parseRoutine` et `cleanFreeText` pour préserver
* la compatibilité avec la batterie de tests `__tests__/parseRoutine.test.ts`.
*/
var SitImmersiveContent = (props) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitImmersiveHero, { ...props }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitImmersiveBody, { ...props })] });
};
/**
* Lot X3a (A-04) : encart de l'auteur sur sa fiche d'annonce expirée ou
* annulée. Les candidatures restent lisibles plus bas ; « Republier » ouvre
* la même boîte que dans Mes annonces.
*/
var ClosedSitOwnerNotice = ({ sitId, sitTitle, status }) => {
	const [open, setOpen] = (0, import_react.useState)(false);
	const notice = closedSitNotice(status);
	if (!notice) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"data-testid": "closed-sit-owner-notice",
		role: "status",
		className: "mb-6 rounded-xl border border-border bg-muted/40 p-4 md:p-5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-start gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, {
				className: "h-5 w-5 shrink-0 mt-0.5 text-muted-foreground",
				"aria-hidden": "true"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 min-w-0",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-heading text-base font-semibold text-foreground",
						children: notice.title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground mt-1",
						children: notice.body
					}),
					notice.canRepublish && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "outline",
						size: "sm",
						className: "mt-3 gap-1.5",
						onClick: () => setOpen(true),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, {
							className: "h-3.5 w-3.5",
							"aria-hidden": "true"
						}), " Republier"]
					})
				]
			})]
		}), open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RepublishAlmaDialog, {
			open,
			onOpenChange: setOpen,
			sitId,
			sourceTitle: sitTitle ?? null
		})]
	});
};
/**
* Vue propriétaire de l'annonce de garde (`/sits/:id` quand on est l'owner).
*
* Comportements préservés depuis l'ancien `SitDetail.tsx` :
* - Bandeau brouillon + dialogue de confirmation de publication (avec rappel des dates)
* - Bandeau d'alerte gardien d'urgence (≤ 15 jours)
* - Boutons de partage (annonce publiée)
* - Historique des modifications de dates
* - PostConfirmationChecklist côté propriétaire
* - Onglets : Candidatures, Animaux, Logement (avec overrides + CTA profil), Attentes, Avis
* - Réouverture des candidatures (compteur ±)
* - Bloc "Gérer cette garde" (OwnerSitManagement) + modal d'annulation
*/
var CandidateAvatar = ({ c }) => c.avatarUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
	src: avatarImageUrl(c.avatarUrl, 80),
	alt: "",
	width: 40,
	height: 40,
	className: "h-10 w-10 shrink-0 rounded-full object-cover",
	loading: "lazy"
}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
	className: "flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted font-heading text-foreground",
	"aria-hidden": "true",
	children: c.firstName.charAt(0).toUpperCase()
});
var OwnerSitView = ({ sit, setSit, owner, property, pets, ownerProfile, reviews, coords, appCount, pendingAppCount, hasReviewedThisSit, initialLogementOverride, initialAnimauxOverride, ownerGallery, setOwnerGallery, currentUserId }) => {
	const lookPhone = useIsMobile() && isLookOn();
	const { toast } = useToast();
	const navigate = useNavigate$1();
	const [publishing, setPublishing] = (0, import_react.useState)(false);
	const [publishConfirmOpen, setPublishConfirmOpen] = (0, import_react.useState)(false);
	const [cancelOpen, setCancelOpen] = (0, import_react.useState)(false);
	const [unpublishConfirmOpen, setUnpublishConfirmOpen] = (0, import_react.useState)(false);
	const [unpublishing, setUnpublishing] = (0, import_react.useState)(false);
	const [unpublishReason, setUnpublishReason] = (0, import_react.useState)("");
	const [unpublishReasonOther, setUnpublishReasonOther] = (0, import_react.useState)("");
	const [pendingAppsToCancel, setPendingAppsToCancel] = (0, import_react.useState)(0);
	const [openApps, setOpenApps] = (0, import_react.useState)([]);
	const [removeOpen, setRemoveOpen] = (0, import_react.useState)(false);
	const [platformCandidates, setPlatformCandidates] = (0, import_react.useState)([]);
	const [acceptingSitterId, setAcceptingSitterId] = (0, import_react.useState)(null);
	const { acceptApplication, accepting: acceptingFromUnpublish, accordDialog } = useAcceptApplication();
	const [decliningApps, setDecliningApps] = (0, import_react.useState)(false);
	const [logementOverride, setLogementOverride] = (0, import_react.useState)(initialLogementOverride);
	const [animauxOverride, setAnimauxOverride] = (0, import_react.useState)(initialAnimauxOverride);
	const [internalAppCount, setInternalAppCount] = (0, import_react.useState)(appCount);
	const [justPublished, setJustPublished] = (0, import_react.useState)(false);
	const [appChipFilter, setAppChipFilter] = (0, import_react.useState)(null);
	const [appStatusCounts, setAppStatusCounts] = (0, import_react.useState)({
		pending: pendingAppCount,
		viewed: 0,
		discussing: 0,
		declined: 0
	});
	const unpublishHashHandled = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		if (typeof window === "undefined") return;
		if (window.location.hash !== "#depublier") return;
		if (sit.status !== "published") return;
		if (unpublishHashHandled.current) return;
		unpublishHashHandled.current = true;
		requestUnpublish();
	}, [sit.status]);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		(async () => {
			const { data } = await supabase.from("applications").select("status").eq("sit_id", sit.id);
			if (cancelled || !data) return;
			const counts = {
				pending: 0,
				viewed: 0,
				discussing: 0,
				declined: 0
			};
			for (const a of data) if (a.status === "pending") counts.pending++;
			else if (a.status === "viewed") counts.viewed++;
			else if (a.status === "discussing") counts.discussing++;
			else if (a.status === "rejected" || a.status === "owner_withdrew" || a.status === "cancelled") counts.declined++;
			setAppStatusCounts(counts);
		})();
		return () => {
			cancelled = true;
		};
	}, [
		sit.id,
		appCount,
		pendingAppCount
	]);
	(0, import_react.useEffect)(() => setInternalAppCount(appCount), [appCount]);
	(0, import_react.useEffect)(() => {
		if (!sit?.id) return;
		(async () => {
			const { data, error } = await supabase.rpc("mark_sit_applications_viewed", { p_sit_id: sit.id });
			if (error) {
				logger.error("mark_sit_applications_viewed failed", {
					sitId: sit.id,
					code: error.code,
					message: error.message
				});
				return;
			}
			logger.info("mark_sit_applications_viewed ok", {
				sitId: sit.id,
				updated: data
			});
		})();
	}, [sit?.id]);
	const overrideSaveTimeout = (0, import_react.useRef)(null);
	const pendingOverrides = (0, import_react.useRef)({});
	const flushOverrides = (0, import_react.useCallback)(async () => {
		if (overrideSaveTimeout.current) {
			clearTimeout(overrideSaveTimeout.current);
			overrideSaveTimeout.current = null;
		}
		const payload = pendingOverrides.current;
		if (Object.keys(payload).length === 0) return;
		pendingOverrides.current = {};
		await supabase.from("sits").update(payload).eq("id", sit.id);
	}, [sit.id]);
	const saveOverride = (0, import_react.useCallback)((field, value) => {
		pendingOverrides.current[field] = value;
		if (overrideSaveTimeout.current) clearTimeout(overrideSaveTimeout.current);
		overrideSaveTimeout.current = setTimeout(() => {
			flushOverrides();
		}, 800);
	}, [flushOverrides]);
	(0, import_react.useEffect)(() => {
		const handleBeforeUnload = () => {
			flushOverrides();
		};
		window.addEventListener("beforeunload", handleBeforeUnload);
		return () => {
			window.removeEventListener("beforeunload", handleBeforeUnload);
			flushOverrides();
		};
	}, [flushOverrides]);
	const isDraft = sit.status === "draft";
	const today = /* @__PURE__ */ new Date();
	today.setHours(0, 0, 0, 0);
	const endDate = sit.end_date ? calendarDate(sit.end_date) : null;
	const isPast = endDate ? endDate < today : false;
	const inProgress = sit.status === "in_progress";
	const canCancel = !isPast && (sit.status === "confirmed" || inProgress);
	const canUnpublish = !isPast && sit.status === "published";
	const canArchive = sit.status === "completed" || sit.status === "cancelled";
	const canRemove = canShowRemoveSit(sit.status) && !!currentUserId && currentUserId === sit.user_id;
	const handleArchive = async () => {
		const { error } = await supabase.rpc("archive_sit", { p_sit_id: sit.id });
		if (error) {
			toast({
				variant: "destructive",
				title: "Archivage impossible",
				description: "Réessayez ou contactez le support."
			});
			return;
		}
		setSit({
			...sit,
			status: "archived"
		});
		toast({ title: "Annonce archivée" });
	};
	const handleConfirmWithCandidate = async (c) => {
		if (!c.applicationId || acceptingFromUnpublish) return;
		setAcceptingSitterId(c.sitterId);
		const ok = await acceptApplication({
			applicationId: c.applicationId,
			sitId: sit.id,
			sitterId: c.sitterId,
			sitterFirstName: c.firstName
		});
		setAcceptingSitterId(null);
		if (ok) {
			trackEvent("unpublish_redirected_to_accept", { metadata: { sit_id: sit.id } });
			setSit({
				...sit,
				status: "confirmed",
				accepting_applications: false
			});
			setUnpublishConfirmOpen(false);
		}
	};
	const requestUnpublish = async () => {
		const { count } = await supabase.from("applications").select("id", {
			count: "exact",
			head: true
		}).eq("sit_id", sit.id).in("status", [...OPEN_APPLICATION_STATUSES]);
		setPendingAppsToCancel(count ?? 0);
		const { data: openRows } = await supabase.from("applications").select("id, sitter_id, created_at, status").eq("sit_id", sit.id).in("status", [...OPEN_APPLICATION_STATUSES]).order("created_at", { ascending: true });
		const rows = openRows ?? [];
		const { data: convRows } = await supabase.from("conversations").select("sitter_id").eq("sit_id", sit.id).eq("owner_id", currentUserId);
		const convSitterIds = (convRows ?? []).map((c) => c.sitter_id);
		const sitterIds = [...new Set([...rows.map((r) => r.sitter_id), ...convSitterIds].filter((x) => !!x))];
		const nameById = /* @__PURE__ */ new Map();
		let profRows = [];
		if (sitterIds.length > 0) {
			const { data: profs } = await supabase.from("public_profiles").select("id, first_name, city, avatar_url").in("id", sitterIds);
			profRows = profs ?? [];
			profRows.forEach((p) => nameById.set(p.id, p.first_name ?? ""));
		}
		setPlatformCandidates(buildPlatformCandidates({
			openApplications: rows,
			conversationSitterIds: convSitterIds,
			profiles: profRows,
			ownerId: currentUserId
		}));
		setOpenApps(rows.map((r) => ({
			id: r.id,
			sitter_id: r.sitter_id,
			created_at: r.created_at,
			first_name: nameById.get(r.sitter_id) || "Candidat",
			status: r.status
		})));
		setUnpublishReason("");
		setUnpublishReasonOther("");
		setUnpublishConfirmOpen(true);
	};
	const handleUnpublish = async (declineOpenFirst = false) => {
		if (unpublishing) return;
		if (!unpublishReason) return;
		if (unpublishReason === "found_onplatform") return;
		setUnpublishing(true);
		let declinedCount = 0;
		if (declineOpenFirst && openApps.length > 0 && currentUserId) {
			setDecliningApps(true);
			const result = await declineOpenApplications({
				applications: openApps,
				sitId: sit.id,
				sitTitle: sit.title ?? "",
				ownerId: currentUserId
			});
			declinedCount = result.declined;
			setDecliningApps(false);
			if (result.failed > 0) toast({
				variant: "destructive",
				title: "Certains déclins ont échoué",
				description: `${result.failed} candidature${result.failed > 1 ? "s n'ont" : " n'a"} pas pu être déclinée${result.failed > 1 ? "s" : ""}. L'annonce est quand même dépubliée.`
			});
		}
		const reasonText = unpublishReason === "other" ? unpublishReasonOther.trim() || "other" : unpublishReason;
		const { data, error } = await supabase.rpc("unpublish_sit", {
			p_sit_id: sit.id,
			p_reason: reasonText
		});
		if (error) {
			const raw = error.message || "";
			const mapped = {
				NOT_AUTHENTICATED: {
					title: "Connexion requise",
					description: "Reconnectez-vous pour dépublier cette annonce."
				},
				SIT_NOT_FOUND: {
					title: "Annonce introuvable",
					description: "Cette annonce n'existe plus ou a déjà été supprimée."
				},
				FORBIDDEN: {
					title: "Action non autorisée",
					description: "Seul le propriétaire de l'annonce peut la dépublier."
				},
				INVALID_STATUS: {
					title: "Dépublication impossible",
					description: "Cette annonce n'est pas dans un état permettant la dépublication (déjà confirmée, annulée ou en brouillon)."
				},
				SIT_ENDED: {
					title: "Dates passées",
					description: "Cette annonce est terminée : utilisez Archiver ou Supprimer plutôt que Dépublier."
				}
			}[raw.includes(":") ? raw.split(":")[0] : raw] ?? {
				title: "Dépublication impossible",
				description: "Une erreur est survenue. Réessayez ou contactez le support."
			};
			setUnpublishing(false);
			toast({
				variant: "destructive",
				...mapped
			});
			return;
		}
		const count = data ?? 0;
		const publishedAt = sit.published_at;
		trackEvent("sit_unpublished", { metadata: {
			reason: reasonText,
			open_applications: pendingAppsToCancel,
			declined_first: declineOpenFirst,
			days_since_published: publishedAt ? Math.max(0, Math.floor((Date.now() - new Date(publishedAt).getTime()) / 864e5)) : null
		} });
		if (currentUserId) {
			const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
			sendTransactionalEmail({
				templateName: "listing-unpublished-feedback",
				recipientUserId: currentUserId,
				idempotencyKey: `unpublished-feedback-${sit.id}-${today}`,
				templateData: {
					firstName: publicFirstName(ownerProfile?.first_name ?? ""),
					sitTitle: sit.title ?? "",
					sitUrl: `${SITE_URL}/sits/${sit.id}`,
					reason: unpublishReason
				}
			}).catch(() => void 0);
		}
		setSit({
			...sit,
			status: "draft",
			unpublished_at: (/* @__PURE__ */ new Date()).toISOString(),
			last_unpublished_reason: reasonText
		});
		setUnpublishConfirmOpen(false);
		setUnpublishing(false);
		toast({
			title: "Annonce dépubliée",
			description: count > 0 ? `Repassée en brouillon. ${count} candidature${count > 1 ? "s" : ""} en cours ${count > 1 ? "ont" : "a"} été clôturée${count > 1 ? "s" : ""}.` : "Elle est repassée en brouillon. Vous pouvez la republier quand vous voulez depuis l'onglet « Brouillons »."
		});
		if (declinedCount > 0) toast({
			title: `${declinedCount} candidature${declinedCount > 1 ? "s déclinées" : " déclinée"}`,
			description: `${declinedCount} candidat${declinedCount > 1 ? "s ont" : " a"} été notifié${declinedCount > 1 ? "s" : ""} par message et par email.`
		});
		setOpenApps([]);
	};
	/**
	* Un brouillon jamais publié n'a pas été validé en deux champs par le
	* formulaire de création : sa publication passe par ce formulaire, pour que
	* les deux écrans ne rendent plus deux verdicts opposés sur la même annonce.
	*/
	const publishNeedsForm = isDraft && needsCreateFormToPublish(sit);
	const publishBlockers = getSitPublishBlockers(buildSitPublishInput({
		sit,
		property,
		galleryPhotos: ownerGallery,
		pets,
		ownerCity: owner?.city ?? null
	}), {
		viaCreateForm: publishNeedsForm,
		resumeHref: `/sits/create?resume=${sit.id}`
	});
	const canPublish = getBlockingBlockers(publishBlockers).length === 0;
	const { avgRating, formatDate } = useSitDerived({
		reviews,
		context: "owner"
	});
	const [accordOpen, setAccordOpen] = (0, import_react.useState)(false);
	const [accordData, setAccordData] = (0, import_react.useState)(null);
	const [accordLoading, setAccordLoading] = (0, import_react.useState)(false);
	const [accordRefreshKey, setAccordRefreshKey] = (0, import_react.useState)(0);
	const handleSignAccord = async () => {
		if (accordLoading) return;
		setAccordLoading(true);
		try {
			const { data: acceptedApp } = await supabase.from("applications").select("sitter_id").eq("sit_id", sit.id).eq("status", "accepted").maybeSingle();
			let gardienPrenom = "Votre gardien";
			if (acceptedApp?.sitter_id) {
				const { data: sp } = await supabase.from("public_profiles").select("first_name").eq("id", acceptedApp.sitter_id).maybeSingle();
				if (sp?.first_name) gardienPrenom = sp.first_name;
			}
			const guide = await fetchAccordHouseGuide(supabase, sit.property_id ?? property?.id);
			setAccordData(buildAccordDeGardeData({
				sitId: sit.id,
				dateDebut: formatDate(sit.start_date),
				dateFin: formatDate(sit.end_date),
				adresse: sit.city || owner?.city || "",
				ownerFirstName: owner?.first_name ?? "",
				sitterFirstName: gardienPrenom,
				pets: pets ?? [],
				guide,
				ownerRules: ownerProfile
			}));
			setAccordOpen(true);
		} catch (e) {
			logger.error("handleSignAccord failed", {
				sitId: sit.id,
				error: String(e)
			});
			toast({
				variant: "destructive",
				title: "Ouverture impossible",
				description: "L'accord de garde n'a pas pu être préparé. Réessayez dans un instant."
			});
		} finally {
			setAccordLoading(false);
		}
	};
	/**
	* Publication d'un brouillon depuis /sits (republication incluse).
	* Le signal « texte avec animaux, fiche sans animaux » s'applique ici
	* aussi (décision du 20/08/2026) : le cas à l'origine du chantier est une
	* republication. Signal uniquement, la publication n'est jamais bloquée.
	*/
	const [animalMentionOpen, setAnimalMentionOpen] = (0, import_react.useState)(false);
	const [photoPromptOpen, setPhotoPromptOpen] = (0, import_react.useState)(false);
	const propertyPhotoCount = countPropertyPhotos(property?.photos);
	const [photoPromptGap, setPhotoPromptGap] = (0, import_react.useState)(void 0);
	const [publishedHomeGap, setPublishedHomeGap] = (0, import_react.useState)(void 0);
	const propertyPhotoKey = propertyPhotoUrls(property?.photos).join("|");
	(0, import_react.useEffect)(() => {
		if (sit.status !== "published" || !currentUserId) return;
		let cancelled = false;
		loadHomePhotoGap(currentUserId, propertyPhotoKey ? propertyPhotoKey.split("|") : []).then((g) => {
			if (!cancelled) setPublishedHomeGap(g);
		});
		return () => {
			cancelled = true;
		};
	}, [
		sit.status,
		currentUserId,
		propertyPhotoKey
	]);
	const handlePublish = async () => {
		if (!isDraft || publishing) return;
		if (shouldPromptAnimalMention({
			title: sit.title,
			absenceReason: sit.absence_reason,
			sitterExpectations: sit.sitter_expectations,
			specificExpectations: sit.specific_expectations
		}, pets?.length ?? 0)) {
			trackEvent("sit_animal_mention_prompt_shown", {
				source: "republish_owner_view",
				metadata: { sit_id: sit.id }
			});
			setAnimalMentionOpen(true);
			return;
		}
		const gap = shouldPromptPublishPhotos(propertyPhotoCount) ? propertyPhotoCount === 0 ? "no_photo" : "few" : currentUserId ? await loadHomePhotoGap(currentUserId, propertyPhotoUrls(property?.photos)) : "none";
		if (gap !== "none") {
			trackEvent("sit_publish_photo_prompt_shown", {
				source: "republish_owner_view",
				metadata: {
					sit_id: sit.id,
					photo_count: propertyPhotoCount,
					gap
				}
			});
			setPhotoPromptGap(gap);
			setPhotoPromptOpen(true);
			return;
		}
		runPublish();
	};
	const runPublish = async () => {
		if (!isDraft || publishing) return;
		setPublishing(true);
		const { error } = await supabase.from("sits").update({ status: "published" }).eq("id", sit.id).eq("user_id", currentUserId);
		setPublishing(false);
		if (error) {
			toast({
				variant: "destructive",
				title: "Publication impossible",
				description: "Le brouillon n'a pas pu être publié."
			});
			return;
		}
		setSit({
			...sit,
			status: "published"
		});
		setJustPublished(true);
		trackEvent("sit_publish_succeeded", {
			source: "owner_sit_view",
			metadata: {
				sit_id: sit.id,
				flow: "owner_sit_view"
			}
		});
		requestAnimationFrame(() => {
			setTimeout(() => {
				const el = document.getElementById("invite-sitters-block");
				if (el) el.scrollIntoView({
					behavior: "smooth",
					block: "start"
				});
			}, 250);
		});
		toast({
			title: "Annonce publiée",
			description: "Place à l'action : proposez votre annonce directement à des gardiens (favoris, recherche, département…).",
			duration: 6e3
		});
	};
	const [publishParams, setPublishParams] = useSearchParams();
	const autoPublishDone = (0, import_react.useRef)(false);
	const wantsAutoPublish = publishParams.get("publier") === "1";
	(0, import_react.useEffect)(() => {
		if (autoPublishDone.current || !wantsAutoPublish) return;
		if (!isDraft || publishNeedsForm || !canPublish || publishing) return;
		autoPublishDone.current = true;
		const next = new URLSearchParams(publishParams);
		next.delete("publier");
		setPublishParams(next, { replace: true });
		handlePublish();
	}, [
		wantsAutoPublish,
		isDraft,
		publishNeedsForm,
		canPublish,
		publishing
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			id: "sit-city-field",
			className: "scroll-mt-24 empty:hidden mb-4",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MissingSitCityInline, {
				sit,
				ownerCity: owner?.city ?? null,
				applicationsCount: internalAppCount,
				userId: sit.user_id,
				onSaved: (city) => setSit({
					...sit,
					city
				})
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "empty:hidden mb-4",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PresentAnimalBanner, {
				sit: {
					id: sit.id,
					status: sit.status,
					title: sit.title,
					absenceReason: sit.absence_reason,
					sitterExpectations: sit.sitter_expectations,
					specificExpectations: sit.specific_expectations
				},
				petCount: pets?.length ?? 0
			})
		}),
		isDraft && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DraftChecklist, {
			blockers: publishBlockers,
			requirements: getSitPublishRequirements("single-block", { viaCreateForm: publishNeedsForm }),
			publishLabel: publishNeedsForm ? "Terminer dans le formulaire" : "Publier l'annonce",
			readyMessage: publishNeedsForm ? `Dernière étape : le formulaire vous demandera de répartir votre description en deux questions, la raison de la garde et vos attentes, 15 caractères minimum chacune.` : "Tout est prêt. Publiez votre annonce pour qu'elle apparaisse dans la recherche.",
			editHref: `/sits/${sit.id}/edit`,
			publishing,
			onPublish: () => {
				if (!canPublish) return;
				if (publishNeedsForm) {
					toast({
						title: "Dernière étape dans le formulaire",
						description: "Cette annonce n'a jamais été publiée : finalisez sa description en deux questions, puis publiez."
					});
					navigate(`/sits/create?resume=${sit.id}`);
					return;
				}
				setPublishConfirmOpen(true);
			}
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SentProposalsBlock, {
			sitId: sit.id,
			isDraft
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
			open: publishConfirmOpen,
			onOpenChange: setPublishConfirmOpen,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Confirmer la publication" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, {
				asChild: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3 pt-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Vérifiez les informations avant que votre annonce ne devienne visible :" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-lg border border-primary/20 bg-primary/5 p-3 text-sm space-y-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 text-foreground font-medium",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "h-4 w-4 text-primary shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: formatSitPeriod(sit.start_date, sit.end_date) || "Dates non renseignées" })]
								}),
								(owner?.city || owner?.location_label) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 text-muted-foreground",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-4 w-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: owner.city || owner.location_label })]
								}),
								sit.flexible_dates && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground italic",
									children: "Dates flexibles"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "Vous pourrez toujours modifier l'annonce après publication."
						})
					]
				})
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, { children: "Annuler" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
				onClick: async () => {
					setPublishConfirmOpen(false);
					await handlePublish();
				},
				children: "Publier"
			})] })] })
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
			open: unpublishConfirmOpen,
			onOpenChange: (o) => !unpublishing && setUnpublishConfirmOpen(o),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Dépublier cette annonce ?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, {
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3 pt-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								"L'annonce sera ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "dépubliée et repassera en brouillon" }),
								". Elle ne sera plus visible des gardiens, vous pourrez la republier à tout moment depuis l'onglet « Brouillons »."
							] }),
							openApps.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-foreground",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
											openApps.length,
											" candidature",
											openApps.length > 1 ? "s" : "",
											" attend",
											openApps.length > 1 ? "ent" : "",
											" encore votre réponse."
										] })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
										className: "mt-2 space-y-1 text-xs text-muted-foreground",
										children: openApps.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: formatOpenApplicationLabel(a) }, a.id))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground mt-2",
										children: "Vous pouvez les décliner maintenant, ou dépublier sans les traiter."
									})
								]
							}),
							openApps.length === 0 && pendingAppsToCancel > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-foreground",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
											pendingAppsToCancel,
											" candidature",
											pendingAppsToCancel > 1 ? "s" : "",
											" en cours"
										] }),
										" ",
										pendingAppsToCancel > 1 ? "seront clôturées" : "sera clôturée",
										"."
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground mt-1",
									children: "Les gardiens concernés ne pourront plus échanger sur cette annonce."
								})]
							})
						]
					})
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3 pt-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm font-medium text-foreground",
							children: ["Pourquoi dépubliez-vous cette annonce\xA0? ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-destructive",
								children: "*"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioGroup, {
							value: unpublishReason,
							onValueChange: setUnpublishReason,
							disabled: unpublishing,
							className: "gap-2",
							children: [
								{
									v: "found_offline",
									l: "J'ai trouvé une solution hors plateforme"
								},
								{
									v: "found_onplatform",
									l: "J'ai trouvé un gardien via la plateforme"
								},
								{
									v: "plans_changed",
									l: "Mes dates ou mes plans ont changé"
								},
								{
									v: "no_relevant_apps",
									l: "Je n'ai pas reçu de candidatures adaptées"
								},
								{
									v: "other",
									l: "Autre raison"
								}
							].filter((opt) => opt.v !== "found_onplatform" || platformCandidates.length > 0).map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioGroupItem, {
									id: `unpublish-${opt.v}`,
									value: opt.v
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: `unpublish-${opt.v}`,
									className: "text-sm font-normal cursor-pointer",
									children: opt.l
								})]
							}, opt.v))
						}),
						unpublishReason === "other" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							placeholder: "Précisez (facultatif)…",
							value: unpublishReasonOther,
							onChange: (e) => setUnpublishReasonOther(e.target.value),
							rows: 3,
							maxLength: 500,
							disabled: unpublishing
						}),
						unpublishReason === "found_onplatform" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2 rounded-lg border border-border bg-muted/30 p-3",
							"data-testid": "found-onplatform-picker",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-heading text-base text-foreground",
									children: "Avec qui la garde se fait-elle ?"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted-foreground",
									children: [
										"Choisissez la personne retenue : la garde est confirmée. ",
										otherCandidatesNotice(),
										" ",
										"Vous pourrez revenir sur ce choix pendant une heure, depuis la conversation."
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "space-y-2",
									children: platformCandidates.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: c.applicationId ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										disabled: acceptingFromUnpublish,
										onClick: () => void handleConfirmWithCandidate(c),
										className: "flex w-full items-center gap-3 rounded-lg border border-border bg-card p-2 text-left transition-colors hover:border-primary disabled:opacity-60",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CandidateAvatar, { c }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "min-w-0 flex-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "block text-sm font-medium text-foreground",
													children: c.firstName
												}), c.city && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "block text-xs text-muted-foreground",
													children: c.city
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs font-medium text-primary",
												children: acceptingSitterId === c.sitterId ? "Confirmation…" : "Confirmer la garde"
											})
										]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex w-full items-center gap-3 rounded-lg border border-dashed border-border p-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CandidateAvatar, { c }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "min-w-0 flex-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "block text-sm font-medium text-foreground",
												children: c.firstName
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "block text-xs text-muted-foreground",
												children: [
													"Invitez ",
													c.firstName,
													" à candidater depuis la messagerie pour confirmer la garde."
												]
											})]
										})]
									}) }, c.sitterId))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setUnpublishReason("found_offline"),
									className: "text-sm text-primary underline underline-offset-2",
									children: "Avec une personne rencontrée ailleurs"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "Votre retour nous aide à améliorer la plateforme, il reste confidentiel."
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, {
					className: "flex-col sm:flex-col sm:space-x-0 gap-2",
					children: [
						openApps.length > 0 && unpublishReason !== "found_onplatform" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
							onClick: (e) => {
								e.preventDefault();
								handleUnpublish(true);
							},
							disabled: unpublishing || !unpublishReason,
							className: "w-full",
							children: decliningApps ? "Envoi des réponses…" : "Décliner ces candidatures et dépublier"
						}),
						unpublishReason !== "found_onplatform" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
							onClick: (e) => {
								e.preventDefault();
								handleUnpublish(false);
							},
							disabled: unpublishing || !unpublishReason,
							className: "w-full bg-destructive text-destructive-foreground hover:bg-destructive/90",
							children: unpublishing && !decliningApps ? "Dépublication…" : openApps.length > 0 ? "Dépublier sans les traiter" : "Dépublier"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, {
							disabled: unpublishing,
							className: "w-full mt-0",
							children: "Annuler"
						})
					]
				})
			] })
		}),
		accordDialog,
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClosedSitOwnerNotice, {
			sitId: sit.id,
			sitTitle: sit.title,
			status: sit.status
		}),
		sit.status === "published" && owner?.city && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmergencyAlertBanner, {
			sitId: sit.id,
			sitCity: owner.city,
			startDate: sit.start_date
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitDetailHeader, {
			sitId: sit.id,
			sitSlug: sit.slug,
			sitTitle: sit.title,
			sitStatus: sit.status,
			startDate: sit.start_date,
			endDate: sit.end_date,
			flexibleDates: sit.flexible_dates,
			flexibilityNotes: sit.flexibility_notes,
			photos: [...property?.photos ?? [], ...pets.map((p) => p?.photo_url).filter((u) => typeof u === "string" && u.length > 0)],
			owner,
			isOwner: true,
			isAuthenticatedNonOwner: false,
			reviewCount: reviews.length,
			avgRating,
			compact: true,
			ownerCity: owner?.city ?? null
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitDateHistory, { sitId: sit.id }),
		(sit.status === "confirmed" || sit.status === "in_progress") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordOwnerStatusBanner, {
					sitId: sit.id,
					sitStatus: sit.status,
					onSignAccord: handleSignAccord,
					refreshKey: accordRefreshKey
				}),
				accordOpen && accordData && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mb-6",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LazyAccordDeGarde, {
						garde: accordData,
						role: "proprio",
						onClose: () => {
							setAccordOpen(false);
							setAccordRefreshKey((k) => k + 1);
						}
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PostConfirmationChecklist, {
					sitId: sit.id,
					sitOwnerId: sit.user_id,
					propertyId: sit.property_id,
					startDate: sit.start_date,
					endDate: sit.end_date,
					ownerCity: owner?.city,
					isOwner: true
				})
			]
		}),
		(() => {
			const applicationsBlock = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				id: "candidatures",
				className: "mt-8 mb-8 rounded-2xl border border-border bg-card p-5 md:p-6 scroll-mt-24",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "text-lg font-semibold mb-3 flex items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "h-5 w-5 text-primary" }),
							"Candidatures reçues (",
							internalAppCount,
							")",
							pendingAppCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2 h-2 rounded-full bg-primary inline-block" })
						]
					}),
					internalAppCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex gap-2 overflow-x-auto pb-2 mb-4 scrollbar-hide -mx-1 px-1",
						role: "tablist",
						"aria-label": "Filtrer les candidatures par statut",
						children: [
							{
								key: "pending",
								label: "À traiter",
								count: appStatusCounts.pending + appStatusCounts.viewed + appStatusCounts.discussing,
								dot: appStatusCounts.pending + appStatusCounts.viewed + appStatusCounts.discussing > 0
							},
							{
								key: "viewed",
								label: "Vues",
								count: appStatusCounts.viewed
							},
							{
								key: "discussing",
								label: "En discussion",
								count: appStatusCounts.discussing
							},
							{
								key: "declined",
								label: "Refusées",
								count: appStatusCounts.declined
							}
						].map((chip) => {
							const active = appChipFilter === chip.key;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								role: "tab",
								"aria-selected": active,
								onClick: () => setAppChipFilter(active ? null : chip.key),
								className: "shrink-0 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors " + (active ? "bg-primary text-primary-foreground border-primary" : "bg-background text-muted-foreground border-border hover:text-foreground hover:border-primary/40"),
								children: [
									chip.label,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "inline-flex items-center justify-center min-w-[18px] h-[18px] rounded-full text-[10px] px-1 font-semibold " + (active ? "bg-primary-foreground/20 text-primary-foreground" : "bg-muted text-muted-foreground"),
										children: chip.count
									}),
									chip.dot && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "w-1.5 h-1.5 rounded-full bg-destructive inline-block",
										"aria-hidden": "true"
									})
								]
							}, chip.key);
						})
					}),
					sit.status === "published" && (!sit.accepting_applications || isCapReached(sit.max_applications, internalAppCount)) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mb-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReopenApplicationsCard, {
							sit,
							setSit,
							internalAppCount,
							mode: sit.accepting_applications ? "full" : "closed"
						})
					}),
					sit.accepting_applications && sit.max_applications && !isCapReached(sit.max_applications, internalAppCount) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground mb-3",
						children: internalAppCount === 0 ? `Jusqu'à ${sit.max_applications} candidature${sit.max_applications > 1 ? "s" : ""} possible${sit.max_applications > 1 ? "s" : ""}` : `${internalAppCount} candidature${internalAppCount > 1 ? "s" : ""} reçue${internalAppCount > 1 ? "s" : ""} sur ${sit.max_applications} possible${sit.max_applications > 1 ? "s" : ""}`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ApplicationsList, {
						sitId: sit.id,
						sitTitle: sit.title,
						petNames: pets.map((p) => p.name),
						startDate: formatDate(sit.start_date),
						endDate: formatDate(sit.end_date),
						propertyId: sit.property_id,
						sitStatus: sit.status,
						statusFilter: appChipFilter
					})
				]
			}, "apps");
			const immersiveBlock = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookMaybeFold, {
				on: lookPhone && (internalAppCount > 0 || sit.status === "published"),
				id: "annonce",
				title: "Votre annonce, telle que les gardiens la voient",
				sub: "Photos, la garde, les animaux, le logement",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitImmersiveContent, {
					sit,
					owner,
					property,
					pets,
					ownerProfile
				})
			}, "immersive");
			const inviteBlock = sit.status === "published" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InviteSittersBlock, {
				sitId: sit.id,
				ownerId: currentUserId,
				sitTitle: sit.title,
				sitCity: owner?.city ?? null,
				ownerPostalCode: owner?.postal_code ?? null,
				ownerCountry: owner?.country ?? null,
				startDate: sit.start_date,
				endDate: sit.end_date,
				highlight: justPublished
			}, "invite") : null;
			if (internalAppCount > 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				applicationsBlock,
				immersiveBlock,
				inviteBlock
			] });
			if (sit.status === "published") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				inviteBlock,
				applicationsBlock,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublishedNextSteps, {}, "next"),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublishedProfileBoosts, {
					avatarUrl: owner?.avatar_url,
					bio: owner?.bio,
					petsCount: (pets ?? []).length,
					sitId: sit.id,
					homePhotoGap: publishedHomeGap
				}, "boosts"),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PushMomentOffer, {
					moment: "sit_published",
					className: "mb-8"
				}, "push"),
				immersiveBlock
			] });
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				immersiveBlock,
				inviteBlock,
				applicationsBlock
			] });
		})(),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Collapsible, {
			defaultOpen: !lookPhone,
			className: "mt-2 mb-8 rounded-2xl border border-border bg-card",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CollapsibleTrigger, {
				className: "group w-full flex items-center justify-between gap-2 p-5 md:p-6 text-left",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "text-base font-semibold flex items-center gap-2 flex-wrap",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(House, { className: "h-5 w-5 text-primary" }),
						" Photos et couverture",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "inline-flex items-center rounded-full border border-primary/30 bg-primary/5 text-primary px-2 py-0.5 text-[11px] font-medium",
							children: "Vérifiez votre couverture"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground mt-1",
					children: "Gérer la galerie et choisir la photo de couverture de cette annonce."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "h-5 w-5 text-muted-foreground shrink-0 transition-transform group-data-[state=open]:rotate-180" })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CollapsibleContent, {
				className: "px-5 md:px-6 pb-5 md:pb-6",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitPhotoManager, {
					sitId: sit.id,
					ownerId: currentUserId,
					initialCoverPhotoUrl: sit.cover_photo_url ?? null,
					initialGallery: ownerGallery,
					onCoverChange: (url) => {
						setSit({
							...sit,
							cover_photo_url: url
						});
					}
				})
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Collapsible, {
			className: "mt-2 mb-8 rounded-2xl border border-border bg-card",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CollapsibleTrigger, {
				className: "group w-full flex items-center justify-between gap-2 p-5 md:p-6 text-left",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "text-base font-semibold flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(House, { className: "h-5 w-5 text-primary" }), " Notes spécifiques à cette garde"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground mt-1",
					children: "Précisions logement / animaux qui ne s'appliquent qu'à cette annonce (optionnel)."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "h-5 w-5 text-muted-foreground shrink-0 transition-transform group-data-[state=open]:rotate-180" })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CollapsibleContent, {
				className: "px-5 md:px-6 pb-5 md:pb-6 space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-muted-foreground",
					children: [
						"Le logement et les animaux se gèrent depuis votre profil, les modifications s'appliquent à toutes vos annonces.",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/owner-profile",
							className: "text-primary hover:underline",
							children: "Modifier mon profil →"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitOverridesEditor, {
					logementOverride,
					setLogementOverride,
					animauxOverride,
					setAnimauxOverride,
					saveOverride
				})]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookMaybeFold, {
			on: lookPhone,
			id: "avis",
			title: `Avis (${reviews.length})`,
			sub: reviews.length === 0 ? "Après la garde, vous laissez un avis" : "Ce qui a été dit de cette garde",
			last: true,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-8",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: lookPhone ? "sr-only" : "text-lg font-semibold mb-4 flex items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "h-5 w-5 text-primary" }),
						" Avis (",
						reviews.length,
						")"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReviewsTab, {
					sitId: sit.id,
					sitOwnerId: sit.user_id,
					sitStatus: sit.status,
					sitEndDate: sit.end_date,
					currentUserId,
					hasReviewedThisSit
				})]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OwnerSitManagement, {
			sitId: sit.id,
			propertyId: sit.property_id,
			status: sit.status,
			canCancel,
			inProgress,
			onCancelClick: () => setCancelOpen(true),
			canUnpublish,
			onUnpublishClick: requestUnpublish,
			canArchive,
			onArchiveClick: handleArchive,
			canRemove,
			onRemoveClick: () => setRemoveOpen(true)
		}),
		canRemove && currentUserId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RemoveSitDialog, {
			open: removeOpen,
			onOpenChange: setRemoveOpen,
			sit: {
				id: sit.id,
				title: sit.title ?? null,
				status: sit.status
			},
			ownerId: currentUserId,
			onRemoved: () => navigate("/sits"),
			onCancelGarde: canCancel ? () => setCancelOpen(true) : void 0
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitFooterReassurance, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CancelSitModal, {
			open: cancelOpen,
			onOpenChange: setCancelOpen,
			sitId: sit.id,
			sitTitle: sit.title,
			sitOwnerId: sit.user_id,
			inProgress,
			startDate: formatDate(sit.start_date),
			endDate: formatDate(sit.end_date),
			onCancelled: () => {
				setSit({
					...sit,
					status: "cancelled"
				});
				setCancelOpen(false);
			}
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimalMentionDialog, {
			open: animalMentionOpen,
			onOpenChange: setAnimalMentionOpen,
			onAddPets: () => {
				setAnimalMentionOpen(false);
				trackEvent("sit_animal_mention_add_pets", {
					source: "republish_owner_view",
					metadata: { sit_id: sit.id }
				});
				navigate("/owner-profile?section=animals");
			},
			onPublishAnyway: () => {
				setAnimalMentionOpen(false);
				trackEvent("sit_animal_mention_publish_anyway", {
					source: "republish_owner_view",
					metadata: { sit_id: sit.id }
				});
				runPublish();
			}
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublishPhotoPromptDialog, {
			open: photoPromptOpen,
			onOpenChange: setPhotoPromptOpen,
			photoCount: propertyPhotoCount,
			gap: photoPromptGap,
			onAddPhotos: () => {
				setPhotoPromptOpen(false);
				trackEvent("sit_publish_photo_prompt_add_photos", {
					source: "republish_owner_view",
					metadata: {
						sit_id: sit.id,
						photo_count: propertyPhotoCount,
						decision: "add_photos"
					}
				});
				navigate(PUBLISH_PHOTO_PROMPT_HREF);
			},
			onPublishAnyway: () => {
				setPhotoPromptOpen(false);
				trackEvent("sit_publish_photo_prompt_publish_anyway", {
					source: "republish_owner_view",
					metadata: {
						sit_id: sit.id,
						photo_count: propertyPhotoCount,
						decision: "publish_anyway"
					}
				});
				runPublish();
			}
		})
	] });
};
//#endregion
export { OwnerSitView as default };
