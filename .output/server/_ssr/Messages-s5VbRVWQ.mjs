import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { a as useLocation$1, c as useSearchParams, o as useNavigate$1, s as useParams$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { o as pinceauProps, r as isLookOn } from "./lookPreview-BVTqDLEb.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { o as useTranslation } from "./react-DN1aXhBb.mjs";
import { c as trackEvent, d as trackFirstAction } from "./analytics-B-PSPMub.mjs";
import { r as useQueryClient } from "../_libs/tanstack__react-query2.mjs";
import { i as fetchMyProfile, m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as Archive } from "../_libs/lucide-react4.mjs";
import { t as ArrowLeft } from "../_libs/lucide-react5.mjs";
import { t as Ban } from "../_libs/lucide-react11.mjs";
import { t as CalendarDays } from "../_libs/lucide-react23.mjs";
import { t as Calendar } from "../_libs/lucide-react25.mjs";
import { t as CheckCheck } from "../_libs/lucide-react30.mjs";
import { t as Check } from "../_libs/lucide-react31.mjs";
import { t as ChevronDown } from "../_libs/lucide-react32.mjs";
import { t as CircleCheckBig } from "../_libs/lucide-react37.mjs";
import { t as CircleCheck } from "../_libs/lucide-react38.mjs";
import { t as CircleX } from "../_libs/lucide-react43.mjs";
import { t as Compass } from "../_libs/lucide-react49.mjs";
import { t as Ellipsis } from "../_libs/lucide-react60.mjs";
import { t as ExternalLink } from "../_libs/lucide-react61.mjs";
import { t as Flag } from "../_libs/lucide-react67.mjs";
import { t as HeartHandshake } from "../_libs/lucide-react80.mjs";
import { t as Heart } from "../_libs/lucide-react81.mjs";
import { t as House } from "../_libs/lucide-react84.mjs";
import { t as Image } from "../_libs/lucide-react89.mjs";
import { t as Info } from "../_libs/lucide-react91.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { t as Lock } from "../_libs/lucide-react101.mjs";
import { t as MapPin } from "../_libs/lucide-react106.mjs";
import { t as MessageCircle } from "../_libs/lucide-react112.mjs";
import { t as PawPrint } from "../_libs/lucide-react120.mjs";
import { t as Phone } from "../_libs/lucide-react123.mjs";
import { t as Plus } from "../_libs/lucide-react124.mjs";
import { t as RotateCcw } from "../_libs/lucide-react128.mjs";
import { t as Send } from "../_libs/lucide-react134.mjs";
import { t as Sparkles } from "../_libs/lucide-react143.mjs";
import { t as Star } from "../_libs/lucide-react146.mjs";
import { t as ThumbsDown } from "../_libs/lucide-react150.mjs";
import { t as ThumbsUp } from "../_libs/lucide-react151.mjs";
import { t as TriangleAlert } from "../_libs/lucide-react156.mjs";
import { t as Video } from "../_libs/lucide-react162.mjs";
import { t as Wifi } from "../_libs/lucide-react165.mjs";
import { t as Zap } from "../_libs/lucide-react168.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
import { a as withoutUnfilledPlaceholders } from "./accordDeGarde-P6yU1DaG.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
import { t as isSameDay } from "../_libs/date-fns14.mjs";
import { t as isToday } from "../_libs/date-fns27.mjs";
import { t as isYesterday } from "../_libs/date-fns30.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { n as VisuallyHidden } from "../_libs/@radix-ui/react-select~TestBadgesLongLabels-CcEk-Imd~toaster-onriLjDM~SortieDetail-CP~buwyzsa6+[...].mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, l as AlertDialogTrigger, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-BQ_bUnUG.mjs";
import { a as SheetHeader, i as SheetDescription, o as SheetTitle, r as SheetContent, t as Sheet } from "./sheet-DGgMQ8EH.mjs";
import { r as reportError } from "./errorLogger-Da5MGSie.mjs";
import { r as storageImageUrl, t as avatarImageUrl } from "./storageImage-nyidlxFN.mjs";
import { c as DropdownMenuSeparator, f as DropdownMenuTrigger, i as DropdownMenuItem, n as DropdownMenuContent, t as DropdownMenu } from "./dropdown-menu-3_ZBhBD4.mjs";
import { i as daysFromToday } from "./calendarDate-DnA-j8WG.mjs";
import { t as useIsMobile } from "./use-mobile-BHjt32rF.mjs";
import { n as logger } from "./logger-Yp1Jdho3.mjs";
import { t as sendTransactionalEmail } from "./sendTransactionalEmail-3Pp8_ch6.mjs";
import { n as useToast, t as toast$1 } from "./use-toast-KrvZ-dr_.mjs";
import { r as buildConversationStagnantWhisper, u as useAlma } from "./AlmaContext-3ziw3f-P.mjs";
import { l as uploadFailureMetadata, s as compressMessagePhotoFile } from "./compressImage-BmVg-5mv.mjs";
import { i as useHideTopBar, r as useHideBottomNav } from "./ChromeVisibility-CwQs55Sr.mjs";
import { t as useSubscriptionAccess } from "./useSubscriptionAccess-D-ZuhXI-.mjs";
import { r as shouldPrefillDraft } from "./conversation-CF0uIE-S.mjs";
import { i as scrollThreadToEnd, n as isConversationArchived } from "./messagesInbox-DDXH2_KB.mjs";
import { t as capitalizeFirstName } from "./displayName-Cn8PBXP8.mjs";
import { n as otherCandidatesNotice, r as useAcceptApplication, t as ACCEPT_UNDO_LINE } from "./acceptCopy-CFZ4K-8F.mjs";
import { t as OPEN_APPLICATION_STATUSES$1 } from "./declineOpenApplications-CVAkckGl.mjs";
import { o as sitterProfileHref } from "./sitterProfileV2-D6IaRP12.mjs";
import { n as trackCowrite, t as cowriteEdited } from "./cowrite-BG2h8nIh.mjs";
import { i as moderateContent, r as describeRetainedText, t as RETENTION_TITLE } from "./moderation-9YaRgA8i.mjs";
import { t as shouldWarnPricing } from "./pricingDetection-DohBAUKU.mjs";
import { n as PricingRecipientNotice, t as PricingAuthorWarning } from "./PricingNotices-CpixO45j.mjs";
import "../_i18n-ns_upload-Ub4lVG8p.mjs";
import { n as isSitReviewable } from "./reviewEligibility-BSSEjFZb.mjs";
import { t as EmptyState } from "./EmptyState-DUzx50N3.mjs";
import { i as getMemberInitial, n as getMemberAvatarUrl, o as isMemberLinkable, r as getMemberDisplayName } from "./memberUtils-DX1baRTP.mjs";
import { i as isOpenApplicationStatus } from "./applicationSitState-DpV83rXl.mjs";
import { t as PresenceBadge } from "./PresenceBadge-ZiVF295E.mjs";
import { t as InviteToMySitButton } from "./InviteToMySitButton-CdFPZkRi.mjs";
import { t as ProAvatarBadge } from "./ProAvatarBadge-DMehCnBN.mjs";
import { t as chooseBannerText } from "./missionOfferConversation-DzXiQAqR.mjs";
import { a as customSlot, c as icsContent, d as slotChips, f as slotError, i as callView, l as joinOpensAt, n as bannerCall, o as hiddenSupersededMessageIds, p as whenLabel, r as callErrorMessage, s as hourLabel, t as VIDEO_CALL_DEFAULT_NOTE, u as relativeWhen } from "./videoCall-CciFqyb2.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/Messages-s5VbRVWQ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Les réponses qui attendent d'abord, puis la plus récente en tête. */
function lookConversationOrder(convs) {
	const time = (c) => c.last_message?.created_at ? Date.parse(c.last_message.created_at) || 0 : 0;
	return [...convs].sort((a, b) => {
		const ua = a.unread_count > 0 ? 1 : 0;
		const ub = b.unread_count > 0 ? 1 : 0;
		if (ua !== ub) return ub - ua;
		return time(b) - time(a);
	});
}
/** « Garde · titre » ou « Coup de main · titre », rien pour un échange privé. */
function lookConversationContext(c) {
	if (c.small_mission_id) return c.small_mission?.title ? `Coup de main · ${c.small_mission.title}` : "Coup de main";
	if (c.sit_id) return c.sit?.title ? `Garde · ${c.sit.title}` : "Garde";
	return null;
}
var HouseGuideBlock = ({ propertyId, ownerFirstName }) => {
	const [guide, setGuide] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [expanded, setExpanded] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const load = async () => {
			const { data } = await supabase.from("house_guides").select("*").eq("property_id", propertyId).maybeSingle();
			setGuide(withoutUnfilledPlaceholders(data));
			setLoading(false);
		};
		load();
	}, [propertyId]);
	if (loading || !guide) return null;
	const hasAddress = guide.exact_address || guide.access_codes;
	const hasWifi = guide.wifi_name || guide.wifi_password;
	const hasVet = guide.vet_name || guide.vet_phone;
	const hasContacts = guide.emergency_contact_name || guide.emergency_contact_phone || guide.neighbor_name || guide.plumber_phone || guide.electrician_phone;
	const hasInstructions = guide.detailed_instructions || guide.trash_days || guide.heating_instructions || guide.appliance_notes;
	if (!(hasAddress || hasWifi || hasVet || hasContacts || hasInstructions)) return null;
	const firstName = ownerFirstName?.trim();
	const title = firstName ? `Le guide de la maison de ${firstName.charAt(0).toUpperCase() + firstName.slice(1).toLowerCase()}` : "Le guide de la maison";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-4 my-3 rounded-2xl overflow-hidden border",
		style: {
			backgroundColor: "hsl(var(--hero-paper))",
			borderColor: "hsl(var(--border) / 0.6)"
		},
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: () => setExpanded(!expanded),
			"aria-expanded": expanded,
			"aria-controls": "house-guide-content",
			className: "w-full flex items-center justify-between gap-3 p-4 hover:bg-primary/[0.04] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset text-left",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-heading text-[15px] font-semibold text-foreground truncate",
					children: title
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[12px] text-muted-foreground mt-0.5",
					children: "Adresse, codes d'accès, WiFi, vétérinaire et consignes."
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-[12px] font-bold text-primary shrink-0",
				"aria-hidden": "true",
				children: expanded ? "Fermer" : "Ouvrir"
			})]
		}), expanded && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			id: "house-guide-content",
			className: "px-4 pb-4 space-y-4 border-t border-border pt-3",
			children: [
				hasAddress && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(GuideSection, {
					icon: MapPin,
					title: "Adresse & accès",
					children: [guide.exact_address && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm",
						children: guide.exact_address
					}), guide.access_codes && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground whitespace-pre-line",
						children: guide.access_codes
					})]
				}),
				hasWifi && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(GuideSection, {
					icon: Wifi,
					title: "WiFi",
					children: [guide.wifi_name && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm",
						children: ["Réseau : ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-medium",
							children: guide.wifi_name
						})]
					}), guide.wifi_password && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm",
						children: ["Mot de passe : ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-mono bg-accent px-1.5 py-0.5 rounded text-xs",
							children: guide.wifi_password
						})]
					})]
				}),
				hasVet && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(GuideSection, {
					icon: Phone,
					title: "Vétérinaire",
					children: [
						guide.vet_name && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium",
							children: guide.vet_name
						}),
						guide.vet_phone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: `tel:${guide.vet_phone}`,
								className: "text-primary underline",
								children: guide.vet_phone
							})
						}),
						guide.vet_address && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: guide.vet_address
						})
					]
				}),
				hasContacts && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(GuideSection, {
					icon: Phone,
					title: "Contacts utiles",
					children: [
						(guide.emergency_contact_name || guide.emergency_contact_phone) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContactRow, {
							label: "Urgence",
							name: guide.emergency_contact_name || "Contact d'urgence",
							phone: guide.emergency_contact_phone
						}),
						guide.neighbor_name && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContactRow, {
							label: "Personne de confiance",
							name: guide.neighbor_name,
							phone: guide.neighbor_phone
						}),
						guide.plumber_phone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContactRow, {
							label: "Plombier",
							name: "",
							phone: guide.plumber_phone
						}),
						guide.electrician_phone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContactRow, {
							label: "Électricien",
							name: "",
							phone: guide.electrician_phone
						})
					]
				}),
				hasInstructions && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(GuideSection, {
					icon: Info,
					title: "Consignes",
					children: [
						guide.detailed_instructions && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm whitespace-pre-line",
							children: guide.detailed_instructions
						}),
						guide.trash_days && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium",
									children: "Poubelles :"
								}),
								" ",
								guide.trash_days
							]
						}),
						guide.heating_instructions && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm whitespace-pre-line",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium",
									children: "Chauffage :"
								}),
								" ",
								guide.heating_instructions
							]
						}),
						guide.appliance_notes && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm whitespace-pre-line",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium",
									children: "Appareils :"
								}),
								" ",
								guide.appliance_notes
							]
						})
					]
				})
			]
		})]
	});
};
var GuideSection = ({ icon: Icon, title, children }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "flex items-center gap-1.5 mb-1.5",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-3.5 w-3.5 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "text-xs font-semibold uppercase tracking-wide text-muted-foreground",
		children: title
	})]
}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: "space-y-1 pl-5",
	children
})] });
var ContactRow = ({ label, name, phone }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "flex items-center justify-between text-sm",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [label, name ? `, ${name}` : ""] }), phone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
		href: `tel:${phone}`,
		className: "text-primary underline text-xs",
		children: phone
	})]
});
var HelpButton = ({ propertyId, ownerId, ownerName, sitId, sitCity, conversationId, isOwner }) => {
	const [open, setOpen] = (0, import_react.useState)(false);
	const [guide, setGuide] = (0, import_react.useState)(null);
	const [alerting, setAlerting] = (0, import_react.useState)(false);
	const [alerted, setAlerted] = (0, import_react.useState)(false);
	const [notes, setNotes] = (0, import_react.useState)({
		animal: "",
		logement: "",
		urgence: ""
	});
	const [sendingCategory, setSendingCategory] = (0, import_react.useState)(null);
	const notifyLabel = isOwner ? "Prévenir le gardien" : "Prévenir le propriétaire";
	const handleNotify = async (category) => {
		const message = (notes[category] || "").trim();
		if (!conversationId) {
			toast$1({
				title: "Envoi impossible",
				description: "Conversation introuvable.",
				variant: "destructive"
			});
			return;
		}
		if (message.length < 2) {
			toast$1({
				title: "Message trop court",
				description: "Décrivez la situation en quelques mots.",
				variant: "destructive"
			});
			return;
		}
		setSendingCategory(category);
		try {
			const { data, error } = await supabase.functions.invoke("help-during-sit", { body: {
				conversationId,
				category,
				message
			} });
			if (error) throw error;
			if (data?.error) throw new Error(data.error);
			setNotes((n) => ({
				...n,
				[category]: ""
			}));
			toast$1({
				title: "Message envoyé",
				description: category === "urgence" ? "Votre alerte a été transmise immédiatement." : "Votre message a été ajouté à la conversation et transmis par email."
			});
		} catch (err) {
			toast$1({
				title: "Envoi impossible",
				description: err?.message || "Réessayez dans quelques instants, ou appelez directement le contact ci-dessus.",
				variant: "destructive"
			});
		} finally {
			setSendingCategory(null);
		}
	};
	const notifyBox = (category) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-3 pt-3 border-t border-border space-y-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
			rows: 3,
			className: "text-sm",
			placeholder: "Décrivez la situation en quelques mots",
			value: notes[category] || "",
			onChange: (e) => setNotes((n) => ({
				...n,
				[category]: e.target.value
			})),
			"aria-label": notifyLabel
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			size: "sm",
			className: "w-full gap-1.5",
			variant: category === "urgence" ? "destructive" : "default",
			disabled: sendingCategory === category,
			onClick: () => handleNotify(category),
			children: sendingCategory === category ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-3.5 w-3.5 animate-spin" }), " Envoi en cours..."] }) : notifyLabel
		})]
	});
	(0, import_react.useEffect)(() => {
		if (!open || !propertyId) return;
		supabase.from("house_guides").select("vet_name, vet_phone, vet_address, emergency_contact_name, emergency_contact_phone, plumber_phone, electrician_phone").eq("property_id", propertyId).maybeSingle().then(({ data }) => setGuide(withoutUnfilledPlaceholders(data)));
	}, [open, propertyId]);
	const handleAlertEmergencySitters = async () => {
		if (!sitId || !sitCity || alerting || alerted) return;
		setAlerting(true);
		try {
			const { data, error } = await supabase.functions.invoke("alert-emergency-sitters", { body: {
				sitId,
				sitCity
			} });
			if (error) throw error;
			const count = data?.alerted || 0;
			setAlerted(true);
			toast$1({
				title: count > 0 ? `${count} gardien${count > 1 ? "s" : ""} d'urgence alerté${count > 1 ? "s" : ""} ⚡` : "Aucun gardien d'urgence disponible dans votre zone",
				description: count > 0 ? "Ils recevront une notification et pourront vous contacter." : "Essayez la recherche manuelle pour élargir le périmètre."
			});
		} catch {
			toast$1({
				title: "Erreur",
				description: "Impossible d'alerter les gardiens.",
				variant: "destructive"
			});
		} finally {
			setAlerting(false);
		}
	};
	const options = [
		{
			icon: PawPrint,
			label: "Problème avec un animal",
			color: "text-amber-600",
			content: guide && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2 text-sm",
				children: [
					guide.vet_name && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-medium",
						children: ["🩺 Vétérinaire : ", guide.vet_name]
					}),
					guide.vet_phone && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: `tel:${guide.vet_phone}`,
						className: "flex items-center gap-2 text-primary hover:underline",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "h-3.5 w-3.5" }),
							" ",
							guide.vet_phone
						]
					}),
					guide.vet_address && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-muted-foreground",
						children: guide.vet_address
					}),
					!guide.vet_name && !guide.vet_phone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-muted-foreground italic",
						children: "Aucun vétérinaire renseigné dans le guide."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted-foreground mt-2",
						children: [
							"En cas d'urgence animale, appelez d'abord le vétérinaire puis contactez ",
							ownerName,
							"."
						]
					}),
					conversationId && notifyBox("animal")
				]
			})
		},
		{
			icon: House,
			label: "Problème avec le logement",
			color: "text-blue-600",
			content: guide && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2 text-sm",
				children: [
					guide.plumber_phone && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "🔧 Plombier :" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: `tel:${guide.plumber_phone}`,
							className: "text-primary hover:underline",
							children: guide.plumber_phone
						})]
					}),
					guide.electrician_phone && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "⚡ Électricien :" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: `tel:${guide.electrician_phone}`,
							className: "text-primary hover:underline",
							children: guide.electrician_phone
						})]
					}),
					(guide.emergency_contact_name || guide.emergency_contact_phone) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							"📞 ",
							guide.emergency_contact_name || "Contact d'urgence",
							" :"
						] }), guide.emergency_contact_phone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: `tel:${guide.emergency_contact_phone}`,
							className: "text-primary hover:underline",
							children: guide.emergency_contact_phone
						})]
					}),
					!guide.plumber_phone && !guide.electrician_phone && !guide.emergency_contact_name && !guide.emergency_contact_phone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-muted-foreground italic",
						children: "Aucun contact d'urgence renseigné."
					}),
					conversationId && notifyBox("logement")
				]
			})
		},
		{
			icon: TriangleAlert,
			label: "Urgence",
			color: "text-destructive",
			content: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-medium",
						children: ["Appelez immédiatement ", ownerName]
					}),
					guide?.emergency_contact_phone && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: `tel:${guide.emergency_contact_phone}`,
						className: "flex items-center gap-2 text-destructive font-medium hover:underline",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "h-4 w-4" }),
							" ",
							guide.emergency_contact_phone
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "En cas d'urgence grave (incendie, accident), appelez d'abord les secours (15, 18 ou 112)."
					}),
					conversationId && notifyBox("urgence")
				]
			})
		},
		{
			icon: Zap,
			label: "Trouver un gardien d'urgence",
			color: "text-amber-600",
			content: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-muted-foreground",
						children: "Besoin d'un remplaçant rapidement ? Le réseau de gardiens d'urgence est à venir : une alerte prioritaire pourra alors être envoyée aux gardiens d'urgence éligibles dans un rayon de 35 km."
					}),
					sitId && sitCity && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: alerted ? "outline" : "default",
						className: "gap-1.5 w-full",
						disabled: alerting || alerted,
						onClick: handleAlertEmergencySitters,
						children: alerting ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-3.5 w-3.5 animate-spin" }), " Envoi en cours…"] }) : alerted ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-3.5 w-3.5 text-green-500" }), " Gardiens alertés ✓"] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "h-3.5 w-3.5" }), " Alerter les gardiens d'urgence à proximité"] })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/search?emergency=true",
						onClick: () => setOpen(false),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							variant: "outline",
							className: "gap-1.5 w-full",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "h-3.5 w-3.5" }), " Rechercher manuellement"]
						})
					})
				]
			})
		}
	];
	const [activeOption, setActiveOption] = (0, import_react.useState)(null);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
		variant: "outline",
		size: "sm",
		className: "gap-1.5 border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive",
		onClick: () => {
			setOpen(true);
			setActiveOption(null);
			setAlerted(false);
		},
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-3.5 w-3.5" }), "Besoin d'aide"]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange: setOpen,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-w-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
				className: "font-heading",
				children: "Besoin d'aide ?"
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-2",
				children: options.map((opt, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => setActiveOption(activeOption === i ? null : i),
					className: `w-full flex items-center gap-3 p-3 rounded-lg border transition-colors text-left ${activeOption === i ? "border-primary bg-primary/5" : "border-border hover:bg-accent/50"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(opt.icon, { className: `h-5 w-5 ${opt.color}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-medium text-sm",
						children: opt.label
					})]
				}), activeOption === i && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-2 ml-8 p-3 bg-accent/30 rounded-lg",
					children: opt.content
				})] }, i))
			})]
		})
	})] });
};
var MISSION_BADGES = [
	{
		key: "coup_de_main_en_or",
		label: "Coup de main en or",
		description: "Travail impeccable, sérieux",
		icon: Star,
		bgColor: "bg-warning-soft",
		borderColor: "border-warning-border",
		iconColor: "text-warning",
		selectedBg: "bg-warning/15"
	},
	{
		key: "super_voisin",
		label: "Personne en or",
		description: "Sympa, ponctuel, agréable",
		icon: Heart,
		bgColor: "bg-success-soft",
		borderColor: "border-success-border",
		iconColor: "text-success",
		selectedBg: "bg-success-soft/80"
	},
	{
		key: "on_remet_ca",
		label: "On remet ça",
		description: "On veut retravailler ensemble",
		icon: RotateCcw,
		bgColor: "bg-info-soft",
		borderColor: "border-info-border",
		iconColor: "text-info",
		selectedBg: "bg-info-soft/80"
	}
];
var MissionFeedbackModal = ({ open, onOpenChange, missionId, receiverId, receiverName, onSubmitted }) => {
	const { user } = useAuth();
	const { toast } = useToast();
	const [positive, setPositive] = (0, import_react.useState)(null);
	const [selectedBadge, setSelectedBadge] = (0, import_react.useState)(null);
	const [comment, setComment] = (0, import_react.useState)("");
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const handleSubmit = async () => {
		if (!user || positive === null) return;
		setSubmitting(true);
		const { error } = await supabase.from("mission_feedbacks").insert({
			mission_id: missionId,
			giver_id: user.id,
			receiver_id: receiverId,
			positive,
			badge_key: selectedBadge,
			comment: comment.trim() || null
		});
		setSubmitting(false);
		if (error) if (error.code === "23505") toast({
			title: "Retour déjà envoyé",
			description: "Vous avez déjà donné votre retour pour cette mission."
		});
		else {
			toast({
				variant: "destructive",
				title: "Erreur",
				description: "Impossible d'envoyer votre retour."
			});
			return;
		}
		else toast({ title: "Merci pour votre retour !" });
		onOpenChange(false);
		onSubmitted();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-w-md",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
				className: "font-heading text-lg",
				children: "Comment ça s'est passé ?"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted-foreground",
				children: [
					"Votre retour aide les gens du coin à se faire confiance. Avec ",
					receiverName,
					", c'était comment ?"
				]
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-6 mt-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-medium mb-3",
						children: "Ça s'est bien passé ?"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => setPositive(true),
							className: `flex-1 flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${positive === true ? "border-primary bg-primary/5 shadow-sm" : "border-border hover:border-primary/30"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThumbsUp, { className: `h-8 w-8 ${positive === true ? "text-primary" : "text-muted-foreground"}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm font-medium",
								children: "Oui"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => setPositive(false),
							className: `flex-1 flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${positive === false ? "border-destructive bg-destructive/5 shadow-sm" : "border-border hover:border-destructive/30"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThumbsDown, { className: `h-8 w-8 ${positive === false ? "text-destructive" : "text-muted-foreground"}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm font-medium",
								children: "Non"
							})]
						})]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm font-medium mb-1",
							children: ["Attribuer un écusson ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted-foreground font-normal",
								children: "(optionnel)"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground mb-3",
							children: "1 écusson max"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-2",
							children: MISSION_BADGES.map((badge) => {
								const Icon = badge.icon;
								const isSelected = selectedBadge === badge.key;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => setSelectedBadge(isSelected ? null : badge.key),
									className: `w-full flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left ${isSelected ? `${badge.selectedBg} ${badge.borderColor} shadow-sm` : `${badge.bgColor} border-transparent hover:${badge.borderColor}`}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: `w-10 h-10 rounded-lg flex items-center justify-center ${isSelected ? badge.selectedBg : badge.bgColor}`,
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: `h-5 w-5 ${badge.iconColor}` })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm font-semibold",
												children: badge.label
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-muted-foreground",
												children: badge.description
											})]
										}),
										isSelected && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "w-5 h-5 rounded-full bg-primary flex items-center justify-center shrink-0",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
												className: "h-3 w-3 text-primary-foreground",
												fill: "none",
												viewBox: "0 0 24 24",
												stroke: "currentColor",
												strokeWidth: 3,
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
													strokeLinecap: "round",
													strokeLinejoin: "round",
													d: "M5 13l4 4L19 7"
												})
											})
										})
									]
								}, badge.key);
							})
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm font-medium mb-1.5",
							children: ["Un mot sur cette entraide ? ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted-foreground font-normal",
								children: "(optionnel)"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							placeholder: "Ex : Très sympa, chien bien promené, merci !",
							value: comment,
							onChange: (e) => setComment(e.target.value.slice(0, 100)),
							maxLength: 100,
							className: "min-h-[60px]"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground mt-1 text-right",
							children: [comment.length, "/100"]
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: handleSubmit,
						disabled: positive === null || submitting,
						className: "w-full",
						children: submitting ? "Envoi..." : "Envoyer mon retour"
					})
				]
			})]
		})
	});
};
/**
* Lot Z : bandeau de garde d'une conversation.
*
* Avant ce lot, « Garde en cours » et « Garde terminée · Laisser un avis »
* ne lisaient que le statut de l'annonce : chaque candidat non retenu voyait
* le bandeau de la garde d'un autre et un lien vers /review qui le refusait.
* Désormais le bandeau exige que la candidature de cette conversation soit
* acceptée, et l'avis suit isSitReviewable (garde terminée, ou archivée après
* sa date de fin).
*/
function conversationSitBanner(input, now = /* @__PURE__ */ new Date()) {
	if (input.applicationStatus !== "accepted") return null;
	if (input.sitStatus === "in_progress") return "in_progress";
	if (isSitReviewable({
		status: input.sitStatus,
		end_date: input.sitEndDate
	}, now)) return "reviewable";
	return null;
}
/**
* Lot Z : chemin unique pour retenir ou décliner une proposition d'aide
* depuis la messagerie (bandeau « Choisir », boutons « Accepter l'échange »
* et « Décliner » de l'en-tête de conversation).
*
* - Retenir : RPC accept_mission_response (réponse acceptée, besoin en cours,
*   autres propositions déclinées sauf pour un projet participatif,
*   conversation et message système), puis notify-mission-event
*   (mission_accepted pour la personne retenue, mission_declined pour les
*   personnes écartées par la cascade).
* - Décliner : la politique « Mission owner can update response status »
*   autorise l'auteur à passer une proposition pending en declined, puis
*   notify-mission-event (mission_declined).
*
* Le navigateur n'écrit jamais de notification pour une autre personne :
* la RLS de notifications (auth.uid() = user_id) la refuserait sans bruit.
* La fonction edge crée la notification, l'email et le push.
*/
var notify = (body) => {
	supabase.functions.invoke("notify-mission-event", { body }).catch(() => {});
};
/** Les identifiants écartés renvoyés par accept_mission_response. */
function declinedIdsFrom(result) {
	const ids = result?.declined_responder_ids;
	return Array.isArray(ids) ? ids.filter((x) => typeof x === "string") : [];
}
async function chooseMissionResponse(input) {
	const { data, error } = await supabase.rpc("accept_mission_response", {
		p_response_id: input.responseId,
		p_decline_others: input.declineOthers
	});
	if (error) return {
		ok: false,
		reason: /response_not_pending/.test(error.message ?? "") ? "not_pending" : "error",
		message: error.message
	};
	const conversationId = (data ?? {}).conversation_id ?? null;
	const declinedIds = declinedIdsFrom(data);
	notify({
		event_type: "mission_accepted",
		mission_id: input.missionId,
		actor_id: input.actorId,
		target_ids: [input.responderId],
		metadata: { conversation_id: conversationId }
	});
	if (declinedIds.length > 0) notify({
		event_type: "mission_declined",
		mission_id: input.missionId,
		actor_id: input.actorId,
		target_ids: declinedIds
	});
	return {
		ok: true,
		conversationId,
		declinedIds
	};
}
async function declineMissionResponse(input) {
	const { data, error } = await supabase.from("small_mission_responses").update({ status: "declined" }).eq("id", input.responseId).eq("status", "pending").select("id");
	if (error) return {
		ok: false,
		reason: "error",
		message: error.message
	};
	if (!data || data.length === 0) return {
		ok: false,
		reason: "not_pending"
	};
	notify({
		event_type: "mission_declined",
		mission_id: input.missionId,
		actor_id: input.actorId,
		target_ids: [input.responderId]
	});
	return {
		ok: true,
		conversationId: null,
		declinedIds: [input.responderId]
	};
}
/**
* Helper partagé pour les badges de statut de candidature dans la messagerie.
* Tous les styles utilisent les tokens sémantiques (warning/info/primary/muted).
*/
var appStatusBadge = {
	pending: {
		label: "En attente",
		className: "bg-warning-soft text-warning-foreground"
	},
	viewed: {
		label: "En attente",
		className: "bg-warning-soft text-warning-foreground"
	},
	discussing: {
		label: "En discussion",
		className: "bg-info-soft text-info-foreground"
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
		label: "Déclinée",
		className: "bg-muted text-muted-foreground"
	}
};
/**
* Carte contextuelle au-dessus de chaque conversation.
* Affichée après ConversationHeader. Affiche un rappel visuel + CTA selon contexte :
*  - sit_application : récap annonce + bouton "Voir l'annonce"
*  - sitter_inquiry  : badge "Demande de disponibilité" + CTA proprio "Créer mon annonce"
*  - mission_help    : carte mission compacte (déjà gérée dans ConversationHeader)
*  - owner_pitch     : alerte "Contact spontané"
*/
var ContextHeaderCard = ({ contextType, isOwner, otherFirstName, otherUserId }) => {
	const [ownerHasPublishedSit, setOwnerHasPublishedSit] = (0, import_react.useState)(null);
	if (!contextType) return null;
	if (contextType === "sit_application") return null;
	if (contextType === "mission_help") return null;
	const safeName = (otherFirstName ?? "").trim();
	if (contextType === "sitter_inquiry") {
		const sitterName = safeName || "ce gardien";
		const ownerName = safeName || "ce propriétaire";
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "px-3 py-2 md:px-4 md:py-3 bg-background border-b border-dashed border-border",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex justify-center",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-heading italic text-[12.5px] text-muted-foreground text-center max-w-[80%] leading-relaxed",
					children: isOwner ? ownerHasPublishedSit === null ? `Échangez avec ${sitterName} avant d'aller plus loin.` : ownerHasPublishedSit > 0 ? `Vous avez une annonce publiée : proposez-la à ${sitterName}.` : `Pour aller plus loin avec ${sitterName}, publiez votre annonce.` : `${ownerName === "ce propriétaire" ? "Ce propriétaire" : ownerName} vous a contacté en amont d'une éventuelle annonce.`
				})
			}), isOwner && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-2 flex justify-center",
				children: [otherUserId && ownerHasPublishedSit !== 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InviteToMySitButton, {
					sitter: {
						id: otherUserId,
						first_name: safeName || null
					},
					label: "Proposer mon annonce",
					className: "border-border text-foreground hover:bg-accent",
					hideIfNoSits: true,
					onPublishedSitsResolved: (c) => setOwnerHasPublishedSit(c)
				}), (!otherUserId || ownerHasPublishedSit === 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					size: "sm",
					variant: "outline",
					className: "gap-1.5 h-8 border-border text-foreground hover:bg-accent",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/sits/new",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-3.5 w-3.5" }), " Créer mon annonce"]
					})
				})]
			})]
		});
	}
	if (contextType === "helper_inquiry") {
		const memberName = safeName || "ce membre";
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "px-3 py-2 md:px-4 md:py-3 bg-info-soft border-t border-info-border",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Compass, { className: "h-4 w-4 text-info shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 min-w-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium text-info",
							children: "Demande d'entraide"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-info/80 mt-0.5",
							children: isOwner ? `Vous avez sollicité ${memberName} pour un futur coup de main.` : `${memberName === "ce membre" ? "Un membre du coin" : memberName} vous sollicite pour un futur coup de main.`
						}),
						isOwner && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							size: "sm",
							variant: "outline",
							className: "gap-1.5 h-8 mt-2 border-info-border text-info hover:bg-info-soft",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/petites-missions/creer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-3.5 w-3.5" }), " Créer une mission"]
							})
						})
					]
				})]
			})
		});
	}
	if (contextType === "owner_pitch") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "px-3 py-2 md:px-4 md:py-3 bg-warning-soft border-t border-warning-border",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-start gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4 text-warning shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-medium text-warning-foreground",
					children: "Contact spontané"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-warning-foreground/80 mt-0.5",
					children: isOwner ? `${safeName || "Un gardien"} vous propose ses services, sans annonce active de votre part.` : `Vous proposez vos services à ${safeName || "ce propriétaire"} sans annonce active. Allez à l'essentiel.`
				})]
			})]
		})
	});
	return null;
};
var capitalize$1 = (s) => {
	if (!s) return "";
	return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
};
var formatShortDate = (d) => {
	try {
		return format(new Date(d), "d MMM", { locale: fr });
	} catch {
		return d;
	}
};
/** Lot CONV1 : « Sylvie gardera votre maison du 3 octobre 2027 au 15 octobre 2027. La garde est alors confirmée. » */
var acceptDatesSentence = (name, start, end) => {
	const long = (d) => {
		if (!d) return "";
		try {
			return format(/* @__PURE__ */ new Date(`${d.slice(0, 10)}T12:00:00`), "d MMMM yyyy", { locale: fr });
		} catch {
			return "";
		}
	};
	const a = long(start);
	const b = long(end);
	return `${name} gardera votre maison${a && b ? ` du ${a} au ${b}` : ""}. La garde est alors confirmée.`;
};
/** Lot CONV1 : « Un message préviendra Eliane et Roselyne que vous avez choisi une autre personne. » */
var otherCandidatesSentence = (names) => otherCandidatesNotice(names);
var ConversationHeader = ({ conv, userId, userRole, isMobile, onBack, onArchive, onActionDone, onBlock, otherUserRating, isFounder, isEmergencySitter, contextType, contextSit, otherCity, otherUserId }) => {
	const navigate = useNavigate$1();
	const [reportOpen, setReportOpen] = (0, import_react.useState)(false);
	const [reportReason, setReportReason] = (0, import_react.useState)("");
	const [reportDetails, setReportDetails] = (0, import_react.useState)("");
	const [reportSending, setReportSending] = (0, import_react.useState)(false);
	const [blockOpen, setBlockOpen] = (0, import_react.useState)(false);
	const [blockSending, setBlockSending] = (0, import_react.useState)(false);
	const [missionData, setMissionData] = (0, import_react.useState)(null);
	const [responseData, setResponseData] = (0, import_react.useState)(null);
	const [feedbackOpen, setFeedbackOpen] = (0, import_react.useState)(false);
	const [hasFeedback, setHasFeedback] = (0, import_react.useState)(false);
	const isOwner = conv.owner_id === userId;
	const isPendingApp = isOpenApplicationStatus(conv.application_status);
	const isConfirmed = conv.sit?.status === "confirmed";
	const sitBanner = conversationSitBanner({
		sitStatus: conv.sit?.status,
		sitEndDate: conv.sit?.end_date,
		applicationStatus: conv.application_status
	});
	const isInProgress = sitBanner === "in_progress";
	const isCompleted = sitBanner === "reviewable";
	const isSmallMission = !!conv.small_mission_id;
	const sitterName = capitalize$1(conv.other_user?.first_name) || "le gardien";
	const appBadge = conv.application_status ? appStatusBadge[conv.application_status] : null;
	(0, import_react.useEffect)(() => {
		if (!isOwner || !conv.sit_id) return;
		const sitId = conv.sit_id;
		(async () => {
			const { data, error } = await supabase.rpc("mark_sit_applications_viewed", { p_sit_id: sitId });
			if (error) {
				logger.error("mark_sit_applications_viewed failed", {
					sitId,
					code: error.code,
					message: error.message
				});
				return;
			}
			logger.info("mark_sit_applications_viewed ok", {
				sitId,
				updated: data
			});
		})();
	}, [isOwner, conv.sit_id]);
	const isInitiator = responseData?.responder_id === userId;
	const isRecipient = missionData?.user_id === userId;
	(0, import_react.useEffect)(() => {
		const missionId = conv.small_mission_id;
		if (!missionId) return;
		const load = async () => {
			const [{ data: mission }, { data: response }] = await Promise.all([supabase.from("small_missions").select("id, title, exchange_offer, date_needed, user_id, status, close_reason, category").eq("id", missionId).single(), supabase.from("small_mission_responses").select("id, status, responder_id, conversation_id").eq("mission_id", missionId).eq("conversation_id", conv.id).maybeSingle()]);
			setMissionData(mission);
			setResponseData(response);
		};
		load();
		const channel = supabase.channel(`response-${conv.id}`).on("postgres_changes", {
			event: "UPDATE",
			schema: "public",
			table: "small_mission_responses",
			filter: `conversation_id=eq.${conv.id}`
		}, (payload) => setResponseData(payload.new)).subscribe();
		return () => {
			supabase.removeChannel(channel);
		};
	}, [conv.id, conv.small_mission_id]);
	const [deciding, setDeciding] = (0, import_react.useState)(false);
	const handleAcceptExchange = async () => {
		if (!responseData?.id || !missionData?.id || !userId || deciding) return;
		setDeciding(true);
		const result = await chooseMissionResponse({
			responseId: responseData.id,
			missionId: missionData.id,
			actorId: userId,
			responderId: responseData.responder_id,
			declineOthers: missionData.category !== "projet"
		});
		setDeciding(false);
		if (result.ok === false) {
			toast.error(result.reason === "not_pending" ? "Cette proposition a déjà reçu une réponse." : "Réessayez dans un instant pour accepter l'échange.");
			onActionDone();
			return;
		}
		setResponseData((prev) => ({
			...prev,
			status: "accepted"
		}));
		setMissionData((prev) => prev?.status === "open" ? {
			...prev,
			status: "in_progress"
		} : prev);
		toast.success(`C'est noté, ${capitalize$1(conv.other_user?.first_name) || "cette personne"} vous aide.`);
		onActionDone();
	};
	const handleDeclineExchange = async () => {
		if (!responseData?.id || !missionData?.id || !userId || deciding) return;
		setDeciding(true);
		const result = await declineMissionResponse({
			responseId: responseData.id,
			missionId: missionData.id,
			actorId: userId,
			responderId: responseData.responder_id
		});
		setDeciding(false);
		if (result.ok === false) {
			toast.error(result.reason === "not_pending" ? "Cette proposition a déjà reçu une réponse." : "Réessayez dans un instant pour décliner l'échange.");
			onActionDone();
			return;
		}
		setResponseData((prev) => ({
			...prev,
			status: "declined"
		}));
		onActionDone();
	};
	const [markingDone, setMarkingDone] = (0, import_react.useState)(false);
	const handleMarkDone = async () => {
		if (!missionData?.id || markingDone) return;
		setMarkingDone(true);
		try {
			const { data, error } = await supabase.rpc("mark_mission_done", { p_mission_id: missionData.id });
			if (error) throw error;
			if (!data?.ok) {
				toast.error(data?.reason === "forbidden" ? "L'auteur du besoin et la personne retenue peuvent marquer ce coup de main comme terminé." : data?.reason === "cancelled" ? "Ce besoin est clôturé." : "Réessayez dans un instant pour marquer ce coup de main comme terminé.");
				return;
			}
			setMissionData((prev) => ({
				...prev,
				status: "completed",
				close_reason: data.counted ? "meetup_confirmed" : prev?.close_reason
			}));
			onActionDone();
		} catch {
			toast.error("Réessayez dans un instant pour marquer ce coup de main comme terminé.");
		} finally {
			setMarkingDone(false);
		}
	};
	(0, import_react.useEffect)(() => {
		if (!missionData?.id || !userId) return;
		supabase.from("mission_feedbacks").select("id").eq("mission_id", missionData.id).eq("giver_id", userId).maybeSingle().then(({ data }) => setHasFeedback(!!data));
	}, [missionData?.id, userId]);
	const annonceLinkHref = conv.sit_id ? isOwner ? `/sits/${conv.sit_id}` : `/annonces/${conv.sit_id}` : null;
	const reportedUserId = conv.owner_id === userId ? conv.sitter_id : conv.owner_id;
	const handleReport = async () => {
		if (!userId || !reportReason.trim()) return;
		setReportSending(true);
		const { error } = await supabase.from("reports").insert({
			reporter_id: userId,
			target_type: "user",
			target_id: reportedUserId,
			report_type: "inappropriate",
			reason: reportReason.trim(),
			details: reportDetails.trim().slice(0, 300) || null
		});
		setReportSending(false);
		if (error) {
			toast.error("Une erreur est survenue, réessayez.");
			return;
		}
		toast.success("Signalement envoyé. Notre équipe l'examine.");
		setReportOpen(false);
		setReportReason("");
		setReportDetails("");
	};
	const { acceptApplication, accepting, accordDialog } = useAcceptApplication({
		onAccepted: () => onActionDone(),
		onAccordClosed: () => onActionDone()
	});
	const [acceptConfirmOpen, setAcceptConfirmOpen] = (0, import_react.useState)(false);
	const [declineConfirmOpen, setDeclineConfirmOpen] = (0, import_react.useState)(false);
	const [declining, setDeclining] = (0, import_react.useState)(false);
	const [otherCandidates, setOtherCandidates] = (0, import_react.useState)(null);
	const [undoDeadline, setUndoDeadline] = (0, import_react.useState)(null);
	const [undoOpen, setUndoOpen] = (0, import_react.useState)(false);
	const [undoing, setUndoing] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!isOwner || !conv.sit_id || conv.application_status !== "accepted" || conv.sit?.status !== "confirmed") {
			setUndoDeadline(null);
			return;
		}
		let cancelled = false;
		(async () => {
			const { data, error } = await supabase.rpc("accept_undo_deadline", { p_sit_id: conv.sit_id });
			if (cancelled) return;
			if (error || !data) {
				setUndoDeadline(null);
				return;
			}
			const d = new Date(data);
			setUndoDeadline(d.getTime() > Date.now() ? d : null);
		})();
		return () => {
			cancelled = true;
		};
	}, [
		isOwner,
		conv.sit_id,
		conv.application_status,
		conv.sit?.status
	]);
	(0, import_react.useEffect)(() => {
		if (!undoDeadline) return;
		const ms = undoDeadline.getTime() - Date.now();
		if (ms <= 0) {
			setUndoDeadline(null);
			return;
		}
		const t = window.setTimeout(() => setUndoDeadline(null), ms);
		return () => window.clearTimeout(t);
	}, [undoDeadline]);
	const handleUndoAccept = async () => {
		if (!conv.sit_id) return;
		setUndoing(true);
		const { data: app } = await supabase.from("applications").select("id").eq("sit_id", conv.sit_id).eq("sitter_id", conv.sitter_id).eq("status", "accepted").maybeSingle();
		const { error } = app ? await supabase.rpc("undo_accept_application", { p_application_id: app.id }) : { error: { message: "application_not_found" } };
		setUndoing(false);
		setUndoOpen(false);
		if (error) {
			logger.error("undo_accept_application failed", {
				sitId: conv.sit_id,
				error: error.message
			});
			toast.error(String(error.message || "").includes("undo_too_late") ? "Le délai d'une heure est passé. Écrivez-nous depuis la page Contact." : "Le retour arrière n'a pas abouti. Réessayez dans un instant.");
			setUndoDeadline(null);
			onActionDone();
			return;
		}
		setUndoDeadline(null);
		toast.success("Votre garde est de nouveau ouverte aux candidatures.");
		onActionDone();
	};
	(0, import_react.useEffect)(() => {
		if (!acceptConfirmOpen || !conv.sit_id) return;
		let cancelled = false;
		setOtherCandidates(null);
		(async () => {
			const { data: apps } = await supabase.from("applications").select("sitter_id").eq("sit_id", conv.sit_id).neq("sitter_id", conv.sitter_id).in("status", [...OPEN_APPLICATION_STATUSES$1]);
			const ids = (apps ?? []).map((a) => a.sitter_id).filter(Boolean);
			if (ids.length === 0) {
				if (!cancelled) setOtherCandidates([]);
				return;
			}
			const { data: profs } = await supabase.from("public_profiles").select("id, first_name").in("id", ids);
			const names = ids.map((id) => capitalize$1((profs ?? []).find((p) => p.id === id)?.first_name) || "un candidat");
			if (!cancelled) setOtherCandidates(names);
		})();
		return () => {
			cancelled = true;
		};
	}, [
		acceptConfirmOpen,
		conv.sit_id,
		conv.sitter_id
	]);
	const handleAcceptApplication = async () => {
		if (!conv.sit_id) return;
		const { data: app, error } = await supabase.from("applications").select("id, status").eq("sit_id", conv.sit_id).eq("sitter_id", conv.sitter_id).maybeSingle();
		if (error || !app) {
			logger.error("conversation accept: application lookup failed", {
				sitId: conv.sit_id,
				error: error?.message
			});
			if (error) reportError(error, {
				component: "ConversationHeader",
				sit_id: conv.sit_id
			});
			toast.error("Candidature introuvable. Rechargez la page puis réessayez.");
			setAcceptConfirmOpen(false);
			return;
		}
		const ok = await acceptApplication({
			applicationId: app.id,
			sitId: conv.sit_id,
			sitterId: conv.sitter_id,
			sitterFirstName: conv.other_user?.first_name ?? null
		});
		setAcceptConfirmOpen(false);
		if (!ok) onActionDone();
	};
	const handleDeclineApplication = async () => {
		if (!conv.sit_id) return;
		setDeclining(true);
		const { data: updated, error } = await supabase.from("applications").update({ status: "rejected" }).eq("sit_id", conv.sit_id).eq("sitter_id", conv.sitter_id).in("status", [...OPEN_APPLICATION_STATUSES$1]).select("id");
		setDeclining(false);
		setDeclineConfirmOpen(false);
		if (error) {
			logger.error("conversation decline failed", {
				sitId: conv.sit_id,
				error: error.message
			});
			reportError(error, {
				component: "ConversationHeader",
				sit_id: conv.sit_id
			});
			toast.error("Le déclin n'a pas abouti. Réessayez dans un instant.");
			return;
		}
		if (!updated || updated.length === 0) {
			toast.info("Cette candidature a déjà reçu une réponse.");
			onActionDone();
			return;
		}
		toast.success("Candidature déclinée");
		sendTransactionalEmail({
			templateName: "application-declined",
			recipientUserId: conv.sitter_id,
			idempotencyKey: `app-declined-${updated[0].id}`,
			templateData: { sitTitle: conv.sit?.title ?? "" }
		}).catch(() => {});
		onActionDone();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "border-b border-border bg-card",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start justify-between gap-3 p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3 min-w-0",
					children: [
						isMobile && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onBack,
							className: "p-1 hover:bg-accent rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
							"aria-label": "Retour à la liste des conversations",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
								className: "h-5 w-5",
								"aria-hidden": "true"
							})
						}),
						conv.other_user?.id && isMemberLinkable(conv.other_user) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: sitterProfileHref(conv.other_user.id, "conversation"),
							className: "shrink-0 relative block",
							children: [getMemberAvatarUrl(conv.other_user) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: avatarImageUrl(getMemberAvatarUrl(conv.other_user), 44),
								alt: `Photo de ${getMemberDisplayName(conv.other_user, "utilisateur")}`,
								className: "w-11 h-11 rounded-full object-cover hover:ring-2 hover:ring-primary/50 transition-all"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-11 h-11 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium text-sm hover:ring-2 hover:ring-primary/50 transition-all",
								children: getMemberInitial(conv.other_user)
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProAvatarBadge, {
								status: conv.other_user?.pro_status,
								size: "sm"
							})]
						}) : getMemberAvatarUrl(conv.other_user) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: avatarImageUrl(getMemberAvatarUrl(conv.other_user), 40),
							alt: `Photo de ${getMemberDisplayName(conv.other_user, "utilisateur")}`,
							className: "w-10 h-10 rounded-full object-cover"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-11 h-11 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium text-sm",
							children: getMemberInitial(conv.other_user)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [
										conv.other_user?.id && isMemberLinkable(conv.other_user) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: sitterProfileHref(conv.other_user.id, "conversation"),
											className: "font-semibold text-base hover:text-primary transition-colors capitalize",
											children: capitalize$1(getMemberDisplayName(conv.other_user, "Membre"))
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold text-base capitalize",
											children: capitalize$1(getMemberDisplayName(conv.other_user, "Membre"))
										}),
										appBadge && !isSmallMission && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `${appBadge.className} rounded-full px-2 py-0.5 text-xs shrink-0`,
											children: appBadge.label
										}),
										otherUserRating !== void 0 && otherUserRating > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "flex items-center gap-0.5 text-xs text-muted-foreground ml-1",
											"aria-label": `Note ${otherUserRating.toFixed(1)} sur 5`,
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, {
													className: "h-3 w-3 text-secondary fill-secondary",
													"aria-hidden": "true"
												}),
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													"aria-hidden": "true",
													children: otherUserRating.toFixed(1)
												})
											]
										})
									]
								}),
								isMobile && conv.sit_id && conv.sit?.title && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "md:hidden text-[11px] text-muted-foreground truncate mt-0.5",
									title: conv.sit.title,
									children: [
										conv.sit.title,
										conv.sit?.start_date && `, ${formatShortDate(conv.sit.start_date)}`,
										conv.sit?.start_date && conv.sit?.end_date && ` au ${formatShortDate(conv.sit.end_date)}`,
										conv.sit?.city && `, ${capitalize$1(conv.sit.city)}`
									]
								}),
								conv.other_user?.last_seen_at && conv.other_user?.show_last_seen !== false && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PresenceBadge, {
									lastSeenAt: conv.other_user.last_seen_at,
									variant: "inline"
								})
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1 md:gap-2 shrink-0",
					children: [
						annonceLinkHref && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							size: "sm",
							variant: "outline",
							className: "hidden md:inline-flex gap-1.5 border-primary text-primary hover:bg-primary/5",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: annonceLinkHref,
								children: ["Voir l'annonce ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-3.5 w-3.5" })]
							})
						}),
						annonceLinkHref && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							size: "icon",
							variant: "outline",
							className: "md:hidden h-9 w-9 border-primary text-primary hover:bg-primary/5",
							"data-testid": "conv1-annonce-phone",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: annonceLinkHref,
								"aria-label": "Voir l'annonce",
								title: "Voir l'annonce",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, {
									className: "h-4 w-4",
									"aria-hidden": "true"
								})
							})
						}),
						isOwner && isPendingApp && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							className: "gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground",
							onClick: () => setAcceptConfirmOpen(true),
							disabled: accepting,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-3.5 w-3.5" }),
								" ",
								`Choisir ${sitterName}`
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "outline",
							onClick: () => setDeclineConfirmOpen(true),
							disabled: declining,
							children: "Décliner"
						})] }),
						isOwner && undoDeadline && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "outline",
							onClick: () => setUndoOpen(true),
							disabled: undoing,
							"data-testid": "annul2-undo",
							children: "Revenir sur mon choix"
						}),
						isConfirmed && conv.sit?.property_id && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							size: "sm",
							variant: "outline",
							className: "gap-1.5",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: `/house-guide/${conv.sit.property_id}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(House, { className: "h-3.5 w-3.5" }), " Guide"]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setReportOpen(true),
							className: "hidden md:inline-flex p-2 rounded-lg hover:bg-accent text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
							"aria-label": `Signaler ${sitterName}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flag, {
								className: "h-4 w-4",
								"aria-hidden": "true"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setBlockOpen(true),
							className: "hidden md:inline-flex p-2 rounded-lg hover:bg-accent text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
							"aria-label": `Bloquer ${sitterName}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ban, {
								className: "h-4 w-4",
								"aria-hidden": "true"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onArchive,
							className: "hidden md:inline-flex p-2 rounded-lg hover:bg-accent text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
							"aria-label": "Archiver cette conversation",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Archive, {
								className: "h-4 w-4",
								"aria-hidden": "true"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenu, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuTrigger, {
							asChild: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "md:hidden p-3 rounded-lg hover:bg-accent text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
								"aria-label": "Plus d'actions",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ellipsis, {
									className: "h-5 w-5",
									"aria-hidden": "true"
								})
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuContent, {
							align: "end",
							className: "w-52",
							children: [
								annonceLinkHref && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuItem, {
									onClick: () => navigate(annonceLinkHref),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-4 w-4 mr-2" }), " Voir l'annonce"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuSeparator, {})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuItem, {
									onClick: onArchive,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Archive, { className: "h-4 w-4 mr-2" }), " Archiver"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuItem, {
									onClick: () => setReportOpen(true),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flag, { className: "h-4 w-4 mr-2" }), " Signaler"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuItem, {
									onClick: () => setBlockOpen(true),
									className: "text-destructive focus:text-destructive",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ban, { className: "h-4 w-4 mr-2" }), " Bloquer"]
								})
							]
						})] })
					]
				})]
			}),
			conv.sit_id && conv.sit?.title && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "hidden md:block px-4 py-2 border-t border-border/50 bg-accent/30",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-medium text-foreground truncate",
					title: conv.sit.title,
					children: conv.sit.title
				}), (conv.sit?.start_date || conv.sit?.city) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground mt-0.5",
					children: [conv.sit?.start_date && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "flex items-center gap-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "h-3 w-3" }),
							formatShortDate(conv.sit.start_date),
							conv.sit?.end_date && ` → ${formatShortDate(conv.sit.end_date)}`
						]
					}), conv.sit?.city && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "flex items-center gap-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-3 w-3" }),
							" ",
							capitalize$1(conv.sit.city)
						]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContextHeaderCard, {
				contextType: conv.context_type ?? null,
				isOwner,
				sit: conv.sit ? {
					...conv.sit,
					id: conv.sit_id || void 0
				} : null,
				otherFirstName: conv.other_user?.first_name,
				otherCity: conv.other_user?.city ?? null,
				otherUserId: conv.other_user?.id ?? null
			}),
			isSmallMission && missionData && responseData && responseData.status === "pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-4 py-3 bg-muted/50 border-t border-border",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground mb-0.5",
						children: "Mission"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-medium text-foreground",
						children: missionData.title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground mt-0.5",
						children: [missionData.date_needed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex items-center gap-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "h-3 w-3" }),
								" ",
								formatShortDate(missionData.date_needed)
							]
						}), conv.small_mission?.city && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex items-center gap-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-3 w-3" }),
								" ",
								capitalize$1(conv.small_mission.city)
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted-foreground mt-1 mb-2",
						children: ["En échange : ", missionData.exchange_offer]
					}),
					isRecipient && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							onClick: handleAcceptExchange,
							disabled: deciding,
							children: "Accepter l'échange"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "outline",
							onClick: handleDeclineExchange,
							disabled: deciding,
							children: "Décliner"
						})]
					}),
					isInitiator && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground italic",
						children: "En attente de réponse…"
					})
				]
			}),
			isSmallMission && missionData && responseData && responseData.status === "accepted" && missionData.status !== "completed" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-4 py-2 bg-success-soft border-t border-success-border flex items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheckBig, { className: "text-success w-4 h-4 shrink-0" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-sm text-success-foreground font-medium",
						children: "Échange accepté"
					}),
					missionData.date_needed && (daysFromToday(missionData.date_needed) ?? 1) <= 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "outline",
						className: "ml-auto border-success-border text-success-foreground hover:bg-success-soft",
						onClick: handleMarkDone,
						disabled: markingDone,
						children: "Marquer comme terminé"
					})
				]
			}),
			isSmallMission && missionData && responseData && responseData.status === "declined" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-4 py-2 bg-muted border-t border-border flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "text-muted-foreground w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-sm text-muted-foreground",
					children: "Échange décliné"
				})]
			}),
			isSmallMission && missionData && responseData && responseData.status === "accepted" && missionData.status === "completed" && missionData.close_reason !== "meetup_not_happened" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-4 py-2 bg-primary/5 border-t border-primary/20 flex items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheckBig, { className: "text-primary w-4 h-4 shrink-0" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-sm text-primary font-medium",
						children: "Échange terminé"
					}),
					hasFeedback ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "ml-auto text-xs text-muted-foreground flex items-center gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-3.5 w-3.5 text-primary" }), " Avis envoyé"]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "ghost",
						className: "ml-auto text-primary hover:bg-primary/10",
						onClick: () => setFeedbackOpen(true),
						children: "Laisser un avis →"
					})
				]
			}),
			isSmallMission && !responseData && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-4 py-2 border-t border-border/50 bg-accent/30",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground mb-0.5",
						children: "Entraide"
					}),
					missionData?.title && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-medium text-foreground truncate",
						title: missionData.title,
						children: missionData.title
					}),
					(missionData?.date_needed || conv.small_mission?.city) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground mt-0.5",
						children: [missionData?.date_needed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex items-center gap-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "h-3 w-3" }),
								" ",
								formatShortDate(missionData.date_needed)
							]
						}), conv.small_mission?.city && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex items-center gap-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-3 w-3" }),
								" ",
								capitalize$1(conv.small_mission.city)
							]
						})]
					})
				]
			}),
			isInProgress && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-primary/5 border-t border-primary/20 px-4 py-2.5 flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 text-sm text-primary font-medium animate-pulse",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4" }), " Garde en cours"]
				}), conv.sit?.property_id && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HelpButton, {
					propertyId: conv.sit.property_id,
					ownerId: conv.owner_id,
					ownerName: capitalize$1(conv.other_user?.first_name) || "le propriétaire",
					sitId: conv.sit_id || void 0,
					sitCity: conv.sit?.city || void 0,
					conversationId: conv.id,
					isOwner
				})]
			}),
			isCompleted && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-accent border-t border-border px-4 py-2.5 flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 text-sm font-medium",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4 text-muted-foreground" }), " Garde terminée"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: `/review/${conv.sit_id}`,
					className: "text-xs font-medium text-primary hover:underline flex items-center gap-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "h-3.5 w-3.5" }), " Laisser un avis"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: reportOpen,
				onOpenChange: setReportOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "sm:max-w-md",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Signaler ce membre" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Décrivez en quelques mots la raison du signalement. Notre équipe l'examine." })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
								placeholder: "Décrivez le problème en quelques mots",
								"aria-label": "Motif du signalement",
								value: reportReason,
								onChange: (e) => setReportReason(e.target.value.slice(0, 300)),
								maxLength: 300,
								className: "min-h-[100px]"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground text-right",
								"aria-live": "polite",
								children: [reportReason.length, "/300"]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2 rounded-lg border border-border bg-accent/40 p-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-sm font-medium block",
									children: "Expliquez ce qui se passe (recommandé)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
									placeholder: "Décrivez ce qui vous a semblé suspect ou inapproprié",
									"aria-label": "Détails du signalement",
									value: reportDetails,
									onChange: (e) => setReportDetails(e.target.value.slice(0, 300)),
									maxLength: 300,
									className: "min-h-[80px]"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted-foreground text-right",
									"aria-live": "polite",
									children: [reportDetails.length, "/300"]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							onClick: () => setReportOpen(false),
							children: "Annuler"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							onClick: handleReport,
							disabled: reportSending || !reportReason.trim(),
							children: "Envoyer le signalement"
						})] })
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: blockOpen,
				onOpenChange: setBlockOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "sm:max-w-md",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, { children: [
						"Bloquer ",
						capitalize$1(getMemberDisplayName(conv.other_user, "Membre")),
						" ?"
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Cette personne ne pourra plus vous envoyer de messages et n'apparaîtra plus dans vos conversations." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						onClick: () => setBlockOpen(false),
						children: "Annuler"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "destructive",
						disabled: blockSending,
						onClick: async () => {
							if (!userId || !reportedUserId) return;
							setBlockSending(true);
							const { error } = await supabase.from("blocked_users").insert({
								blocker_id: userId,
								blocked_id: reportedUserId
							});
							setBlockSending(false);
							if (error) {
								if (error.code === "23505") toast.info("Ce membre est déjà bloqué");
								else toast.error("Erreur, réessayez.");
								setBlockOpen(false);
								return;
							}
							toast.success(`${capitalize$1(getMemberDisplayName(conv.other_user, "Membre"))} a été bloqué(e)`);
							setBlockOpen(false);
							onBlock?.();
						},
						children: blockSending ? "…" : "Bloquer"
					})] })]
				})
			}),
			isSmallMission && missionData && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MissionFeedbackModal, {
				open: feedbackOpen,
				onOpenChange: setFeedbackOpen,
				missionId: missionData.id,
				receiverId: conv.other_user?.id || (isOwner ? conv.sitter_id : conv.owner_id),
				receiverName: capitalize$1(conv.other_user?.first_name) || "ce membre",
				onSubmitted: () => {
					setHasFeedback(true);
					onActionDone();
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: acceptConfirmOpen,
				onOpenChange: (o) => !accepting && setAcceptConfirmOpen(o),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-w-md",
					"data-testid": "conv1-accept-dialog",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
						className: "font-heading",
						children: `Choisir ${sitterName} pour votre garde ?`
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2 text-sm text-muted-foreground",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "m-0",
									children: acceptDatesSentence(sitterName, conv.sit?.start_date, conv.sit?.end_date)
								}),
								otherCandidates && otherCandidates.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "m-0",
									children: otherCandidatesSentence(otherCandidates)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "m-0",
									children: ACCEPT_UNDO_LINE
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "m-0",
									children: "Prenez le temps d'échanger d'abord si vous le souhaitez : un message, un appel ou une rencontre."
								})
							]
						})
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, {
						className: "gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							onClick: () => setAcceptConfirmOpen(false),
							disabled: accepting,
							children: "Échanger d'abord"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							onClick: handleAcceptApplication,
							disabled: accepting || otherCandidates === null,
							children: [accepting ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : null, `Choisir ${sitterName}`]
						})]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: undoOpen,
				onOpenChange: (o) => !undoing && setUndoOpen(o),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-w-md",
					"data-testid": "annul2-undo-dialog",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
						className: "font-heading",
						children: "Revenir sur votre choix ?"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: `Votre garde redevient ouverte aux candidatures. ${sitterName} et les autres candidats retrouvent leur candidature en attente, un message les prévient. Possible jusqu'à ${undoDeadline ? format(undoDeadline, "HH'h'mm", { locale: fr }) : ""}.` })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, {
						className: "gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							onClick: () => setUndoOpen(false),
							disabled: undoing,
							children: "Garder mon choix"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							onClick: handleUndoAccept,
							disabled: undoing,
							children: [undoing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : null, "Revenir sur mon choix"]
						})]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: declineConfirmOpen,
				onOpenChange: (o) => !declining && setDeclineConfirmOpen(o),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-w-md",
					"data-testid": "conv1-decline-dialog",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
						className: "font-heading",
						children: `Décliner la candidature de ${sitterName} ?`
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: `${sitterName} recevra un message qui l'en informe.` })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, {
						className: "gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							onClick: () => setDeclineConfirmOpen(false),
							disabled: declining,
							children: "Garder la candidature"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: "destructive",
							onClick: handleDeclineApplication,
							disabled: declining,
							children: [declining ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : null, "Décliner"]
						})]
					})]
				})
			}),
			accordDialog
		]
	});
};
/**
* Bandeau « Choisir {prénom} » dans une conversation liée à un besoin ouvert.
* Visible seulement pour l'auteur du besoin, tant que la réponse de l'autre
* personne est en attente. Même chemin que la page du besoin : accept_mission_response
* puis notify-mission-event (lot Z, src/lib/missionResponseDecision.ts).
*/
var MissionChooseBanner = ({ missionId, userId, otherUserId, otherFirstName, onChosen }) => {
	const [state, setState] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const name = capitalizeFirstName(otherFirstName) || "cette personne";
	(0, import_react.useEffect)(() => {
		let active = true;
		setState(null);
		const load = async () => {
			const { data: mission } = await supabase.from("small_missions").select("id, title, status, user_id, category").eq("id", missionId).maybeSingle();
			if (!active || !mission || mission.user_id !== userId || mission.status !== "open") return;
			const { data: response } = await supabase.from("small_mission_responses").select("id, status").eq("mission_id", missionId).eq("responder_id", otherUserId).maybeSingle();
			if (!active || !response || response.status !== "pending") return;
			setState({
				responseId: response.id,
				title: mission.title,
				isProjet: mission.category === "projet"
			});
		};
		load();
		return () => {
			active = false;
		};
	}, [
		missionId,
		userId,
		otherUserId
	]);
	if (!state) return null;
	const choose = async () => {
		setBusy(true);
		const result = await chooseMissionResponse({
			responseId: state.responseId,
			missionId,
			actorId: userId,
			responderId: otherUserId,
			declineOthers: !state.isProjet
		});
		setBusy(false);
		if (result.ok === false) {
			toast.error("Réessayez dans un instant.");
			return;
		}
		toast.success(`C'est noté, ${name} vous aide.`);
		setState(null);
		onChosen?.();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-4 mt-3 flex flex-col gap-3 rounded-lg border border-primary/30 bg-primary/5 p-4 sm:flex-row sm:items-center sm:justify-between",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-foreground",
			children: chooseBannerText(otherFirstName, state.title)
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialog, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTrigger, {
			asChild: true,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				className: "shrink-0 rounded-full min-h-11",
				disabled: busy,
				children: ["Choisir ", name]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogTitle, { children: [
			"Choisir ",
			name,
			" ?"
		] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, { children: state.isProjet ? "Votre projet passe en cours et les candidatures se ferment. Vous pouvez les rouvrir à tout moment." : "Votre besoin passe en cours et les autres réponses sont écartées." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, { children: "Annuler" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogAction, {
			onClick: () => void choose(),
			children: ["Choisir ", name]
		})] })] })] })]
	});
};
var DaySeparator = ({ date }) => {
	const d = new Date(date);
	let label;
	if (isToday(d)) label = "Aujourd'hui";
	else if (isYesterday(d)) label = "Hier";
	else label = format(d, "EEEE d MMMM", { locale: fr });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-3 py-5",
		role: "separator",
		"aria-label": label,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flex-1 h-px bg-border/50" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-[10px] uppercase tracking-[0.16em] text-muted-foreground/80 font-semibold select-none",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flex-1 h-px bg-border/50" })
		]
	});
};
/** Lot UX-V1 : état de lecture en toutes lettres à côté des coches (« Lu » / « Envoyé »). */
var ReadStatus = ({ readAt }) => readAt ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
	className: "inline-flex items-center gap-1 text-[10.5px] text-primary/80",
	"data-testid": "read-status",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckCheck, {
		className: "h-3 w-3",
		"aria-hidden": "true"
	}), "Lu"]
}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
	className: "inline-flex items-center gap-1 text-[10.5px] text-muted-foreground",
	"data-testid": "read-status",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
		className: "h-3 w-3",
		"aria-hidden": "true"
	}), "Envoyé"]
});
var systemMessageText = (metadata, readerRole, fallback) => {
	let action = metadata?.action;
	let name = metadata?.actor_name || "";
	const dates = metadata?.dates || "";
	if (!action && fallback) {
		const raw = fallback.trim();
		if (/vous invite.*reconsid[ée]rer/i.test(raw)) action = "reinvited";
		else if (/a rouvert votre candidature/i.test(raw)) action = "reopened";
		else if (/^la garde est confirm[ée]e/i.test(raw) || /^vous avez [ée]t[ée] choisi/i.test(raw)) action = "candidature_acceptee";
		else if (/le guide de la maison est disponible/i.test(raw)) action = "guide_available";
		else if (/le propri[ée]taire a choisi un autre gardien/i.test(raw)) action = "other_sitter_chosen";
		else if (/a choisi une autre personne pour/i.test(raw)) {
			if (readerRole === "gardien") return raw;
			action = "other_person_chosen";
		} else if (/votre candidature a [ée]t[ée] d[ée]clin[ée]e/i.test(raw)) action = "candidature_declinee_owner";
		else if (/^la garde.*a [ée]t[ée] annul[ée]e par/i.test(raw)) action = "garde_annulee_generique";
		else if (/un avis a [ée]t[ée] laiss[ée]/i.test(raw)) action = "review_left";
	}
	if (!action) return fallback;
	return {
		candidature_declinee: {
			proprio: metadata?.actor === "proprio" ? "Vous avez décliné cette candidature." : "Le gardien a retiré sa candidature.",
			gardien: metadata?.actor === "proprio" ? "Votre candidature a été déclinée." : "Vous avez retiré votre candidature."
		},
		candidature_declinee_owner: {
			proprio: "Vous avez décliné cette candidature.",
			gardien: "Votre candidature a été déclinée pour cette garde."
		},
		candidature_acceptee: {
			proprio: `Vous avez confirmé ${name || "ce gardien"} pour cette garde.`,
			gardien: "Votre candidature a été acceptée. La garde est confirmée."
		},
		garde_confirmee: {
			proprio: `Garde confirmée avec ${name}${dates ? ", " + dates : ""}.`,
			gardien: `Garde confirmée avec ${name}${dates ? ", " + dates : ""}.`
		},
		garde_annulee_proprio: {
			proprio: "Vous avez annulé cette garde.",
			gardien: "Le propriétaire a annulé la garde."
		},
		garde_annulee_gardien: {
			proprio: "Le gardien a annulé la garde.",
			gardien: "Vous avez annulé cette garde."
		},
		garde_annulee_generique: {
			proprio: "La garde a été annulée.",
			gardien: "La garde a été annulée."
		},
		candidature_expiree: {
			proprio: "Candidature expirée, sans réponse dans les 48h.",
			gardien: "Candidature expirée, sans réponse dans les 48h."
		},
		garde_en_cours: {
			proprio: `La garde a commencé. ${name || "Le gardien"} est sur place.`,
			gardien: "La garde a commencé. Bon séjour."
		},
		garde_terminee: {
			proprio: "Garde terminée. Pensez à laisser un avis.",
			gardien: "Garde terminée. Pensez à laisser un avis."
		},
		reinvited: {
			proprio: `Vous avez invité ${name || "ce gardien"} à reconsidérer sa candidature.`,
			gardien: "Le propriétaire vous invite à reconsidérer votre candidature."
		},
		reopened: {
			proprio: `Vous avez rouvert la candidature de ${name || "ce gardien"}.`,
			gardien: `${name || "Le propriétaire"} a rouvert votre candidature. Vous pouvez reprendre la discussion.`
		},
		guide_available: {
			proprio: "Vous avez rendu le guide de la maison disponible pour le gardien.",
			gardien: "Le guide de la maison est disponible. Vous y trouverez l'adresse, les codes d'accès, les contacts utiles et toutes les consignes."
		},
		other_sitter_chosen: {
			proprio: "Vous avez choisi un autre gardien pour cette garde.",
			gardien: "Le propriétaire a choisi un autre gardien pour cette garde. Merci pour votre candidature."
		},
		other_person_chosen: {
			proprio: "Vous avez choisi une autre personne pour cette garde. Ce candidat a reçu un message.",
			gardien: ""
		},
		review_left: {
			proprio: "Un avis a été déposé pour cette garde.",
			gardien: "Un avis a été déposé pour cette garde."
		}
	}[action]?.[readerRole] || fallback;
};
var MessageBubble = ({ msg, isMe, readerRole = "gardien", isLastInGroup = true, canSaveToGallery = false, isInGallery = false, savingToGallery = false, onSaveToGallery, videoInviteState }) => {
	const [lightboxOpen, setLightboxOpen] = (0, import_react.useState)(false);
	if (msg.is_system) {
		const text = systemMessageText(msg.metadata, readerRole, msg.content);
		if (!text?.trim()) return null;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex justify-center px-6 py-1",
			role: "status",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-heading italic text-[12.5px] text-muted-foreground text-center max-w-[80%] leading-relaxed",
				children: text
			})
		});
	}
	if (msg.metadata?.kind === "video_call_invite" && msg.metadata?.room_url) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex justify-center px-4 py-1",
		"data-testid": "video-invite-legacy",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "m-0 flex items-center gap-2 text-[13px] text-muted-foreground",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, {
					className: "h-4 w-4",
					"aria-hidden": "true"
				}),
				isMe ? "Vous aviez proposé un appel vidéo" : "Proposition d'appel vidéo",
				" · ",
				format(new Date(msg.created_at), "d MMM", { locale: fr })
			]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `flex flex-col ${isMe ? "items-end" : "items-start"}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: `flex w-full ${isMe ? "justify-end" : "justify-start"}`,
			"data-testid": "message-bubble-row",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: [
					"max-w-[78%] px-4 py-2.5",
					"shadow-[0_1px_2px_hsl(var(--foreground)/0.04)]",
					isMe ? "rounded-[16px] rounded-br-[4px] bg-primary/[0.12] text-foreground" : "rounded-[16px] rounded-bl-[4px] bg-card border border-border text-foreground"
				].join(" "),
				children: [
					msg.photo_url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setLightboxOpen(true),
						className: "block mb-1 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
						"aria-label": "Agrandir la photo partagée",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: storageImageUrl(msg.photo_url, {
								width: 480,
								height: 208,
								resize: "contain"
							}),
							alt: "Photo partagée dans la conversation",
							loading: "lazy",
							className: "max-w-full max-h-52 rounded-lg object-cover hover:opacity-90 transition-opacity cursor-zoom-in"
						})
					}),
					msg.photo_url && canSaveToGallery && (isInGallery ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11.5px] text-muted-foreground mb-1",
						children: "Dans votre galerie"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => onSaveToGallery?.(msg.photo_url),
						disabled: savingToGallery,
						className: "text-[11.5px] text-primary hover:underline disabled:opacity-60 mb-1",
						children: savingToGallery ? "Ajout en cours…" : "Garder dans ma galerie"
					})),
					msg.content && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[14px] whitespace-pre-line break-words leading-[1.5] text-foreground",
						children: msg.content
					}),
					isLastInGroup && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `flex items-center gap-1 mt-1 ${isMe ? "justify-end" : "justify-start"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10.5px] text-muted-foreground",
							children: format(new Date(msg.created_at), "HH:mm")
						}), isMe && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReadStatus, { readAt: msg.read_at })]
					})
				]
			})
		}), msg.metadata?.pricing_flag && !isMe && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PricingRecipientNotice, { className: "mt-1 max-w-[78%]" })]
	}), msg.photo_url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open: lightboxOpen,
		onOpenChange: setLightboxOpen,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-w-3xl p-2 bg-background border-none",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(VisuallyHidden, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Photo partagée" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Aperçu agrandi de la photo échangée dans cette conversation" })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: storageImageUrl(msg.photo_url, {
					width: 1200,
					height: 1200,
					resize: "contain"
				}),
				alt: "Photo partagée en grand",
				className: "w-full h-auto max-h-[80vh] object-contain rounded-lg"
			})]
		})
	})] });
};
/**
* Statut professionnel du membre connecté ('none' par défaut).
* Sert à n'avertir que les membres non déclarés lorsqu'ils mentionnent un tarif.
*/
function useMyProStatus() {
	const { user } = useAuth();
	const [status, setStatus] = (0, import_react.useState)("none");
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		if (!user) {
			setStatus("none");
			return;
		}
		(async () => {
			const { data } = await fetchMyProfile(user.id);
			if (!cancelled) setStatus(data?.pro_status || "none");
		})();
		return () => {
			cancelled = true;
		};
	}, [user]);
	return status;
}
/**
* Champ de saisie auto-grow (1 → 6 lignes) avec Enter pour envoyer
* et Shift+Enter pour nouvelle ligne.
* Safe-area iOS : pb-[env(safe-area-inset-bottom)] pour le notch.
*/
var MessageComposer = ({ value, onChange, onSend, onPickPhoto, onProposeVideoCall, sending, sendingVideoInvite, videoLabel }) => {
	const textareaRef = (0, import_react.useRef)(null);
	const fileInputRef = (0, import_react.useRef)(null);
	const proStatus = useMyProStatus();
	const pricingWarning = shouldWarnPricing(value, proStatus);
	(0, import_react.useEffect)(() => {
		const ta = textareaRef.current;
		if (!ta) return;
		ta.style.height = "auto";
		const maxH = 152;
		ta.style.height = Math.min(ta.scrollHeight, maxH) + "px";
	}, [value]);
	const handleKeyDown = (e) => {
		if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
			if (sending) {
				e.preventDefault();
				return;
			}
			if (window.matchMedia("(pointer: fine)").matches) {
				e.preventDefault();
				onSend();
			}
		}
	};
	const handleFileChange = (e) => {
		const file = e.target.files?.[0];
		if (file) onPickPhoto(file);
		e.target.value = "";
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: [
			"sticky bottom-0 z-10",
			"border-t border-border bg-card/95 backdrop-blur-sm",
			"px-3 pt-2.5 pb-2.5",
			"[padding-bottom:max(10px,env(safe-area-inset-bottom))]",
			"shadow-[0_-1px_0_0_hsl(var(--border)),0_-8px_16px_-8px_hsl(var(--foreground)/0.06)]"
		].join(" "),
		children: [pricingWarning && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PricingAuthorWarning, { className: "mb-2" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-end gap-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "file",
					ref: fileInputRef,
					className: "hidden",
					accept: "image/*",
					onChange: handleFileChange,
					"aria-hidden": "true",
					tabIndex: -1
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => fileInputRef.current?.click(),
					className: "h-11 w-11 flex items-center justify-center rounded-full bg-background border border-border hover:bg-accent active:bg-accent/80 text-muted-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring shrink-0",
					"aria-label": "Joindre une photo",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Image, {
						className: "h-[20px] w-[20px]",
						"aria-hidden": "true"
					})
				}),
				onProposeVideoCall && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: onProposeVideoCall,
					disabled: sendingVideoInvite,
					className: [
						videoLabel ? "h-11 px-3.5 gap-2 text-[14px]" : "h-11 w-11",
						"flex items-center justify-center rounded-full bg-background border border-border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring shrink-0",
						sendingVideoInvite ? "opacity-50 cursor-not-allowed text-muted-foreground" : "hover:bg-accent active:bg-accent/80 text-muted-foreground"
					].join(" "),
					"aria-label": "Proposer un appel vidéo",
					title: "Proposer un appel vidéo",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, {
						className: "h-[20px] w-[20px]",
						"aria-hidden": "true"
					}), videoLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Proposer un appel" })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					ref: textareaRef,
					value,
					onChange: (e) => onChange(e.target.value),
					onKeyDown: handleKeyDown,
					placeholder: "Écrire un message…",
					"aria-label": "Écrire un message",
					rows: 1,
					className: [
						"flex-1 resize-none",
						"rounded-2xl border border-border bg-background",
						"px-4 py-[10px] text-sm leading-[22px]",
						"min-h-[44px]",
						"placeholder:text-muted-foreground",
						"focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
						"transition-[height] duration-100"
					].join(" ")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "icon",
					onClick: onSend,
					disabled: sending || !value.trim(),
					className: "rounded-full shrink-0 h-11 w-11 transition-all active:scale-95 shadow-[0_6px_14px_hsl(var(--primary)/0.24)]",
					"aria-label": "Envoyer le message",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, {
						className: "h-[18px] w-[18px]",
						"aria-hidden": "true"
					})
				})
			]
		})]
	});
};
/**
* Lot VID1 (17/12/2026) : proposer un appel vidéo, avec un moment et un mot,
* puis « Envoyer l'invitation ». Rien ne part d'un seul toucher. Sert aussi
* à « Un autre moment » (réponse de l'invité) et à « Changer le moment ».
*/
function videoCallLead(otherFirstName, context) {
	return `${context === "garde" ? "Pour faire connaissance, montrer la maison et présenter les animaux." : context === "entraide" ? "Pour faire connaissance et préparer le coup de main." : "Pour faire connaissance de vive voix."} ${otherFirstName} accepte, propose un autre moment ou continue par écrit, comme il lui convient.`;
}
var VideoCallSheet = ({ open, onOpenChange, conversationId, otherFirstName, context, answerCallId, onSent }) => {
	const chips = (0, import_react.useMemo)(() => slotChips(/* @__PURE__ */ new Date()), [open]);
	const offered = answerCallId ? chips.filter((c) => !c.now) : chips;
	const [choice, setChoice] = (0, import_react.useState)("tomorrow");
	const [customOpen, setCustomOpen] = (0, import_react.useState)(false);
	const [date, setDate] = (0, import_react.useState)("");
	const [time, setTime] = (0, import_react.useState)("18:00");
	const [note, setNote] = (0, import_react.useState)(VIDEO_CALL_DEFAULT_NOTE);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!open) return;
		setChoice("tomorrow");
		setCustomOpen(false);
		setNote(answerCallId ? "" : VIDEO_CALL_DEFAULT_NOTE);
		setError(null);
		trackEvent("video_call_sheet_opened", { metadata: { mode: answerCallId ? "other_time" : "propose" } });
	}, [open, answerCallId]);
	const chosen = customOpen ? null : offered.find((c) => c.key === choice) ?? null;
	const slot = customOpen ? customSlot(date, time) : chosen?.at ?? null;
	const isNow = !customOpen && !!chosen?.now;
	const send = async () => {
		if (busy) return;
		const problem = isNow ? null : slotError(slot);
		if (problem) {
			setError(problem);
			return;
		}
		setBusy(true);
		setError(null);
		try {
			const trimmed = note.trim();
			if (trimmed) {
				const verdict = await moderateContent("message", trimmed);
				if (verdict.status === "block") {
					setError(describeRetainedText("message", verdict));
					return;
				}
			}
			const { error: rpcError } = answerCallId ? await supabase.rpc("video_call_answer", {
				p_call_id: answerCallId,
				p_answer: "other_time",
				p_slot_at: slot?.toISOString() ?? null,
				p_note: trimmed || null
			}) : await supabase.rpc("video_call_propose", {
				p_conversation_id: conversationId,
				p_slot_at: isNow ? null : slot?.toISOString() ?? null,
				p_now: isNow,
				p_note: trimmed || null
			});
			if (rpcError) {
				setError(callErrorMessage(rpcError.message));
				return;
			}
			trackEvent("video_call_proposed", { metadata: {
				mode: answerCallId ? "other_time" : "propose",
				slot: isNow ? "now" : customOpen ? "custom" : choice
			} });
			toast$1({ title: `Invitation envoyée à ${otherFirstName}` });
			onOpenChange(false);
			onSent();
		} finally {
			setBusy(false);
		}
	};
	const label = "Envoyer l'invitation";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
			side: "bottom",
			className: "max-h-[92dvh] overflow-y-auto rounded-t-3xl px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] md:mx-auto md:max-w-xl",
			"data-testid": "video-call-sheet",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeader, {
				className: "pr-10 text-left space-y-1.5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "m-0 text-[13px] font-bold tracking-[0.12em] text-primary",
						children: "APPEL VIDÉO"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, {
						className: "font-heading text-[24px] leading-tight",
						children: answerCallId ? `Proposer un autre moment à ${otherFirstName}` : `Proposer un appel à ${otherFirstName}`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, {
						className: "text-[16px] leading-relaxed text-foreground/85",
						children: videoCallLead(otherFirstName, context)
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-5 space-y-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
						className: "space-y-2.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
								className: "text-[17px] font-semibold",
								children: "Quand ?"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-2",
								children: [offered.map((c) => {
									const on = !customOpen && choice === c.key;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										"aria-pressed": on,
										onClick: () => {
											setChoice(c.key);
											setCustomOpen(false);
											setError(null);
										},
										className: `inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 text-[16px] transition-colors ${on ? "bg-primary font-semibold text-primary-foreground" : "border border-[#CFC4B3] text-foreground"}`,
										"data-testid": `video-slot-${c.key}`,
										children: [on && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
											className: "h-4 w-4",
											"aria-hidden": "true"
										}), c.label]
									}, c.key);
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"aria-pressed": customOpen,
									onClick: () => {
										setCustomOpen(true);
										setError(null);
									},
									className: `inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 text-[16px] ${customOpen ? "bg-primary font-semibold text-primary-foreground" : "border border-dashed border-[#CFC4B3] text-foreground"}`,
									"data-testid": "video-slot-custom",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, {
										className: "h-4 w-4",
										"aria-hidden": "true"
									}), "Un autre moment"]
								})]
							}),
							customOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-3 pt-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "space-y-1 text-[15px]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Le jour" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										type: "date",
										value: date,
										onChange: (e) => setDate(e.target.value),
										className: "h-12 text-[16px]",
										"data-testid": "video-slot-date"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "space-y-1 text-[15px]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "L'heure" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										type: "time",
										value: time,
										step: 900,
										onChange: (e) => setTime(e.target.value),
										className: "h-12 text-[16px]",
										"data-testid": "video-slot-time"
									})]
								})]
							}),
							isNow && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "m-0 text-[15px] text-muted-foreground",
								children: [otherFirstName, " reçoit une notification et peut répondre pendant 30 minutes."]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[17px] font-semibold",
							children: "Votre mot"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							value: note,
							maxLength: 300,
							rows: 2,
							onChange: (e) => setNote(e.target.value),
							placeholder: "Un mot pour accompagner l'invitation",
							className: "resize-none rounded-2xl text-[16px] leading-snug",
							"data-testid": "video-call-note"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "m-0 flex items-start gap-2.5 text-[15px] leading-relaxed text-muted-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, {
							className: "mt-0.5 h-5 w-5 shrink-0 text-primary",
							"aria-hidden": "true"
						}), "L'appel s'ouvre depuis Guardiens, dans le navigateur, par un lien réservé à vous deux et valable pour ce créneau."]
					}),
					error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "alert",
						className: "m-0 rounded-xl bg-destructive/10 px-3 py-2 text-[15px] text-destructive",
						"data-testid": "video-call-error",
						children: error
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						className: "h-[56px] w-full rounded-full text-[17px]",
						disabled: busy,
						onClick: send,
						"data-testid": "video-call-send",
						...pinceauProps(label),
						children: busy ? "Envoi…" : label
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => onOpenChange(false),
						className: "mx-auto flex min-h-[44px] items-center text-[16px] text-muted-foreground",
						children: "Revenir à la conversation"
					})
				]
			})]
		})
	});
};
/**
* Lot VID1 (17/12/2026) : carte d'un appel vidéo dans le fil (message de
* kind video_call). L'invité accepte, propose un autre moment ou continue
* par écrit ; un appel accepté montre son créneau, « Rejoindre l'appel »
* quand la salle est ouverte, l'agenda et « Changer le moment ». Une
* proposition remplacée tient en une ligne.
*/
function downloadIcs(call, otherFirstName) {
	const blob = new Blob([icsContent(call, otherFirstName, window.location.origin)], { type: "text/calendar;charset=utf-8" });
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = "appel-guardiens.ics";
	a.click();
	setTimeout(() => URL.revokeObjectURL(url), 1e3);
}
var pill = "flex min-h-[46px] flex-1 items-center justify-center rounded-full px-3 text-[15px] text-center";
var VideoCallCard = ({ call, userId, otherFirstName, onChanged, onOtherTime, onNewProposal, hiddenCount = 0 }) => {
	const [busy, setBusy] = (0, import_react.useState)(false);
	if (!call) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex justify-center px-4 py-1.5",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "m-0 flex items-center gap-2 text-[14px] text-muted-foreground",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, {
				className: "h-4 w-4",
				"aria-hidden": "true"
			}), "Proposition d'appel vidéo"]
		})
	});
	const view = callView(call, userId);
	const at = new Date(call.slot_at);
	const when = call.is_now ? "maintenant" : whenLabel(at);
	const answer = async (value) => {
		if (busy) return;
		setBusy(true);
		try {
			const { error } = await supabase.rpc("video_call_answer", {
				p_call_id: call.id,
				p_answer: value,
				p_slot_at: null,
				p_note: null
			});
			if (error) {
				toast$1({
					title: callErrorMessage(error.message),
					variant: "destructive"
				});
				return;
			}
			trackEvent("video_call_answered", { metadata: {
				answer: value,
				now: call.is_now
			} });
			onChanged();
		} finally {
			setBusy(false);
		}
	};
	if (view === "superseded") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex justify-center px-4 py-1",
		"data-testid": "video-call-superseded",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "m-0 flex items-center gap-1.5 text-[14px] text-muted-foreground",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
				className: "h-4 w-4",
				"aria-hidden": "true"
			}), hiddenCount > 0 ? `${hiddenCount + 1} propositions d'appel précédentes, remplacées` : "Une proposition d'appel précédente, remplacée"]
		})
	});
	if (view === "declined" || view === "expired" || view === "past") {
		const line = view === "declined" ? call.invitee_id === userId ? "Vous avez choisi de continuer par écrit." : `${otherFirstName} préfère continuer par écrit pour l'instant.` : view === "expired" ? `La proposition d'appel ${call.is_now ? "immédiat" : `du ${when}`} est passée.` : `Appel vidéo du ${when}.`;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex justify-center px-4 py-1.5",
			"data-testid": `video-call-${view}`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col items-center gap-1 text-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "m-0 flex items-center gap-2 text-[14px] text-muted-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, {
						className: "h-4 w-4",
						"aria-hidden": "true"
					}), line]
				}), view !== "declined" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onNewProposal,
					className: "min-h-[40px] text-[14px] font-semibold text-primary underline underline-offset-4",
					children: "Proposer un autre appel"
				})]
			})
		});
	}
	const eyebrow = view === "to_answer" ? "INVITATION · APPEL VIDÉO" : view === "waiting" ? "INVITATION ENVOYÉE" : "APPEL PRÉVU";
	const title = view === "to_answer" ? `${otherFirstName} vous propose un appel` : view === "waiting" ? `Appel proposé à ${otherFirstName}` : call.is_now ? `Maintenant, avec ${otherFirstName}` : `${relativeWhen(at).replace(/^./, (c) => c.toUpperCase())}, avec ${otherFirstName}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex justify-center px-3 py-2",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-[380px] space-y-3 rounded-[20px] border border-border bg-card p-4 shadow-[0_6px_18px_hsl(var(--foreground)/0.06)]",
			"data-testid": `video-call-${view}`,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "flex items-center gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "flex h-10 w-10 items-center justify-center rounded-full bg-primary/12 text-primary",
							"aria-hidden": "true",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "h-5 w-5" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[13px] font-bold tracking-[0.12em] text-primary",
							children: eyebrow
						})]
					}), view === "open" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "inline-flex items-center gap-1.5 text-[14px] font-semibold text-primary",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "h-2 w-2 rounded-full bg-primary",
							"aria-hidden": "true"
						}), "Ouvert"]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "m-0 font-heading text-[21px] font-semibold leading-tight",
					children: title
				}),
				(view === "to_answer" || view === "waiting") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2.5 rounded-xl bg-[#F4EFE6] px-3 py-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, {
						className: "h-5 w-5 shrink-0 text-[#8A5D3B]",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "flex flex-col",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[17px] font-bold",
							children: call.is_now ? "Maintenant, si vous êtes disponible" : when.replace(/^./, (c) => c.toUpperCase())
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[15px] text-muted-foreground",
							children: "Une vingtaine de minutes"
						})]
					})]
				}),
				call.note && (view === "to_answer" || view === "waiting") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "m-0 text-[16px] italic leading-relaxed text-foreground/85",
					children: [
						"« ",
						call.note,
						" »"
					]
				}),
				view === "to_answer" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						disabled: busy,
						onClick: () => answer("accepted"),
						className: "flex min-h-[50px] w-full items-center justify-center rounded-full bg-primary text-[17px] font-semibold text-primary-foreground disabled:opacity-60",
						"data-testid": "video-call-accept",
						children: "Accepter l'appel"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [!call.is_now && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: busy,
							onClick: () => onOtherTime(call.id),
							className: `${pill} border-[1.5px] border-primary font-semibold text-primary`,
							"data-testid": "video-call-other-time",
							children: "Un autre moment"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: busy,
							onClick: () => answer("written"),
							className: `${pill} border border-[#CFC4B3] text-foreground/85`,
							"data-testid": "video-call-written",
							children: "Continuer par écrit"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "m-0 text-center text-[14px] text-muted-foreground",
						children: "Facultatif : répondez comme vous préférez."
					})
				] }),
				view === "waiting" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "m-0 text-[15px] text-muted-foreground",
					children: [otherFirstName, " accepte, propose un autre moment ou continue par écrit. Sa réponse arrive ici."]
				}),
				(view === "planned" || view === "open") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "m-0 text-[16px] leading-relaxed text-foreground/85",
						children: view === "open" ? "La salle est ouverte. L'appel s'ouvre dans votre navigateur." : `La salle s'ouvre à ${hourLabel(joinOpensAt(call))}. Un rappel arrive une heure avant, à vous deux.`
					}),
					view === "open" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: `/appel/${call.id}`,
						className: "flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-primary text-[17px] font-semibold text-primary-foreground",
						"data-testid": "video-call-join",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, {
							className: "h-5 w-5",
							"aria-hidden": "true"
						}), "Rejoindre l'appel"]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: `/appel/${call.id}`,
						className: "flex min-h-[48px] w-full items-center justify-center rounded-full border-[1.5px] border-primary text-[16px] font-semibold text-primary",
						"data-testid": "video-call-prepare",
						children: "Préparer l'appel"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [!call.is_now && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => downloadIcs(call, otherFirstName),
							className: `${pill} border border-[#CFC4B3] text-foreground/85`,
							"data-testid": "video-call-ics",
							children: "Ajouter à mon agenda"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onNewProposal,
							className: `${pill} border border-[#CFC4B3] text-foreground/85`,
							"data-testid": "video-call-change",
							children: "Changer le moment"
						})]
					})
				] })
			]
		})
	});
};
/**
* Lot VID1 (17/12/2026) : appels vidéo d'une conversation (table
* video_calls, lisible par ses deux membres). Relu quand le fil change :
* une proposition ou une réponse arrive toujours avec un message.
* Table absente (site publié avant la migration) : liste vide.
*/
function useVideoCalls(conversationId, refreshKey) {
	const [calls, setCalls] = (0, import_react.useState)([]);
	const reload = (0, import_react.useCallback)(async () => {
		if (!conversationId) {
			setCalls([]);
			return;
		}
		const { data, error } = await supabase.from("video_calls").select("id, conversation_id, proposer_id, invitee_id, slot_at, is_now, duration_min, note, status, created_at").eq("conversation_id", conversationId).order("created_at", { ascending: true });
		setCalls(error ? [] : data ?? []);
	}, [conversationId]);
	(0, import_react.useEffect)(() => {
		reload();
	}, [reload, refreshKey]);
	const [, setTick] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		if (calls.length === 0) return;
		const t = window.setInterval(() => setTick((n) => n + 1), 6e4);
		return () => window.clearInterval(t);
	}, [calls.length]);
	return {
		calls,
		reload
	};
}
var STORAGE_KEY = "guardiens.contact-sharing-notice.dismissed";
function readDismissed() {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		return raw ? JSON.parse(raw) : [];
	} catch {
		return [];
	}
}
/**
* Encart d'information affiché une seule fois par conversation :
* l'échange de coordonnées est autorisé dans la messagerie privée.
*/
var ContactSharingNotice = ({ conversationId }) => {
	const [visible, setVisible] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!conversationId) return;
		const dismissed = readDismissed();
		if (dismissed.includes(conversationId)) {
			setVisible(false);
			return;
		}
		setVisible(true);
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify([...dismissed, conversationId].slice(-200)));
		} catch {}
	}, [conversationId]);
	if (!visible) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mx-4 mt-4 rounded-xl border border-border bg-muted/40 px-4 py-3",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs leading-relaxed text-muted-foreground",
			children: "Vous pouvez échanger vos numéros et vos emails ici, c'est prévu pour ça. Prenez juste le temps de vous parler avant de donner vos clés."
		})
	});
};
/**
* Skeleton de chargement pour la liste de conversations.
* Imite la structure visuelle réelle pour éviter le layout shift.
*/
var MessagesListSkeleton = ({ rows = 6 }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "flex flex-col",
	"aria-hidden": "true",
	role: "presentation",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "p-4 border-b border-border space-y-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-6 w-32 bg-muted rounded animate-pulse" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex gap-2",
					children: [
						60,
						70,
						80,
						90
					].map((w, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-6 rounded-full bg-muted animate-pulse",
						style: { width: w }
					}, i))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-3 w-48 bg-muted/70 rounded animate-pulse" })
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "px-3 py-2 border-b border-border",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-8 w-full bg-muted rounded-lg animate-pulse" })
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "bg-muted/40 px-4 py-2",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-3 w-40 bg-muted rounded animate-pulse" })
		}),
		Array.from({ length: rows }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-start gap-3 p-3.5 pl-6 pr-10 border-b border-border/50",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "w-11 h-11 rounded-full bg-muted shrink-0 animate-pulse" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 space-y-2 py-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-3.5 w-24 bg-muted rounded animate-pulse" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-3 w-10 bg-muted/60 rounded animate-pulse" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-3 w-32 bg-muted/60 rounded animate-pulse" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-3 w-full max-w-[200px] bg-muted/50 rounded animate-pulse" })
				]
			})]
		}, i))
	]
});
/**
* Gère l'auto-ouverture d'une conversation depuis l'URL :
*   - ?gardien=<userId>  → ouvre la conv existante avec ce gardien, sinon en crée une (sitter_inquiry)
*   - ?c=<convId>        → ouvre directement (alias supportés : ?conversation, ?conv, ?conversationId)
*   - fallback desktop   → ouvre la conv non-lue la plus récente
*
* Le flag interne `autoOpened` est porté par un effet local pour ne tenter
* qu'une seule fois par cycle de mount, évitant les races sur arrivée tardive.
*/
function useAutoOpenConversation({ user, conversations, setConversations, activeConv, setActiveConv, loading, isMobile, routeConvId, enrichConv, onUnavailable }) {
	const [searchParams, setSearchParams] = useSearchParams();
	const navigate = useNavigate$1();
	/** Bascule une ouverture heritee (?c=, ?conv=, ...) vers la route adressable. */
	const toRoute = (convId) => {
		const next = new URLSearchParams(searchParams);
		next.delete("c");
		next.delete("conversation");
		next.delete("conv");
		next.delete("conversationId");
		const qs = next.toString();
		navigate(`/messages/${convId}${qs ? `?${qs}` : ""}`, { replace: true });
	};
	(0, import_react.useEffect)(() => {
		const gardienId = searchParams.get("gardien");
		if (!gardienId || !user || loading) return;
		if (gardienId === user.id) {
			const next = new URLSearchParams(searchParams);
			next.delete("gardien");
			setSearchParams(next, { replace: true });
			return;
		}
		if (!/^[0-9a-f-]{36}$/i.test(gardienId)) {
			const next = new URLSearchParams(searchParams);
			next.delete("gardien");
			setSearchParams(next, { replace: true });
			return;
		}
		const existing = conversations.filter((c) => {
			return (c.owner_id === user.id ? c.sitter_id : c.owner_id) === gardienId;
		}).sort((a, b) => {
			if (a.sit_id && !b.sit_id) return -1;
			if (!a.sit_id && b.sit_id) return 1;
			return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
		})[0] || null;
		if (existing) {
			setActiveConv(existing);
			const next = new URLSearchParams(searchParams);
			next.delete("gardien");
			const qs = next.toString();
			navigate(`/messages/${existing.id}${qs ? `?${qs}` : ""}`, { replace: true });
			return;
		}
		let cancelled = false;
		(async () => {
			try {
				const { data: newConvId, error } = await supabase.rpc("get_or_create_conversation", {
					p_other_user_id: gardienId,
					p_context_type: "sitter_inquiry",
					p_sit_id: null,
					p_small_mission_id: null
				});
				if (cancelled || error || !newConvId) return;
				const { data: newConv } = await supabase.from("conversations").select("*").eq("id", newConvId).single();
				if (cancelled || !newConv) return;
				const { data: profileData } = await supabase.from("public_profiles").select("id, first_name, avatar_url, identity_verified, city, is_founder").eq("id", gardienId).single();
				const enriched = enrichConv(newConv, profileData);
				setConversations((prev) => [enriched, ...prev]);
				setActiveConv(enriched);
				const next = new URLSearchParams(searchParams);
				next.delete("gardien");
				const qs = next.toString();
				navigate(`/messages/${enriched.id}${qs ? `?${qs}` : ""}`, { replace: true });
			} catch {}
		})();
		return () => {
			cancelled = true;
		};
	}, [
		searchParams.get("gardien"),
		user?.id,
		loading
	]);
	(0, import_react.useEffect)(() => {
		const convId = routeConvId || searchParams.get("c") || searchParams.get("conversation") || searchParams.get("conv") || searchParams.get("conversationId");
		if (!convId || !user) return;
		const target = conversations.find((c) => c.id === convId);
		if (target) {
			setActiveConv(target);
			if (!routeConvId) toRoute(convId);
			return;
		}
		if (loading) return;
		let cancelled = false;
		(async () => {
			try {
				const { data: fetchedConv, error: fetchError } = await supabase.from("conversations").select("*").eq("id", convId).maybeSingle();
				if (cancelled) return;
				if (!fetchedConv) {
					if (!fetchError) onUnavailable?.(convId);
					return;
				}
				const otherId = fetchedConv.owner_id === user.id ? fetchedConv.sitter_id : fetchedConv.owner_id;
				const { data: profileData } = await supabase.from("public_profiles").select("id, first_name, avatar_url, identity_verified, city, is_founder").eq("id", otherId).single();
				const enriched = enrichConv(fetchedConv, profileData);
				setConversations((prev) => prev.some((c) => c.id === enriched.id) ? prev : [enriched, ...prev]);
				setActiveConv(enriched);
				if (!routeConvId) toRoute(convId);
			} catch {}
		})();
		return () => {
			cancelled = true;
		};
	}, [
		routeConvId,
		searchParams.get("c"),
		searchParams.get("conversation"),
		searchParams.get("conv"),
		searchParams.get("conversationId"),
		user?.id,
		loading,
		conversations.length
	]);
	(0, import_react.useEffect)(() => {
		const legacy = searchParams.get("c") || searchParams.get("conversation") || searchParams.get("conv") || searchParams.get("conversationId");
		if (!routeConvId && !legacy && activeConv) setActiveConv(null);
	}, [routeConvId]);
	(0, import_react.useEffect)(() => {
		if (loading || isMobile || activeConv || !user) return;
		if (routeConvId || searchParams.get("c") || searchParams.get("conversation") || searchParams.get("conv") || searchParams.get("conversationId") || searchParams.get("gardien")) return;
		const unread = conversations.find((c) => c.unread_count > 0 && !c.archived_by.includes(user.id));
		if (unread) setActiveConv(unread);
	}, [
		loading,
		isMobile,
		conversations.length,
		user?.id
	]);
}
/**
* Alma Pass 1, Chantier 2 : brise-glace Messages.
* S'affiche quand un thread est vide et qu'il y a un contexte sit ou mission.
* Vouvoiement/tutoiement selon l'audience.
* Lot ALMA2 (10/11/2026) : mode « reply_application », réponse du propriétaire
* à une candidature reçue ; mesure commune alma_cowrite_* (src/lib/alma/cowrite.ts).
* Le parent monte ce composant une fois les messages du fil lus.
*/
function AlmaMessageOpener({ audience, otherFirstName, sitId, missionId, otherUserId, onDraftReady, mode = "opener" }) {
	const replyMode = mode === "reply_application";
	const moment = replyMode ? "reponse_candidature" : "premier_message";
	const [dismissed, setDismissed] = (0, import_react.useState)(false);
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [unavailable, setUnavailable] = (0, import_react.useState)(false);
	const prenom = otherFirstName || (audience === "owner" ? "cette personne" : "la personne");
	(0, import_react.useEffect)(() => {
		trackEvent("alma_message_opener_seen", { metadata: {
			audience,
			has_sit: !!sitId,
			has_mission: !!missionId,
			mode
		} });
		trackCowrite("shown", moment, {
			has_sit: !!sitId,
			has_mission: !!missionId
		});
	}, [
		audience,
		sitId,
		missionId,
		mode,
		moment
	]);
	if (dismissed) return null;
	const message = unavailable ? "Je n'arrive pas à vous aider à rédiger là tout de suite. Écrivez-lui avec vos mots, c'est ce qui marche le mieux." : replyMode ? `Je vous prépare une réponse à ${prenom} à partir de son message ? Vous relisez avant d'envoyer.` : audience === "owner" ? `Vous voulez que je vous prépare un premier message à partir de votre annonce et du profil de ${prenom} ? Vous relisez avant d'envoyer.` : `Voulez-vous que je vous prépare un premier message à partir de cette annonce et de votre bio ? Vous gardez le contrôle.`;
	const handleGenerate = async () => {
		setLoading(true);
		try {
			const { data, error } = await supabase.functions.invoke("draft-conversation-opener", { body: { thread_context: {
				sit_id: sitId ?? void 0,
				mission_id: missionId ?? void 0,
				other_user_id: otherUserId,
				...replyMode ? { mode: "reply_application" } : {}
			} } });
			if (error) throw error;
			if (data?.error) throw new Error(data.error);
			if (data?.available === false) {
				setUnavailable(true);
				return;
			}
			const draft = data?.draft;
			if (!draft) throw new Error("Aucun brouillon reçu");
			onDraftReady(draft);
			trackEvent("alma_message_opener_generated", { metadata: {
				audience,
				has_sit: !!sitId,
				has_mission: !!missionId,
				mode
			} });
			trackCowrite("used", moment, {
				has_sit: !!sitId,
				has_mission: !!missionId
			});
			setDismissed(true);
			toast$1({
				title: "Brouillon Alma prêt",
				description: "Vous pouvez relire et ajuster avant d'envoyer."
			});
		} catch (e) {
			toast$1({
				title: "Alma indisponible",
				description: e?.message || "Réessayez dans un instant.",
				variant: "destructive"
			});
		} finally {
			setLoading(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "px-4 pt-3",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-card border border-dashed border-border rounded-2xl p-4 flex gap-3 items-start",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "w-[34px] h-[34px] rounded-full shrink-0",
				style: { background: "radial-gradient(circle at 30% 30%, hsl(var(--hero-paper)) 0%, hsl(var(--primary) / 0.18) 100%)" },
				"aria-hidden": "true"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 min-w-0",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[13px] font-bold text-primary",
						children: "Alma"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-heading italic text-[13.5px] text-foreground/90 leading-relaxed mt-0.5",
						children: message
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-4 mt-2",
						children: [!unavailable && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: handleGenerate,
							disabled: loading,
							className: "text-[12px] font-bold text-primary hover:underline disabled:opacity-60 disabled:cursor-not-allowed",
							children: loading ? "Préparation…" : "Utiliser cette réponse"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setDismissed(true),
							className: "text-[12px] text-muted-foreground hover:text-foreground transition-colors",
							children: unavailable ? "Fermer" : "Non merci"
						})]
					})
				]
			})]
		})
	});
}
/**
* Lot ALMA2 (10/11/2026, arène « Alma vivante », décision 3 validée par
* Jérémie) : Alma propose au propriétaire de préparer sa réponse à une
* candidature reçue. Base du 10/11 : 17 candidatures sur 70 sans décision
* après 48 h, et la bulle « premier message » ne servait jamais (chaque fil
* de garde naît avec le mot du candidat).
*
* Conditions : fil lu, propriétaire de l'annonce, candidature encore ouverte
* (en attente, vue ou en discussion), au moins un message du candidat et
* aucun message du propriétaire.
*/
var OPEN_APPLICATION_STATUSES = [
	"pending",
	"viewed",
	"discussing"
];
function shouldOfferApplicationReply(input) {
	return input.loaded && input.isOwner && !!input.sitId && !!input.applicationStatus && OPEN_APPLICATION_STATUSES.includes(input.applicationStatus) && input.theirMessages > 0 && input.myMessages === 0;
}
/**
* Détecteur naïf de mention de rencontre / rendez-vous dans un texte libre.
* Utilisé par le whisper "conversation stagnante" pour éviter de proposer
* une rencontre alors qu'elle est déjà en discussion.
*/
var MEETING_REGEX = /(rencontr\w*|se voir|nous voir|un caf[ée]|rendez[- ]?vous\b|\brdv\b|un appel|visio\w*|face[- ]?à[- ]?face|se rencontrer)/i;
function detectMeetingMention(text) {
	if (!text) return false;
	return MEETING_REGEX.test(text);
}
/**
* Alma Pass 4, Trigger 10 (P0 conversation stagnante).
*
* Composant invisible monté dans Messages. Détecte une conversation active
* remplissant les 3 conditions :
*   - 5 messages ou plus échangés
*   - dernier message > 24 h
*   - aucune mention de rendez-vous / rencontre dans les 10 derniers messages
* Réservé à l'audience owner (whisper type `owner_conversation_stagnant`).
* L'action CTA appelle onProposeMeeting(template) pour pré-remplir le composer.
*/
var STAGNANT_THRESHOLD_MS = 864e5;
var MIN_MESSAGES = 5;
function AlmaStagnantConversationWhisper({ conversationId, audience, otherFirstName, messages, onProposeMeeting, applicationStatus, sitStartDate }) {
	const { queueWhisper, canEmit } = useAlma();
	const firedFor = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (audience !== "owner") return;
		if (firedFor.current === conversationId) return;
		if (!canEmit("owner_conversation_stagnant")) return;
		if (messages.length < MIN_MESSAGES) return;
		if (applicationStatus && applicationStatus !== "accepted") return;
		if (sitStartDate) {
			const start = new Date(sitStartDate).getTime();
			if (!Number.isNaN(start) && start < Date.now()) return;
		}
		const last = messages[messages.length - 1];
		if (!last) return;
		const lastTs = new Date(last.created_at).getTime();
		if (Date.now() - lastTs < STAGNANT_THRESHOLD_MS) return;
		if (detectMeetingMention(messages.slice(-10).map((m) => m.content).join("\n"))) return;
		firedFor.current = conversationId;
		const prenom = otherFirstName || "cette personne";
		const template = `Bonjour ${prenom}, je vous propose que l'on se rencontre pour discuter de vive voix. Êtes-vous disponible cette semaine\u00A0?`;
		queueWhisper(buildConversationStagnantWhisper({
			firstName: prenom,
			onProposeMeeting: () => onProposeMeeting(template)
		}));
	}, [
		conversationId,
		audience,
		otherFirstName,
		messages,
		canEmit,
		queueWhisper,
		onProposeMeeting,
		applicationStatus,
		sitStartDate
	]);
	return null;
}
var isVideoInvite = (msg) => msg.metadata?.kind === "video_call_invite" && Boolean(msg.metadata?.room_url);
function latestVideoInviteId(messages) {
	let best = null;
	for (const m of messages) {
		if (!isVideoInvite(m)) continue;
		const t = new Date(m.created_at).getTime();
		if (!best || t >= best.t) best = {
			id: m.id,
			t
		};
	}
	return best?.id ?? null;
}
function videoInviteState(msg, latestId, now = Date.now()) {
	if (msg.id !== latestId) return "superseded";
	return now - new Date(msg.created_at).getTime() > 144e5 ? "expired" : "active";
}
/**
* Une conversation disparaît de la liste seulement quand un membre à double
* rôle, dans l'espace opposé, l'a déjà lue et qu'elle porte sur une annonce.
* Un fil sans annonce n'a pas de côté (le propriétaire y est simplement la
* personne qui a écrit la première) et un message non lu reste toujours visible.
*/
function isConversationVisibleInRole(args) {
	if (args.userRole !== "both") return true;
	if (!args.sitId || args.smallMissionId) return true;
	if (args.unreadCount > 0) return true;
	if (args.activeRole === "owner") return args.ownerId === args.userId;
	if (args.activeRole === "sitter") return args.sitterId === args.userId;
	return true;
}
var MESSAGES_PAGE_SIZE = 50;
var formatListDate = (d) => {
	const date = new Date(d);
	if (isToday(date)) return format(date, "HH:mm");
	if (isYesterday(date)) return "Hier";
	return format(date, "d MMM", { locale: fr });
};
var capitalize = (s) => {
	if (!s) return "";
	return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
};
var Messages = () => {
	const { user, activeRole, logout } = useAuth();
	const isMobile = useIsMobile();
	const { toast: toast$2 } = useToast();
	const { t } = useTranslation();
	const navigate = useNavigate$1();
	const queryClient = useQueryClient();
	const { hasAccess, loading: subLoading } = useSubscriptionAccess();
	const effectiveRole = user?.role === "both" ? activeRole : user?.role;
	const [searchParams, setSearchParams] = useSearchParams();
	const { conversationId: routeConvId } = useParams$1();
	const location = useLocation$1();
	const [conversations, setConversations] = (0, import_react.useState)([]);
	const [activeConv, setActiveConv] = (0, import_react.useState)(null);
	const [unavailableConvId, setUnavailableConvId] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (activeConv && unavailableConvId) setUnavailableConvId(null);
	}, [activeConv, unavailableConvId]);
	(0, import_react.useEffect)(() => {
		if (!unavailableConvId) return;
		trackEvent("message_thread_unavailable", { metadata: { conversation_id: unavailableConvId } });
	}, [unavailableConvId]);
	useHideBottomNav(isMobile && !!activeConv);
	useHideTopBar(isMobile && !!activeConv);
	const closeConv = (0, import_react.useCallback)(() => {
		if (location.key && location.key !== "default") navigate(-1);
		else navigate("/messages", { replace: true });
	}, [location.key, navigate]);
	const convListRef = (0, import_react.useRef)(null);
	const savedScrollRef = (0, import_react.useRef)(0);
	const [messages, setMessages] = (0, import_react.useState)([]);
	const lastMessageId = messages.length ? messages[messages.length - 1].id : "";
	const { calls: videoCalls, reload: reloadVideoCalls } = useVideoCalls(activeConv?.id, `${messages.length}:${lastMessageId}`);
	const [messagesLoadedFor, setMessagesLoadedFor] = (0, import_react.useState)(null);
	const almaDraftRef = (0, import_react.useRef)(null);
	const [newMessage, setNewMessage] = (0, import_react.useState)("");
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [sending, setSending] = (0, import_react.useState)(false);
	const [videoSheetOpen, setVideoSheetOpen] = (0, import_react.useState)(false);
	const [videoAnswerCallId, setVideoAnswerCallId] = (0, import_react.useState)(null);
	const [pill, setPill] = (0, import_react.useState)("all");
	const [searchFilter, setSearchFilter] = (0, import_react.useState)("");
	const [lookShowAll, setLookShowAll] = (0, import_react.useState)(false);
	const messagesEndRef = (0, import_react.useRef)(null);
	const messagesScrollRef = (0, import_react.useRef)(null);
	const [showScrollBtn, setShowScrollBtn] = (0, import_react.useState)(false);
	const handleMessagesScroll = (0, import_react.useCallback)(() => {
		const el = messagesScrollRef.current;
		if (!el) return;
		const distFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
		setShowScrollBtn(distFromBottom > 200);
	}, []);
	const scrollToBottom = (0, import_react.useCallback)(() => {
		scrollThreadToEnd(messagesScrollRef.current, "smooth");
	}, []);
	const [hasMoreMessages, setHasMoreMessages] = (0, import_react.useState)(false);
	const [loadingMoreMessages, setLoadingMoreMessages] = (0, import_react.useState)(false);
	const [galleryUrls, setGalleryUrls] = (0, import_react.useState)(/* @__PURE__ */ new Set());
	const [savingGalleryUrl, setSavingGalleryUrl] = (0, import_react.useState)(null);
	const isInitialMessagesLoad = (0, import_react.useRef)(true);
	const conversationsRef = (0, import_react.useRef)([]);
	(0, import_react.useEffect)(() => {
		conversationsRef.current = conversations;
	}, [conversations]);
	const loadConversations = (0, import_react.useCallback)(async () => {
		if (!user) return;
		const { data: convs } = await supabase.from("conversations").select("*").or(`owner_id.eq.${user.id},sitter_id.eq.${user.id}`).order("updated_at", { ascending: false });
		if (!convs) {
			setLoading(false);
			return;
		}
		const otherIdsAll = Array.from(new Set(convs.map((c) => c.owner_id === user.id ? c.sitter_id : c.owner_id).filter(Boolean)));
		let hiddenSet = /* @__PURE__ */ new Set();
		if (otherIdsAll.length > 0) {
			const { data: hiddenRows } = await supabase.rpc("filter_blocked_partners", { p_other_ids: otherIdsAll });
			hiddenSet = new Set(hiddenRows || []);
		}
		const filteredConvs = convs.filter((conv) => {
			const otherId = conv.owner_id === user.id ? conv.sitter_id : conv.owner_id;
			return !hiddenSet.has(otherId);
		});
		const otherIds = filteredConvs.map((conv) => conv.owner_id === user.id ? conv.sitter_id : conv.owner_id);
		const convIds = filteredConvs.map((conv) => conv.id);
		const sitIds = filteredConvs.map((conv) => conv.sit_id).filter(Boolean);
		const missionIds = filteredConvs.map((conv) => conv.small_mission_id).filter(Boolean);
		if (otherIds.length === 0 && convIds.length === 0) {
			setConversations([]);
			setLoading(false);
			return;
		}
		const [profilesRes, allLastMsgsRes, allUnreadRes, ratingsRes, emergencyRes, sitsRes, applicationsRes, missionsRes, prefsRes] = await Promise.all([
			supabase.from("public_profiles").select("id, first_name, avatar_url, identity_verified, city, is_founder").in("id", otherIds),
			supabase.from("messages").select("conversation_id, content, created_at, sender_id, is_system").in("conversation_id", convIds).order("created_at", { ascending: false }),
			supabase.from("messages").select("conversation_id, id").in("conversation_id", convIds).neq("sender_id", user.id).is("read_at", null),
			supabase.from("reviews").select("reviewee_id, overall_rating").in("reviewee_id", otherIds).eq("published", true),
			supabase.from("emergency_sitter_profiles").select("user_id, is_active").in("user_id", otherIds).eq("is_active", true),
			sitIds.length > 0 ? supabase.from("sits").select("id, title, status, property_id, start_date, end_date, user_id, city").in("id", sitIds) : Promise.resolve({
				data: [],
				error: null
			}),
			sitIds.length > 0 ? supabase.from("applications").select("sit_id, sitter_id, status").in("sit_id", sitIds) : Promise.resolve({
				data: [],
				error: null
			}),
			missionIds.length > 0 ? supabase.from("small_missions").select("id, title, city, date_needed").in("id", missionIds) : Promise.resolve({
				data: [],
				error: null
			}),
			otherIds.length > 0 ? supabase.from("notification_preferences").select("user_id, show_last_seen").in("user_id", otherIds) : Promise.resolve({
				data: [],
				error: null
			})
		]);
		const showLastSeenMap = /* @__PURE__ */ new Map();
		(prefsRes.data || []).forEach((p) => {
			showLastSeenMap.set(p.user_id, p.show_last_seen !== false);
		});
		const profilesMap = new Map((profilesRes.data || []).map((p) => [p.id, p]));
		const missingOtherIds = Array.from(new Set(otherIds.filter((id) => id && !profilesMap.has(id))));
		if (missingOtherIds.length > 0) {
			const { data: anonProfiles } = await supabase.rpc("get_member_display", { _ids: missingOtherIds });
			anonProfiles?.forEach((p) => {
				profilesMap.set(p.id, {
					id: p.id,
					first_name: p.first_name,
					avatar_url: p.avatar_url,
					identity_verified: false,
					city: null,
					is_founder: false,
					pro_status: null,
					is_deleted: Boolean(p.is_deleted)
				});
			});
		}
		const missingOwnerIds = Array.from(new Set((sitsRes.data || []).map((s) => s.user_id).filter(Boolean))).filter((id) => !profilesMap.has(id));
		if (missingOwnerIds.length > 0) {
			const { data: ownerProfiles } = await supabase.from("public_profiles").select("id, city").in("id", missingOwnerIds);
			(ownerProfiles || []).forEach((p) => {
				if (!profilesMap.has(p.id)) profilesMap.set(p.id, p);
			});
		}
		const sitsMap = new Map((sitsRes.data || []).map((s) => {
			const ownerCity = s.user_id ? profilesMap.get(s.user_id)?.city ?? null : null;
			return [s.id, {
				...s,
				city: ownerCity
			}];
		}));
		const missionsMap = new Map((missionsRes.data || []).map((m) => [m.id, m]));
		const lastMsgMap = /* @__PURE__ */ new Map();
		(allLastMsgsRes.data || []).forEach((m) => {
			if (!lastMsgMap.has(m.conversation_id)) lastMsgMap.set(m.conversation_id, m);
		});
		const unreadMap = /* @__PURE__ */ new Map();
		(allUnreadRes.data || []).forEach((m) => {
			unreadMap.set(m.conversation_id, (unreadMap.get(m.conversation_id) || 0) + 1);
		});
		const appMap = /* @__PURE__ */ new Map();
		(applicationsRes.data || []).forEach((a) => {
			appMap.set(`${a.sit_id}-${a.sitter_id}`, a.status);
		});
		const ratingMap = /* @__PURE__ */ new Map();
		(ratingsRes.data || []).forEach((r) => {
			const cur = ratingMap.get(r.reviewee_id) || {
				sum: 0,
				count: 0
			};
			ratingMap.set(r.reviewee_id, {
				sum: cur.sum + r.overall_rating,
				count: cur.count + 1
			});
		});
		const emergencySet = new Set((emergencyRes.data || []).map((e) => e.user_id));
		const enriched = filteredConvs.map((conv) => {
			const otherId = conv.owner_id === user.id ? conv.sitter_id : conv.owner_id;
			const sitterId = conv.sitter_id;
			const appStatus = conv.sit_id ? appMap.get(`${conv.sit_id}-${sitterId}`) : null;
			const rating = ratingMap.get(otherId);
			return {
				...conv,
				archived_by: conv.archived_by || [],
				sit: conv.sit_id ? sitsMap.get(conv.sit_id) || null : null,
				small_mission: conv.small_mission_id ? missionsMap.get(conv.small_mission_id) || null : null,
				other_user: (() => {
					const p = profilesMap.get(otherId);
					if (!p) return null;
					return {
						...p,
						show_last_seen: showLastSeenMap.get(otherId) ?? true
					};
				})(),
				last_message: lastMsgMap.get(conv.id) || null,
				unread_count: unreadMap.get(conv.id) || 0,
				application_status: appStatus || null,
				other_user_rating: rating ? rating.sum / rating.count : 0,
				other_user_is_emergency: emergencySet.has(otherId)
			};
		});
		enriched.sort((a, b) => {
			if (a.unread_count > 0 && b.unread_count === 0) return -1;
			if (a.unread_count === 0 && b.unread_count > 0) return 1;
			const aDate = a.last_message?.created_at || a.updated_at;
			const bDate = b.last_message?.created_at || b.updated_at;
			return new Date(bDate).getTime() - new Date(aDate).getTime();
		});
		setConversations(enriched);
		setLoading(false);
	}, [user]);
	(0, import_react.useEffect)(() => {
		loadConversations();
	}, [loadConversations]);
	useAutoOpenConversation({
		user: user ? { id: user.id } : null,
		conversations,
		setConversations,
		activeConv,
		setActiveConv,
		loading,
		isMobile,
		routeConvId: routeConvId ?? null,
		onUnavailable: (convId) => setUnavailableConvId(convId),
		enrichConv: (raw, otherProfile) => ({
			...raw,
			archived_by: raw.archived_by || [],
			sit: null,
			small_mission: null,
			other_user: otherProfile || null,
			last_message: null,
			unread_count: 0,
			application_status: null,
			other_user_rating: 0,
			other_user_is_emergency: false
		})
	});
	const pendingDraftRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const draft = searchParams.get("draft");
		if (!draft) return;
		pendingDraftRef.current = {
			convId: searchParams.get("c"),
			text: draft
		};
		const next = new URLSearchParams(searchParams);
		next.delete("draft");
		setSearchParams(next, { replace: true });
	}, [searchParams]);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		let timer;
		const debouncedReload = () => {
			if (timer) window.clearTimeout(timer);
			timer = window.setTimeout(() => loadConversations(), 400);
		};
		const channel = supabase.channel(`messages-list-${user.id}`).on("postgres_changes", {
			event: "INSERT",
			schema: "public",
			table: "messages"
		}, (payload) => {
			const msg = payload.new;
			if (conversationsRef.current.some((c) => c.id === msg.conversation_id)) debouncedReload();
		}).subscribe();
		return () => {
			if (timer) window.clearTimeout(timer);
			supabase.removeChannel(channel);
		};
	}, [user, loadConversations]);
	const markConversationSeen = (0, import_react.useCallback)((convId) => {
		setConversations((prev) => prev.map((c) => c.id === convId ? {
			...c,
			unread_count: 0
		} : c));
		queryClient.invalidateQueries({ queryKey: ["nav-badge-counts"] });
	}, [queryClient]);
	const loadMessages = (0, import_react.useCallback)(async (convId) => {
		isInitialMessagesLoad.current = true;
		const { data, count } = await supabase.from("messages").select("*", { count: "exact" }).eq("conversation_id", convId).order("created_at", { ascending: false }).limit(MESSAGES_PAGE_SIZE);
		const ordered = (data || []).slice().reverse();
		setMessages(ordered);
		setMessagesLoadedFor(convId);
		setHasMoreMessages((count || 0) > ordered.length);
		const pending = pendingDraftRef.current;
		if (pending && (!pending.convId || pending.convId === convId)) {
			pendingDraftRef.current = null;
			setNewMessage((current) => shouldPrefillDraft({
				messages: ordered,
				currentInput: current
			}).shouldPrefill ? pending.text : current);
		}
		if (user) {
			await supabase.from("messages").update({ read_at: (/* @__PURE__ */ new Date()).toISOString() }).eq("conversation_id", convId).neq("sender_id", user.id).is("read_at", null);
			markConversationSeen(convId);
		}
	}, [user, markConversationSeen]);
	const canSaveToGallery = !!(user && activeConv?.sit && activeConv.sitter_id === user.id && activeConv.application_status === "accepted" && (activeConv.sit.status === "in_progress" || activeConv.sit.status === "completed"));
	(0, import_react.useEffect)(() => {
		if (!user || !canSaveToGallery) {
			setGalleryUrls(/* @__PURE__ */ new Set());
			return;
		}
		let cancelled = false;
		(async () => {
			const { data } = await supabase.from("sitter_gallery").select("photo_url").eq("user_id", user.id);
			if (cancelled) return;
			setGalleryUrls(new Set((data || []).map((r) => r.photo_url).filter(Boolean)));
		})();
		return () => {
			cancelled = true;
		};
	}, [
		user,
		canSaveToGallery,
		activeConv?.id
	]);
	const handleSaveToGallery = (0, import_react.useCallback)(async (photoUrl) => {
		if (!user || !activeConv?.sit || galleryUrls.has(photoUrl)) return;
		setSavingGalleryUrl(photoUrl);
		const { error } = await supabase.from("sitter_gallery").insert({
			user_id: user.id,
			photo_url: photoUrl,
			sit_id: activeConv.sit_id,
			source: "guardiens",
			city: activeConv.sit.city ?? null,
			caption: null
		});
		setSavingGalleryUrl(null);
		if (error) {
			toast.error("La photo n'a pas pu être ajoutée à votre galerie. Réessayez dans un instant.");
			return;
		}
		setGalleryUrls((prev) => new Set(prev).add(photoUrl));
		toast.success("Photo ajoutée à votre galerie.");
	}, [
		user,
		activeConv,
		galleryUrls
	]);
	const loadOlderMessages = (0, import_react.useCallback)(async () => {
		if (!activeConv || loadingMoreMessages || messages.length === 0) return;
		setLoadingMoreMessages(true);
		const oldest = messages[0];
		const scrollEl = messagesScrollRef.current;
		const prevScrollHeight = scrollEl?.scrollHeight ?? 0;
		const { data } = await supabase.from("messages").select("*").eq("conversation_id", activeConv.id).lt("created_at", oldest.created_at).order("created_at", { ascending: false }).limit(MESSAGES_PAGE_SIZE);
		const older = (data || []).slice().reverse();
		setMessages((prev) => [...older, ...prev]);
		setHasMoreMessages(older.length === MESSAGES_PAGE_SIZE);
		setLoadingMoreMessages(false);
		requestAnimationFrame(() => {
			if (scrollEl) scrollEl.scrollTop = scrollEl.scrollHeight - prevScrollHeight;
		});
	}, [
		activeConv,
		loadingMoreMessages,
		messages
	]);
	const inputConvIdRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const convId = activeConv?.id ?? null;
		if (inputConvIdRef.current !== convId) {
			inputConvIdRef.current = convId;
			setNewMessage("");
		}
		if (!activeConv) return;
		loadMessages(activeConv.id);
	}, [activeConv?.id, loadMessages]);
	(0, import_react.useEffect)(() => {
		if (!activeConv) return;
		const channel = supabase.channel(`messages-${activeConv.id}`).on("postgres_changes", {
			event: "INSERT",
			schema: "public",
			table: "messages",
			filter: `conversation_id=eq.${activeConv.id}`
		}, (payload) => {
			const newMsg = payload.new;
			setMessages((prev) => [...prev, newMsg]);
			if (user && newMsg.sender_id !== user.id) (async () => {
				const { error } = await supabase.from("messages").update({ read_at: (/* @__PURE__ */ new Date()).toISOString() }).eq("id", newMsg.id);
				if (error) logger.error("[Messages] update read_at a échoué", {
					error: error.message,
					messageId: newMsg.id
				});
				else markConversationSeen(newMsg.conversation_id);
			})();
		}).on("postgres_changes", {
			event: "UPDATE",
			schema: "public",
			table: "messages",
			filter: `conversation_id=eq.${activeConv.id}`
		}, (payload) => {
			const updated = payload.new;
			setMessages((prev) => prev.map((m) => m.id === updated.id ? updated : m));
		}).subscribe();
		return () => {
			supabase.removeChannel(channel);
		};
	}, [activeConv, user]);
	(0, import_react.useEffect)(() => {
		const behavior = isInitialMessagesLoad.current ? "auto" : "smooth";
		scrollThreadToEnd(messagesScrollRef.current, behavior);
		if (isInitialMessagesLoad.current) isInitialMessagesLoad.current = false;
	}, [messages]);
	const sendingRef = (0, import_react.useRef)(false);
	const handleSend = async () => {
		if (!user || !activeConv || !newMessage.trim()) return;
		if (sendingRef.current) return;
		sendingRef.current = true;
		try {
			await sendCurrentMessage();
		} finally {
			sendingRef.current = false;
		}
	};
	const sendCurrentMessage = async () => {
		if (!user || !activeConv) return;
		setSending(true);
		const trimmed = newMessage.trim();
		{
			const verdict = await moderateContent("message", trimmed);
			if (verdict.status === "block") {
				toast$2({
					variant: "destructive",
					title: RETENTION_TITLE.message,
					description: describeRetainedText("message", verdict)
				});
				setSending(false);
				return;
			}
			if (verdict.status === "warning" && verdict.suggestion) toast$2({
				title: "Conseil",
				description: verdict.suggestion
			});
		}
		const { error } = await supabase.from("messages").insert({
			conversation_id: activeConv.id,
			sender_id: user.id,
			content: trimmed
		});
		if (error) {
			logger.error("[Messages] envoi du message a échoué", {
				code: error.code,
				message: error.message
			});
			toast$2({
				variant: "destructive",
				title: "Message non envoyé",
				description: "Votre message a été conservé. Réessayez."
			});
			setSending(false);
			return;
		}
		try {
			await trackFirstAction("message_sent", { conversation_id: activeConv.id });
		} catch {}
		const almaDraft = almaDraftRef.current;
		if (almaDraft && almaDraft.convId === activeConv.id) {
			trackCowrite("sent", almaDraft.moment, { edited: cowriteEdited(almaDraft.text, trimmed) });
			almaDraftRef.current = null;
		}
		setNewMessage("");
		setSending(false);
		loadConversations();
	};
	const handleArchive = async (conv) => {
		if (!user) return;
		const newArchived = conv.archived_by.includes(user.id) ? conv.archived_by.filter((id) => id !== user.id) : [...conv.archived_by, user.id];
		await supabase.from("conversations").update({ archived_by: newArchived }).eq("id", conv.id);
		setConversations((prev) => prev.map((c) => c.id === conv.id ? {
			...c,
			archived_by: newArchived
		} : c));
		if (activeConv?.id === conv.id && !conv.archived_by.includes(user.id)) closeConv();
		toast$2({ title: conv.archived_by.includes(user.id) ? "Conversation désarchivée" : "Conversation archivée" });
	};
	const roleRef = (0, import_react.useRef)(activeRole);
	(0, import_react.useEffect)(() => {
		if (roleRef.current === activeRole) return;
		roleRef.current = activeRole;
		if (routeConvId) navigate("/messages", { replace: true });
		setActiveConv(null);
		loadConversations();
	}, [activeRole]);
	const displayConversations = conversations.filter((conv) => {
		const isArchived = isConversationArchived({
			userId: user?.id || "",
			archivedBy: conv.archived_by,
			sitStatus: conv.sit?.status,
			unreadCount: conv.unread_count,
			lastActivityAt: conv.last_message?.created_at || conv.updated_at
		});
		if (pill === "archived") return isArchived;
		if (isArchived) return false;
		const isMission = !!conv.small_mission_id;
		if (user && !isConversationVisibleInRole({
			userId: user.id,
			userRole: user.role,
			activeRole: effectiveRole,
			ownerId: conv.owner_id,
			sitterId: conv.sitter_id,
			sitId: conv.sit_id,
			smallMissionId: conv.small_mission_id,
			unreadCount: conv.unread_count
		})) return false;
		if (pill === "garde") return !!conv.sit_id;
		if (pill === "mission") return isMission;
		return true;
	}).filter((conv) => {
		if (!searchFilter.trim()) return true;
		const q = searchFilter.toLowerCase();
		const matchName = conv.other_user?.first_name?.toLowerCase().includes(q);
		const matchSit = conv.sit?.title?.toLowerCase().includes(q);
		return matchName || matchSit;
	});
	const showList = !activeConv || !isMobile;
	const lookList = isMobile && isLookOn();
	const lookWaiting = displayConversations.filter((c) => c.unread_count > 0).length;
	const showThread = !!activeConv;
	const activeVideoInviteId = latestVideoInviteId(messages);
	const hiddenCallMsgIds = hiddenSupersededMessageIds(messages, videoCalls);
	const hiddenAfter = /* @__PURE__ */ new Map();
	{
		let head = null;
		for (const m of messages) if (hiddenCallMsgIds.has(m.id)) {
			if (head) hiddenAfter.set(head, (hiddenAfter.get(head) ?? 0) + 1);
		} else head = m.id;
	}
	const callsById = new Map(videoCalls.map((c) => [c.id, c]));
	const liveCall = user ? bannerCall(videoCalls, user.id) : null;
	const otherFirst = capitalize(getMemberDisplayName(activeConv?.other_user ?? null, "votre contact"));
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex h-screen overflow-hidden",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
				name: "robots",
				content: "noindex, nofollow"
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `${isMobile ? "w-full" : "w-80 border-r border-border"} flex flex-col bg-card`,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessagesListSkeleton, {})
			}),
			!isMobile && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex-1 bg-background",
				"aria-hidden": "true"
			})
		]
	});
	const pills = [
		{
			value: "all",
			label: "Tout"
		},
		{
			value: "garde",
			label: "Gardes"
		},
		{
			value: "mission",
			label: "Entraide"
		},
		{
			value: "archived",
			label: "Archivées"
		}
	];
	const renderConvItem = (conv) => {
		const hasUnread = conv.unread_count > 0;
		const appInfo = conv.application_status ? appStatusBadge[conv.application_status] : null;
		const isOwner = conv.owner_id === user?.id;
		const isMission = !!conv.small_mission_id;
		const hasSitContext = !!conv.sit_id;
		const roleLabel = isMission ? conv.small_mission?.title || "Coup de main" : hasSitContext ? conv.sit?.title || (isOwner ? "Votre annonce" : "Vous avez postulé") : null;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "group relative",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => {
					if (convListRef.current) savedScrollRef.current = convListRef.current.scrollTop;
					navigate(`/messages/${conv.id}`);
				},
				className: `w-full flex items-start gap-3 px-4 py-3.5 pr-10 text-left transition-colors ${activeConv?.id === conv.id ? "bg-primary/10" : "hover:bg-primary/5"}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative shrink-0",
					children: [getMemberAvatarUrl(conv.other_user) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: avatarImageUrl(getMemberAvatarUrl(conv.other_user), 44),
						alt: "",
						width: 44,
						height: 44,
						loading: "lazy",
						decoding: "async",
						className: "w-11 h-11 rounded-full object-cover"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-11 h-11 rounded-full bg-secondary/[0.12] flex items-center justify-center text-secondary font-heading text-base",
						children: getMemberInitial(conv.other_user)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProAvatarBadge, {
						status: conv.other_user?.pro_status,
						size: "sm"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 min-w-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `text-[15px] truncate capitalize ${hasUnread ? "font-semibold text-foreground" : "font-medium text-foreground"}`,
									children: capitalize(getMemberDisplayName(conv.other_user, "Utilisateur"))
								}), appInfo && !isMission && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `${appInfo.className} rounded-full px-2 py-0.5 text-xs shrink-0`,
									children: appInfo.label
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-muted-foreground shrink-0",
								children: formatListDate(conv.last_message?.created_at || conv.updated_at)
							})]
						}),
						roleLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-heading italic text-[12px] text-muted-foreground truncate mt-0.5",
							children: roleLabel
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2 mt-1",
							children: [conv.last_message?.is_system ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: `text-sm truncate italic ${hasUnread ? "text-foreground/80" : "text-muted-foreground"}`,
								children: conv.last_message?.content || ""
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: `text-sm truncate ${hasUnread ? "text-foreground font-medium" : "text-muted-foreground"}`,
								children: [conv.last_message?.sender_id === user?.id ? "Vous : " : "", conv.last_message ? conv.last_message.content || "Photo" : "Conversation ouverte"]
							}), hasUnread && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "bg-primary text-primary-foreground text-[10px] rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 shrink-0 font-semibold tabular-nums",
								children: conv.unread_count
							})]
						})
					]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: (e) => {
					e.stopPropagation();
					handleArchive(conv);
				},
				className: "absolute top-2 right-2 p-1 rounded hover:bg-accent opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-opacity",
				title: conv.archived_by.includes(user?.id || "") ? "Désarchiver" : "Archiver",
				"aria-label": conv.archived_by.includes(user?.id || "") ? "Désarchiver cette conversation" : "Archiver cette conversation",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Archive, {
					className: "h-3.5 w-3.5 text-muted-foreground",
					"aria-hidden": "true"
				})
			})]
		}, conv.id);
	};
	const renderLookItem = (conv, i, arr) => {
		const hasUnread = conv.unread_count > 0;
		const avatar = getMemberAvatarUrl(conv.other_user);
		const context = lookConversationContext(conv);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			"data-testid": "conversation-look-row",
			onClick: () => {
				if (convListRef.current) savedScrollRef.current = convListRef.current.scrollTop;
				navigate(`/messages/${conv.id}`);
			},
			className: `flex min-h-[84px] w-full items-center gap-3 py-2 text-left ${i < arr.length - 1 ? "border-b border-border" : ""}`,
			children: [
				avatar ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: avatarImageUrl(avatar, 104),
					alt: "",
					width: 52,
					height: 52,
					loading: "lazy",
					decoding: "async",
					className: "h-[52px] w-[52px] shrink-0 rounded-full object-cover"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					className: "flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full bg-secondary/[0.12] font-heading text-lg text-secondary",
					children: getMemberInitial(conv.other_user)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "flex min-w-0 flex-1 flex-col gap-0.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex items-baseline justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `truncate text-[18px] ${hasUnread ? "font-bold" : "font-semibold"} text-foreground`,
								children: capitalize(getMemberDisplayName(conv.other_user, "Utilisateur"))
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "shrink-0 text-[15px] text-muted-foreground",
								children: formatListDate(conv.last_message?.created_at || conv.updated_at)
							})]
						}),
						context && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "truncate text-[15px] font-semibold text-[#8A5D3B]",
							children: context
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: `truncate text-[16px] ${hasUnread ? "text-foreground" : "text-muted-foreground"}`,
							children: [conv.last_message?.sender_id === user?.id ? "Vous : " : "", conv.last_message ? conv.last_message.content || "Photo" : "Conversation ouverte"]
						})
					]
				}),
				hasUnread ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "h-3 w-3 shrink-0 rounded-full bg-secondary",
					"aria-label": `${conv.unread_count} non lu${conv.unread_count > 1 ? "s" : ""}`
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "w-3 shrink-0",
					"aria-hidden": "true"
				})
			]
		}, conv.id);
	};
	const renderGroup = (key, title, convs, unreadCount, _icon) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-label": title,
		className: "pt-5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "px-4 pb-2 flex items-center gap-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "h-px w-3.5 bg-secondary/60",
					"aria-hidden": "true"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-[11px] font-bold uppercase tracking-[0.16em] text-secondary m-0 truncate flex-1",
					children: title
				}),
				unreadCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "bg-primary text-primary-foreground rounded-full min-w-[18px] h-[18px] px-1 text-[10px] flex items-center justify-center font-semibold shrink-0 tabular-nums",
					"aria-label": `${unreadCount} non lu${unreadCount > 1 ? "s" : ""}`,
					children: unreadCount
				})
			]
		}), convs.map(renderConvItem)]
	}, key);
	const groups = /* @__PURE__ */ new Map();
	const noSitGroup = [];
	displayConversations.forEach((conv) => {
		if (conv.sit_id && conv.sit?.title) {
			const existing = groups.get(conv.sit_id);
			if (existing) {
				existing.convs.push(conv);
				existing.unreadCount += conv.unread_count;
			} else groups.set(conv.sit_id, {
				title: conv.sit.title,
				convs: [conv],
				unreadCount: conv.unread_count
			});
		} else noSitGroup.push(conv);
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
		title: "Messages",
		description: "Vos échanges avec les membres de Guardiens.",
		noindex: true,
		nofollow: true,
		noCanonical: true
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: isMobile && !activeConv ? "flex flex-col md:h-screen md:flex-row md:overflow-hidden" : "flex h-[calc(100svh-var(--app-topbar-h,0px))] md:h-screen overflow-hidden",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
				name: "robots",
				content: "noindex, nofollow"
			}) }),
			showList && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `${isMobile && activeConv ? "hidden" : ""} ${isMobile ? "w-full" : "w-80 border-r border-border"} flex flex-col bg-card`,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "sticky top-[var(--app-topbar-h,0px)] md:top-0 z-10 bg-card border-b border-border px-4 pt-3 pb-3 space-y-3",
						children: lookList ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col gap-1",
							"data-testid": "messages-look-head",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "m-0 font-heading text-[26px] font-semibold leading-tight",
								children: pill === "archived" ? "Conversations archivées" : "Messages"
							}), pill === "archived" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setPill("all"),
								className: "flex min-h-[44px] w-fit items-center text-[16px] font-semibold text-primary underline underline-offset-4",
								children: "Revenir aux conversations"
							}) : lookWaiting > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[16px] text-muted-foreground",
								children: [
									lookWaiting,
									" ",
									lookWaiting > 1 ? "conversations attendent" : "conversation attend",
									" votre lecture"
								]
							}) : null]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-end justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
									className: "font-heading text-[20px] font-semibold leading-tight truncate",
									children: "Vos échanges"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[12px] text-muted-foreground truncate shrink-0 pb-0.5",
									children: effectiveRole === "owner" ? "Espace propriétaire" : "Espace gardien"
								})]
							}),
							conversations.length >= 5 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: searchFilter,
								onChange: (e) => setSearchFilter(e.target.value),
								placeholder: "Filtrer par annonce ou prénom…",
								"aria-label": "Filtrer les conversations par annonce ou prénom",
								className: "h-9 text-xs rounded-full w-full bg-background"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex items-center gap-2 overflow-x-auto no-scrollbar",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex gap-1.5 shrink-0",
									role: "tablist",
									"aria-label": "Filtrer les conversations",
									children: pills.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										role: "tab",
										"aria-selected": pill === p.value,
										onClick: () => setPill(p.value),
										className: `rounded-full px-3 py-1 text-xs leading-5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${pill === p.value ? "bg-primary/10 text-primary font-medium" : "border border-border text-muted-foreground hover:border-primary"}`,
										children: p.label
									}, p.value))
								})
							})
						] })
					}),
					unavailableConvId && !activeConv && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						role: "status",
						"data-testid": "conversation-other-account",
						className: "mx-4 mt-3 rounded-xl border border-border bg-background p-4 space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-heading text-[16px] font-semibold leading-snug",
								children: "Cette conversation est rattachée à un autre compte"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-muted-foreground",
								children: [
									"Vous êtes connecté avec ",
									user?.email || "un autre compte",
									". Pour la lire, connectez-vous avec le compte qui a reçu l'email."
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									className: "min-h-[44px]",
									onClick: async () => {
										const next = `/messages/${unavailableConvId}`;
										setUnavailableConvId(null);
										await logout();
										navigate(`/login?redirect=${encodeURIComponent(next)}`, { replace: true });
									},
									children: "Changer de compte"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "outline",
									className: "min-h-[44px]",
									onClick: () => {
										setUnavailableConvId(null);
										navigate("/messages", { replace: true });
									},
									children: "Rester sur ce compte"
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						ref: (el) => {
							convListRef.current = el;
							if (el && savedScrollRef.current > 0) el.scrollTop = savedScrollRef.current;
						},
						className: isMobile ? "pb-[calc(var(--bottom-nav-h,0px)+1rem+env(safe-area-inset-bottom))]" : "flex-1 overflow-y-auto overflow-x-hidden md:pb-0",
						role: "region",
						"aria-label": "Liste des conversations",
						children: displayConversations.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "p-4",
							children: pill === "archived" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
								illustration: "sleepingCat",
								title: "Vos conversations archivées",
								description: "Elles se rangent ici quand vous les archivez."
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
								illustration: isMobile ? "emptyMailbox" : void 0,
								title: pill === "mission" ? "Vos échanges d'entraide" : pill === "garde" ? "Vos échanges de garde" : "Vos conversations commencent ici",
								description: pill === "mission" ? "Ils s'affichent ici dès qu'un voisin vous répond ou que vous proposez un coup de main." : "Vos conversations avec les gardiens et propriétaires s'affichent ici.",
								actionLabel: pill === "mission" ? "Voir l'entraide" : "Découvrir les annonces",
								actionTo: pill === "mission" ? "/petites-missions" : "/search"
							})
						}) : lookList ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-col px-4",
							"data-testid": "messages-look-list",
							children: (() => {
								const ordered = lookConversationOrder(displayConversations);
								const shown = lookShowAll ? ordered : ordered.slice(0, 10);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
									shown.map(renderLookItem),
									ordered.length > shown.length && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setLookShowAll(true),
										"data-testid": "messages-look-more",
										className: "mt-3 flex min-h-[52px] w-full items-center justify-center rounded-xl border border-dashed border-[#CFC4B3] text-[17px] font-semibold text-foreground",
										children: [
											"Conversations plus anciennes (",
											ordered.length - shown.length,
											")"
										]
									}),
									pill !== "archived" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setPill("archived"),
										className: "mt-2 flex min-h-[48px] w-fit items-center text-[16px] text-muted-foreground underline underline-offset-4",
										children: "Conversations archivées"
									})
								] });
							})()
						}) : effectiveRole === "sitter" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: displayConversations.map(renderConvItem) }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [Array.from(groups.entries()).map(([sitId, g]) => renderGroup(sitId, g.title, g.convs, g.unreadCount, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(House, { className: "h-3.5 w-3.5 text-muted-foreground shrink-0" }))), noSitGroup.length > 0 && renderGroup("no-sit", "Autres échanges", noSitGroup, noSitGroup.reduce((s, c) => s + c.unread_count, 0), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeartHandshake, { className: "h-3.5 w-3.5 text-muted-foreground shrink-0" }))] })
					})
				]
			}),
			showThread ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `${isMobile ? "w-full" : "flex-1"} flex flex-col bg-background relative`,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConversationHeader, {
						conv: activeConv,
						userId: user?.id,
						userRole: effectiveRole,
						isMobile,
						onBack: closeConv,
						onArchive: () => activeConv && handleArchive(activeConv),
						onActionDone: () => {
							loadConversations();
							if (activeConv) loadMessages(activeConv.id);
						},
						otherUserRating: activeConv.other_user_rating,
						isFounder: activeConv.other_user?.is_founder || false,
						isEmergencySitter: activeConv.other_user_is_emergency,
						onBlock: () => {
							closeConv();
							loadConversations();
						}
					}),
					activeConv.small_mission_id && user?.id && activeConv.other_user?.id && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MissionChooseBanner, {
						missionId: activeConv.small_mission_id,
						userId: user.id,
						otherUserId: activeConv.other_user.id,
						otherFirstName: activeConv.other_user.first_name,
						onChosen: () => {
							loadConversations();
							loadMessages(activeConv.id);
						}
					}),
					liveCall && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: `/appel/${liveCall.id}`,
						className: "flex min-h-[52px] items-center gap-2.5 border-b border-[#C9DCCF] bg-[#E3EDE6] px-4 text-foreground",
						"data-testid": "video-call-banner",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, {
								className: "h-5 w-5 shrink-0 text-primary",
								"aria-hidden": "true"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex-1 text-[15px]",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: ["Appel avec ", otherFirst] }),
									" ",
									liveCall.is_now ? "maintenant" : relativeWhen(new Date(liveCall.slot_at))
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[15px] font-bold text-primary",
								children: "Rejoindre"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						ref: messagesScrollRef,
						onScroll: handleMessagesScroll,
						className: "flex-1 overflow-y-auto space-y-0 pb-4 bg-background",
						role: "log",
						"aria-live": "polite",
						"aria-relevant": "additions",
						"aria-label": "Historique des messages",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContactSharingNotice, { conversationId: activeConv.id }),
							(activeConv.sit?.status === "confirmed" || activeConv.sit?.status === "in_progress") && activeConv.sit?.property_id && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HouseGuideBlock, {
								propertyId: activeConv.sit.property_id,
								ownerFirstName: activeConv.owner_id === user?.id ? null : activeConv.other_user?.first_name ?? null
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-4 space-y-1",
								"data-alma-safe-area": true,
								children: [
									messages.length === 0 && !hasMoreMessages && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-col items-center justify-center py-16 px-6 text-center gap-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center",
												"aria-hidden": "true",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, {
													className: "h-6 w-6 text-primary/50",
													strokeWidth: 1.5,
													"aria-hidden": "true"
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm font-medium text-foreground",
												children: "Démarrez la conversation"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-xs text-muted-foreground max-w-[220px] leading-relaxed",
												children: [
													"Présentez-vous et dites en quelques mots ce qui vous a amené à contacter ",
													capitalize(getMemberDisplayName(activeConv.other_user, "cette personne")),
													"."
												]
											})
										]
									}),
									hasMoreMessages && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex justify-center py-2",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											variant: "ghost",
											size: "sm",
											onClick: loadOlderMessages,
											disabled: loadingMoreMessages,
											className: "text-xs text-muted-foreground gap-2",
											children: [loadingMoreMessages && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
												className: "h-3 w-3 animate-spin",
												"aria-hidden": "true"
											}), loadingMoreMessages ? "Chargement…" : "Voir messages plus anciens"]
										})
									}),
									messages.map((msg, idx) => {
										const prevMsg = idx > 0 ? messages[idx - 1] : null;
										const showDaySep = !prevMsg || !isSameDay(new Date(msg.created_at), new Date(prevMsg.created_at));
										const isMe = msg.sender_id === user?.id;
										const nextMsg = idx < messages.length - 1 ? messages[idx + 1] : null;
										const isLastInGroup = !nextMsg || nextMsg.sender_id !== msg.sender_id || !isSameDay(new Date(msg.created_at), new Date(nextMsg.created_at));
										if (hiddenCallMsgIds.has(msg.id)) return null;
										const callId = msg.metadata?.kind === "video_call" ? msg.metadata.call_id : void 0;
										if (callId && user) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [showDaySep && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DaySeparator, { date: msg.created_at }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VideoCallCard, {
											call: callsById.get(callId),
											userId: user.id,
											otherFirstName: otherFirst,
											hiddenCount: hiddenAfter.get(msg.id) ?? 0,
											onChanged: () => {
												reloadVideoCalls();
												loadConversations();
											},
											onOtherTime: (id) => {
												setVideoAnswerCallId(id);
												setVideoSheetOpen(true);
											},
											onNewProposal: () => {
												setVideoAnswerCallId(null);
												setVideoSheetOpen(true);
											}
										})] }, msg.id);
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [showDaySep && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DaySeparator, { date: msg.created_at }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: isLastInGroup ? "pb-2" : "pb-0.5",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageBubble, {
												msg,
												isMe,
												isLastInGroup,
												readerRole: activeConv.owner_id === user?.id ? "proprio" : "gardien",
												canSaveToGallery: canSaveToGallery && isMe && !!msg.photo_url,
												isInGallery: !!msg.photo_url && galleryUrls.has(msg.photo_url),
												savingToGallery: !!msg.photo_url && savingGalleryUrl === msg.photo_url,
												onSaveToGallery: handleSaveToGallery,
												videoInviteState: isVideoInvite(msg) ? videoInviteState(msg, activeVideoInviteId) : void 0
											})
										})] }, msg.id);
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { ref: messagesEndRef })
								]
							})
						]
					}),
					showScrollBtn && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: scrollToBottom,
						"aria-label": "Défiler jusqu'aux derniers messages",
						className: "absolute bottom-24 right-4 z-20 bg-card border border-border shadow-md rounded-full w-10 h-10 flex items-center justify-center text-muted-foreground hover:bg-accent transition-all",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
							className: "h-[18px] w-[18px]",
							"aria-hidden": "true"
						})
					}),
					effectiveRole === "sitter" && !hasAccess && !activeConv.small_mission_id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "border-t border-border bg-background p-4 mb-16 md:mb-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-secondary/[0.12] border border-secondary/30 rounded-2xl p-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-heading text-[16px] font-semibold text-foreground",
									children: "Cette conversation vous attend."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[12.5px] text-muted-foreground mt-1 leading-relaxed",
									children: "L'espace gardien ouvre les réponses aux annonces de garde."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/mon-abonnement",
									className: "inline-block mt-2 text-[12px] font-bold text-primary hover:underline",
									children: "Voir mon accès"
								})
							]
						})
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						messagesLoadedFor === activeConv.id && messages.length === 0 && user && activeConv.other_user?.id && (activeConv.sit_id || activeConv.small_mission_id) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaMessageOpener, {
							audience: activeConv.owner_id === user.id ? "owner" : "sitter",
							otherFirstName: activeConv.other_user?.first_name,
							sitId: activeConv.sit_id,
							missionId: activeConv.small_mission_id,
							otherUserId: activeConv.other_user.id,
							onDraftReady: (text) => {
								setNewMessage(text);
								almaDraftRef.current = {
									convId: activeConv.id,
									text,
									moment: "premier_message"
								};
							}
						}),
						user && activeConv.other_user?.id && shouldOfferApplicationReply({
							loaded: messagesLoadedFor === activeConv.id,
							isOwner: activeConv.owner_id === user.id,
							sitId: activeConv.sit_id,
							applicationStatus: activeConv.application_status ?? null,
							myMessages: messages.filter((m) => m.sender_id === user.id && !m.is_system).length,
							theirMessages: messages.filter((m) => m.sender_id !== user.id && !m.is_system).length
						}) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaMessageOpener, {
							mode: "reply_application",
							audience: "owner",
							otherFirstName: activeConv.other_user?.first_name,
							sitId: activeConv.sit_id,
							otherUserId: activeConv.other_user.id,
							onDraftReady: (text) => {
								setNewMessage(text);
								almaDraftRef.current = {
									convId: activeConv.id,
									text,
									moment: "reponse_candidature"
								};
							}
						}, `reply-${activeConv.id}`),
						user && activeConv.owner_id === user.id && messages.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaStagnantConversationWhisper, {
							conversationId: activeConv.id,
							audience: "owner",
							otherFirstName: activeConv.other_user?.first_name ?? null,
							messages,
							applicationStatus: activeConv.application_status ?? null,
							sitStartDate: activeConv.sit?.start_date ?? null,
							onProposeMeeting: (tpl) => {
								setNewMessage(tpl);
								setTimeout(() => {
									document.querySelector("textarea[placeholder], textarea")?.focus();
								}, 0);
							}
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageComposer, {
							value: newMessage,
							onChange: setNewMessage,
							onSend: handleSend,
							onProposeVideoCall: () => {
								setVideoAnswerCallId(null);
								setVideoSheetOpen(true);
							},
							videoLabel: !isMobile,
							onPickPhoto: async (file) => {
								if (!user || !activeConv) return;
								const fail = (stage, err) => {
									trackEvent("message_photo_upload_failed", { metadata: uploadFailureMetadata(file, stage, err) });
									toast$2({
										title: t("upload.photo_failed"),
										variant: "destructive"
									});
								};
								let toUpload;
								try {
									toUpload = await compressMessagePhotoFile(file);
								} catch (err) {
									fail("compress", err);
									return;
								}
								const ext = toUpload.name.split(".").pop();
								const path = `${user.id}/messages/${activeConv.id}/${Date.now()}.${ext}`;
								const { error } = await supabase.storage.from("property-photos").upload(path, toUpload);
								if (error) {
									fail("upload", error);
									return;
								}
								const { data: urlData } = supabase.storage.from("property-photos").getPublicUrl(path);
								await supabase.from("messages").insert({
									conversation_id: activeConv.id,
									sender_id: user.id,
									content: "",
									photo_url: urlData.publicUrl
								});
								await supabase.from("conversations").update({ updated_at: (/* @__PURE__ */ new Date()).toISOString() }).eq("id", activeConv.id);
								loadConversations();
							},
							sending
						})
					] }),
					user && activeConv.other_user?.id && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VideoCallSheet, {
						open: videoSheetOpen,
						onOpenChange: setVideoSheetOpen,
						conversationId: activeConv.id,
						otherFirstName: otherFirst,
						context: activeConv.sit_id ? "garde" : activeConv.small_mission_id ? "entraide" : "autre",
						answerCallId: videoAnswerCallId,
						onSent: () => {
							loadMessages(activeConv.id);
							reloadVideoCalls();
							loadConversations();
						}
					})
				]
			}) : !isMobile ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex-1 flex flex-col items-center justify-center h-full bg-background",
				children: (() => {
					const isOwnerActive = effectiveRole === "owner";
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
						illustration: "emptyMailbox",
						title: "Vos échanges",
						description: "Sélectionnez une conversation ou lancez une recherche pour démarrer un échange.",
						actionLabel: pill === "mission" ? "Voir l'entraide" : isOwnerActive ? "Trouver un gardien" : "Rechercher une annonce",
						actionTo: pill === "archived" ? void 0 : pill === "mission" ? "/petites-missions" : isOwnerActive ? "/recherche-gardiens" : "/search"
					});
				})()
			}) : null
		]
	})] });
};
//#endregion
export { Messages as default };
