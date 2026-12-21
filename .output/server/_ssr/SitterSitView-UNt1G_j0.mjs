import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { c as useSearchParams, o as useNavigate$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { o as pinceauProps, r as isLookOn } from "./lookPreview-BVTqDLEb.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { o as useTranslation } from "./react-DN1aXhBb.mjs";
import { c as trackEvent, s as trackCtaClick } from "./analytics-B-PSPMub.mjs";
import { a as fetchMySitterProfile, i as fetchMyProfile, m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { n as ArchiveX, t as UserCheck } from "../_libs/lucide-react3.mjs";
import { t as ArrowLeft } from "../_libs/lucide-react5.mjs";
import { t as CalendarDays } from "../_libs/lucide-react23.mjs";
import { t as Camera } from "../_libs/lucide-react26.mjs";
import { t as Check } from "../_libs/lucide-react31.mjs";
import { t as CircleCheck } from "../_libs/lucide-react38.mjs";
import { t as CircleX } from "../_libs/lucide-react43.mjs";
import { t as Clock } from "../_libs/lucide-react46.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { t as MapPin } from "../_libs/lucide-react106.mjs";
import { t as PawPrint } from "../_libs/lucide-react120.mjs";
import { t as Users } from "../_libs/lucide-react161.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { c as SelectValue, i as SelectItem, n as SelectContent, s as SelectTrigger, t as Select } from "./select-Cd8WiE0p.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { a as DialogHeader, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-BQ_bUnUG.mjs";
import { a as SheetHeader, i as SheetDescription, o as SheetTitle, r as SheetContent, t as Sheet } from "./sheet-DGgMQ8EH.mjs";
import { t as Label } from "./label-BPuF5-mq.mjs";
import { t as PostalCodeCityFields } from "./PostalCodeCityFields-BJsEPaHh.mjs";
import { o as petSpeciesLabel } from "./petLabels-DCdS3d38.mjs";
import { t as avatarImageUrl } from "./storageImage-nyidlxFN.mjs";
import { r as daysBetween, t as calendarDate } from "./calendarDate-DnA-j8WG.mjs";
import { t as useIsMobile } from "./use-mobile-BHjt32rF.mjs";
import { n as useToast } from "./use-toast-KrvZ-dr_.mjs";
import { o as buildPopularSitWhisper, s as buildReactiveOwnerWhisper, u as useAlma } from "./AlmaContext-3ziw3f-P.mjs";
import { t as LookFold } from "./LookFold-CeoG7Uzf.mjs";
import { a as startConversationAndNavigate, i as startConversation } from "./conversation-CF0uIE-S.mjs";
import { n as publicFirstName } from "./displayName-Cn8PBXP8.mjs";
import { t as LazyAccordDeGarde } from "./LazyAccordDeGarde-BYQz-cnS.mjs";
import { t as VerifiedBadge } from "./VerifiedBadge-BqKK3-W1.mjs";
import { t as useAffinityWithShadow } from "./useAffinityWithShadow-BPf54xfY.mjs";
import { i as moderateContent, r as describeRetainedText } from "./moderation-9YaRgA8i.mjs";
import { t as useAccessLevel } from "./useAccessLevel-Y5kMRPHt.mjs";
import { s as readFiche1Preview } from "./fiche1-CUnFDSUc.mjs";
import { n as applicationAvailability } from "./applicationCap-CWJHsmab.mjs";
import ApplicationModal, { t as SitCarNeed } from "./ApplicationModal-DelGIgUv.mjs";
import { a as INTEREST_OPTIONS, f as SITTER_ANIMAL_TYPES_OPTIONS, o as LANGUAGE_OPTIONS, s as LIFE_PACE_OPTIONS } from "./profileMatchingOptions-CXbqum9C.mjs";
import { n as deriveCategoriesFromCompetences } from "./categories-D1okexcP.mjs";
import { t as ChipSelect } from "./ChipSelect-CxcT3Aqa.mjs";
import { t as AffinityRing } from "./AffinityRing-7-I2rchn.mjs";
import "../_i18n-ns_application_cap-ToPiA1Of.mjs";
import { t as AccessGateBanner } from "./AccessGateBanner-Cvs89nNM.mjs";
import { n as SectionHeader } from "./SitterMatchSection-BFF9tujO.mjs";
import { t as FavoriteButton } from "./FavoriteButton-BgfVcpeD.mjs";
import { t as markHouseGuideRead } from "./houseGuideRead-1THa7cbZ.mjs";
import { n as isStartedOpenSit } from "./sitStarted-RXJsl3HM.mjs";
import { u as proposalPeriod } from "./sitProposal-BjgVfnKh.mjs";
import { i as showsOwnerResponsePending, r as hasOwnerResponsePending, t as OWNER_RESPONSE_PENDING_LABEL } from "./ownerResponsePending-aI0_jR1x.mjs";
import { n as fetchValidatedCompetenceLabels, t as CompetenceAutocomplete } from "./CompetenceAutocomplete-B3PHUzai.mjs";
import { a as SitFooterReassurance, c as useSitDerived, i as SitDetailHeader, n as PostConfirmationChecklist, o as SitImmersiveBody, r as ReviewsTab, s as SitImmersiveHero, t as CancelSitModal } from "./ReviewsTab-Cd0Pttni.mjs";
import { t as PushMomentOffer } from "./PushMomentOffer-BMZpaptY.mjs";
import PrepareSitSheet from "./PrepareSitSheet-BwQ0rUJS.mjs";
import { a as invitationErrorMessage, c as markSitInvitationViewed, i as invitationBannerState, l as respondSitInvitation, n as defaultDeclineMessage, o as invitationFailureReason, r as fetchMySitInvitation, s as invitationQuote, t as DECLINE_LABEL, u as respondedDayLabel } from "./sitInvitation-CoUGxNYP.mjs";
import { n as SitterGallery, r as useSitterProfile, t as GenerateBioButton } from "./useSitterProfile-DXDLHe4u.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/SitterSitView-UNt1G_j0.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot CAND1 (16/11/2026) : accusé de réception lu par le candidat sous
* « Candidature envoyée ». Une candidate a écrit le 16/11 : « Je n'arrive pas
* à savoir si ma candidature est arrivée jusqu'à vous alors je recommence. »
* La phrase dit quand la candidature est arrivée et si le propriétaire l'a
* ouverte (applications.viewed_at), sans genre ni promesse de réponse.
*/
var DAY_FMT = new Intl.DateTimeFormat("fr-FR", {
	day: "numeric",
	month: "long",
	timeZone: "Europe/Paris"
});
var KEY_FMT = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" });
function dayLabel(iso, now) {
	const d = new Date(iso);
	if (Number.isNaN(d.getTime())) return "";
	const key = KEY_FMT.format(d);
	if (key === KEY_FMT.format(now)) return "aujourd'hui";
	if (key === KEY_FMT.format(/* @__PURE__ */ new Date(now.getTime() - 864e5))) return "hier";
	return `le ${DAY_FMT.format(d)}`;
}
/** Statuts pour lesquels la phrase a un sens : candidature encore ouverte. */
var OPEN_STATUSES = /* @__PURE__ */ new Set([
	"pending",
	"viewed",
	"discussing"
]);
function applicationReceiptLine(input, now = /* @__PURE__ */ new Date()) {
	const status = input.status ?? "pending";
	if (!OPEN_STATUSES.has(status)) return null;
	const name = (input.ownerFirstName ?? "").trim();
	return `${`Votre candidature est arrivée ${name ? `chez ${name}` : "chez le propriétaire"} ${input.createdAt ? dayLabel(input.createdAt, now) : "à l'instant"}`.trim()}${input.viewedAt ? `, ouverte ${dayLabel(input.viewedAt, now)}.` : status === "pending" ? ", pas encore ouverte." : "."}`;
}
/**
* Lot REL1 : mention lue par le seul candidat, sous « Candidature envoyée ».
* Un gardien sans candidature en attente sur l'annonce ne lit rien.
*/
function OwnerResponsePendingNote({ sitId, applicationStatus, className = "" }) {
	const open = applicationStatus === "pending" || applicationStatus === "viewed";
	const [marked, setMarked] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		let alive = true;
		setMarked(false);
		if (!open || !sitId) return;
		hasOwnerResponsePending(sitId).then((value) => {
			if (alive) setMarked(value);
		});
		return () => {
			alive = false;
		};
	}, [sitId, open]);
	if (!showsOwnerResponsePending(applicationStatus, marked)) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		"data-testid": "owner-response-pending",
		className: `inline-flex items-center gap-1.5 text-sm text-muted-foreground ${className}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, {
			className: "h-4 w-4 shrink-0",
			"aria-hidden": "true"
		}), OWNER_RESPONSE_PENDING_LABEL]
	});
}
/** ?fiche=off (aperçu FICHE1) retire aussi FICHE2 pour la session. */
function fiche2Active(live = true, preview = readFiche1Preview()) {
	if (preview === "off") return false;
	return live;
}
var WAITING = /* @__PURE__ */ new Set([
	"pending",
	"viewed",
	"discussing"
]);
var CLOSED_SIT = /* @__PURE__ */ new Set([
	"cancelled",
	"expired",
	"archived",
	"completed",
	"confirmed",
	"in_progress",
	"draft"
]);
/**
* État de la fiche pour un gardien qui a une candidature sur cette annonce.
* null : pas de candidature, ou une candidature annulée qu'il peut redéposer
* (la carte de l'ancienne fiche garde le bouton « Candidater de nouveau »).
*/
function fiche2State(input) {
	const sit = String(input.sitStatus ?? "");
	const app = input.applicationStatus ?? (input.hasApplied ? "pending" : null);
	if (!app) return null;
	if (app === "accepted") {
		if (sit === "confirmed") return "chosen";
		if (sit === "in_progress") return "in_progress";
		if (sit === "completed" || sit === "archived") return "after";
		if (sit === "published") return "waiting";
		return "closed";
	}
	if (input.canReapply) return null;
	if (WAITING.has(app) && sit === "published") return "waiting";
	if (app === "cancelled" || app === "rejected") return "closed";
	if (WAITING.has(app) && CLOSED_SIT.has(sit)) return "closed";
	return null;
}
/** Jour de garde (1 le premier jour) et durée, en jours calendaires. */
function sitDay(startDate, endDate, today = /* @__PURE__ */ new Date()) {
	if (!startDate || !endDate) return null;
	const d = (iso) => {
		const [y, m, day] = iso.slice(0, 10).split("-").map(Number);
		return Date.UTC(y, m - 1, day);
	};
	const t = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
	const total = Math.round((d(endDate) - d(startDate)) / 864e5) + 1;
	const day = Math.round((t - d(startDate)) / 864e5) + 1;
	if (total < 1) return null;
	return {
		day: Math.min(Math.max(day, 1), total),
		total
	};
}
/** Jours avant le début, 0 le jour même, null sans date. */
function daysUntil(startDate, today = /* @__PURE__ */ new Date()) {
	if (!startDate) return null;
	const [y, m, day] = startDate.slice(0, 10).split("-").map(Number);
	const t = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
	return Math.round((Date.UTC(y, m - 1, day) - t) / 864e5);
}
function untilLabel(n) {
	if (n === null) return null;
	if (n <= 0) return "aujourd'hui";
	if (n === 1) return "demain";
	return `dans ${n} jours`;
}
/** « Eristoff et Minoush », « Eristoff, Minoush et Lila ». */
function petNamesSentence(names) {
	const clean = names.map((n) => (n ?? "").trim()).filter(Boolean);
	if (clean.length <= 1) return clean[0] ?? "";
	return `${clean.slice(0, -1).join(", ")} et ${clean[clean.length - 1]}`;
}
/** Message prêt pour demander le guide de la maison (choix 1). */
function guideRequestMessage(ownerFirstName, sitterFirstName) {
	return `${ownerFirstName ? `Bonjour ${ownerFirstName},` : "Bonjour,"}\n\nPour bien préparer la garde, pourriez-vous remplir le guide de la maison sur Guardiens ? L'adresse exacte, les codes, le wifi, le vétérinaire et les contacts utiles y trouvent leur place, et je pourrai le relire avant d'arriver.\n\nMerci beaucoup !${sitterFirstName ? `\n\n${sitterFirstName}` : ""}`;
}
var norm = (s) => (s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase();
function overlaps(a, b) {
	if (!a.start || !a.end || !b.start || !b.end) return false;
	return a.start.slice(0, 10) <= b.end.slice(0, 10) && b.start.slice(0, 10) <= a.end.slice(0, 10);
}
/**
* Choix 4 : mêmes dates dans la même ville, puis même ville, puis mêmes dates
* dans le même département, puis même département ; à rang égal, la garde qui
* commence la première. Les autres ne sont pas proposées.
*/
function rankNearbySits(ref, sits, limit = 3) {
	const refCity = norm(ref.city);
	const refDep = (ref.departement_code ?? "").trim();
	const refDates = {
		start: ref.start_date,
		end: ref.end_date
	};
	const rank = (s) => {
		const sameCity = !!refCity && norm(s.city) === refCity;
		const sameDep = !!refDep && (s.departement_code ?? "").trim() === refDep;
		const sameDates = overlaps(refDates, {
			start: s.start_date,
			end: s.end_date
		});
		if (sameCity && sameDates) return 0;
		if (sameCity) return 1;
		if (sameDep && sameDates) return 2;
		if (sameDep) return 3;
		return null;
	};
	return sits.filter((s) => s.id !== ref.id).map((s) => ({
		s,
		r: rank(s)
	})).filter((x) => x.r !== null).sort((a, b) => a.r - b.r || String(a.s.start_date ?? "").localeCompare(String(b.s.start_date ?? ""))).slice(0, limit).map((x) => x.s);
}
/** Recherche de gardes préremplie (même ville, mêmes dates). */
function similarSearchHref(city, startDate, endDate) {
	const params = new URLSearchParams();
	if (city && city.trim()) params.set("ville", city.trim());
	if (startDate) params.set("debut", startDate);
	if (endDate) params.set("fin", endDate);
	const qs = params.toString();
	return qs ? `/search?${qs}` : "/search";
}
/** Titre de la carte « close » selon la raison. */
function closedTitle(input) {
	const who = input.ownerFirstName || "Le propriétaire";
	const sit = String(input.sitStatus ?? "");
	if (input.applicationStatus === "cancelled") return "Vous avez retiré votre candidature";
	if (sit === "cancelled") return `${who} a annulé cette garde`;
	if (sit === "expired") return "Les dates de cette garde sont passées";
	if (sit === "draft") return input.unpublishedReason === "found_offline" || input.unpublishedReason === "found_onplatform" ? `${who} a trouvé son gardien` : `${who} a retiré son annonce`;
	return `${who} a choisi un autre gardien`;
}
/**
* Lot FICHE2 (16/12/2026, maquettes « v9 · Après la candidature ») : en tête
* de la fiche, la carte qui dit où en est le gardien, et au téléphone la barre
* fixée qui porte le geste de cet état.
*/
var day = (iso, withDay = true) => {
	if (!iso) return "";
	try {
		return format(calendarDate(iso), withDay ? "EEEE d MMMM" : "d MMMM", { locale: fr });
	} catch {
		return "";
	}
};
/** « du mardi 23 au jeudi 25 décembre » (mois répété seulement s'il change). */
function sitRangeLabel(start, end) {
	if (!start || !end) return "";
	try {
		const s = calendarDate(start);
		const e = calendarDate(end);
		const sameMonth = s.getMonth() === e.getMonth() && s.getFullYear() === e.getFullYear();
		return `du ${format(s, sameMonth ? "EEEE d" : "EEEE d MMMM", { locale: fr })} au ${format(e, "EEEE d MMMM", { locale: fr })}`;
	} catch {
		return "";
	}
}
var eyebrowCls = "text-[13px] font-bold uppercase tracking-[0.12em]";
var titleCls = "mt-1.5 font-heading text-[23px] md:text-[26px] font-semibold leading-tight";
var lineCls = "mt-2 text-[17px] leading-relaxed text-foreground/85";
var linkCls = "inline-flex min-h-[44px] items-center text-[17px] font-semibold text-primary hover:underline underline-offset-4";
function Fiche2StatusCard(p) {
	const today = p.today ?? /* @__PURE__ */ new Date();
	const owner = p.ownerFirstName;
	const pets = petNamesSentence(p.petNames);
	const range = sitRangeLabel(p.startDate, p.endDate);
	const desktopPrimary = (label, onClick, testid) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
		className: "mt-4 hidden md:inline-flex h-12 rounded-full px-8 text-base font-semibold",
		onClick,
		"data-testid": testid,
		children: label
	});
	if (p.state === "waiting") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mt-4 mb-6 rounded-[18px] border border-border border-l-[5px] border-l-primary bg-card p-5",
		"data-testid": "fiche2-card",
		"data-state": "waiting",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: cn(eyebrowCls, "text-primary"),
				children: "Votre candidature"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				className: titleCls,
				children: ["Votre mot est chez ", owner]
			}),
			p.receiptLine && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: lineCls,
				"data-testid": "application-receipt-line",
				children: p.receiptLine
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 text-[16px] leading-relaxed text-muted-foreground",
				children: [owner, " choisit son gardien parmi les candidatures. Sa réponse arrive dans vos messages et sur ce téléphone."]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OwnerResponsePendingNote, {
				sitId: p.sitId,
				applicationStatus: p.applicationStatus,
				className: "mt-2 text-left"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-2 flex flex-col items-start",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: linkCls,
					onClick: p.onOpenConversation,
					"data-testid": "fiche2-read-message",
					children: "Relire mon message"
				}), p.onWithdraw && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "inline-flex min-h-[44px] items-center text-[16px] text-muted-foreground hover:underline underline-offset-4",
					onClick: p.onWithdraw,
					"data-testid": "fiche2-withdraw",
					children: "Retirer ma candidature"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PushMomentOffer, {
				moment: "application_sent",
				className: "mt-2 text-left md:max-w-md"
			})
		]
	});
	if (p.state === "chosen") {
		const until = untilLabel(daysUntil(p.startDate, today));
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "mt-4 mb-6 rounded-[18px] bg-primary/10 p-5",
			"data-testid": "fiche2-card",
			"data-state": "chosen",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: cn(eyebrowCls, "text-primary"),
					children: ["Garde confirmée", until ? ` · ${until}` : ""]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: titleCls,
					children: [owner, " vous a choisi"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: lineCls,
					children: pets ? `${pets} ${p.petNames.length > 1 ? "vous attendent" : "vous attend"} ${range}.` : range ? `La garde a lieu ${range}.` : "Votre garde est confirmée."
				}),
				desktopPrimary(`Écrire à ${owner}`, p.onOpenConversation, "fiche2-write-owner")
			]
		});
	}
	if (p.state === "in_progress") {
		const d = sitDay(p.startDate, p.endDate, today);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "mt-4 mb-6 rounded-[18px] bg-primary/10 p-5",
			"data-testid": "fiche2-card",
			"data-state": "in_progress",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: cn(eyebrowCls, "text-primary"),
					children: ["Garde en cours", d ? ` · jour ${d.day} sur ${d.total}` : ""]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: titleCls,
					children: ["Bonne garde chez ", owner]
				}),
				p.endDate && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: lineCls,
					children: [
						"Jusqu'au ",
						day(p.endDate),
						"."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-2 flex flex-col items-start",
					children: p.guideExists && p.guideHref ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: p.guideHref,
						className: linkCls,
						onClick: p.onGuideOpened,
						"data-testid": "fiche2-open-guide",
						children: "Ouvrir le guide de la maison"
					}) : p.guideExists === false && p.onAskGuide ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: linkCls,
						onClick: p.onAskGuide,
						"data-testid": "fiche2-ask-guide",
						children: ["Demander le guide à ", owner]
					}) : null
				}),
				desktopPrimary(`Écrire à ${owner}`, p.onOpenConversation, "fiche2-write-owner")
			]
		});
	}
	if (p.state === "after") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mt-4 mb-6 rounded-[18px] border border-border bg-card p-5",
		"data-testid": "fiche2-card",
		"data-state": "after",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: cn(eyebrowCls, "text-primary"),
				children: "Garde terminée"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: titleCls,
				children: p.hasReviewed ? "Merci pour votre avis" : `Comment s'est passée la garde chez ${owner} ?`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: lineCls,
				children: p.hasReviewed ? "Il aide les prochains membres à se choisir." : "Votre avis aide les prochains propriétaires et les prochains gardiens à se choisir."
			}),
			!p.hasReviewed && p.onReview && desktopPrimary("Laisser mon avis", p.onReview, "fiche2-review")
		]
	});
	const sentOn = p.applicationCreatedAt ? day(p.applicationCreatedAt, false) : "";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mt-4 mb-6 rounded-[18px] bg-muted/60 p-5",
		"data-testid": "fiche2-card",
		"data-state": "closed",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: cn(eyebrowCls, "text-muted-foreground"),
				children: sentOn ? `Votre candidature du ${sentOn}` : "Votre candidature"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: titleCls,
				children: p.closedTitle
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: lineCls,
				children: [p.withdrawn ? "" : "Merci pour votre mot. ", "D'autres maisons cherchent un gardien près de chez vous."]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				className: "mt-4 hidden md:inline-flex h-12 rounded-full px-8 text-base font-semibold",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: p.searchHref,
					"data-testid": "fiche2-similar",
					children: "Voir les gardes près de chez vous"
				})
			})
		]
	});
}
/** Barre fixée du téléphone : le geste de l'état. */
function Fiche2StickyBar(p) {
	const wrap = (children) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "md:hidden h-24",
		"aria-hidden": "true"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "md:hidden fixed bottom-[calc(var(--bottom-nav-h,0px)+var(--cookie-banner-h,0px))] left-0 right-0 z-40 border-t border-border bg-background/95 backdrop-blur px-4 py-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] shadow-[0_-8px_24px_-12px_hsl(var(--foreground)/0.15)]",
		role: "region",
		"aria-label": "Action sur cette garde",
		"data-testid": "fiche2-sticky",
		"data-state": p.state,
		children
	})] });
	const main = (label, onClick) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
		className: "w-full rounded-full text-base font-bold",
		size: "lg",
		onClick,
		...p.lookPhone ? pinceauProps(label) : {},
		children: label
	});
	if (p.state === "waiting") {
		const sentOn = p.applicationCreatedAt ? day(p.applicationCreatedAt, false) : "";
		return wrap(/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "flex min-w-0 flex-1 flex-col",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "inline-flex items-center gap-1.5 text-[16px] font-semibold text-primary",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
						className: "h-5 w-5",
						"aria-hidden": "true"
					}), " Candidature envoyée"]
				}), sentOn && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-[14px] text-muted-foreground",
					children: ["le ", sentOn]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "outline",
				className: "h-12 rounded-full border-2 border-primary px-5 text-[16px] font-semibold text-primary",
				onClick: p.onOpenConversation,
				children: "Voir mon message"
			})]
		}));
	}
	if (p.state === "chosen" || p.state === "in_progress") return wrap(main(`Écrire à ${p.ownerFirstName}`, p.onOpenConversation));
	if (p.state === "after") return !p.hasReviewed && p.onReview ? wrap(main("Laisser mon avis", p.onReview)) : null;
	return wrap(/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
		asChild: true,
		className: "w-full rounded-full text-base font-bold",
		size: "lg",
		...p.lookPhone ? pinceauProps("Voir les gardes près de chez vous") : {},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: p.searchHref,
			children: "Voir les gardes près de chez vous"
		})
	}));
}
/**
* Lot FICHE2 (16/12/2026) : « Avant la garde » du gardien retenu, quatre
* lignes. Mêmes repères que PostConfirmationChecklist (stockage local
* checklist_{garde}_{membre}, identifiants read_guide, message_owner,
* phone_call, plan_travel) pour garder ce que le gardien a déjà coché.
* Choix 1 : sans guide de la maison, « Demander le guide à {prénom} ».
*/
var BEFORE_STEPS_TITLE = "Avant la garde";
function Fiche2BeforeSteps({ sitId, propertyId, userId, ownerFirstName, ownerCity, guideExists, onWriteArrival, onAskGuide }) {
	const key = `checklist_${sitId}_${userId}`;
	const [checked, setChecked] = (0, import_react.useState)({});
	(0, import_react.useEffect)(() => {
		try {
			const saved = localStorage.getItem(key);
			if (saved) setChecked(JSON.parse(saved));
		} catch {}
	}, [key]);
	const mark = (id, value) => {
		setChecked((prev) => {
			const next = {
				...prev,
				[id]: value ?? !prev[id]
			};
			try {
				localStorage.setItem(key, JSON.stringify(next));
			} catch {}
			return next;
		});
	};
	const guideHref = propertyId ? `/house-guide/${propertyId}` : null;
	const route = ownerCity ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(ownerCity)}` : null;
	const Row = ({ id, title, sub, action }) => {
		const done = !!checked[id];
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex gap-3 border-t border-border py-3",
			"data-testid": `fiche2-step-${id}`,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => mark(id),
				"aria-pressed": done,
				"aria-label": done ? `${title} : fait` : `${title} : à faire`,
				className: cn("mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2", done ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/40 bg-card"),
				children: done && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
					className: "h-4 w-4",
					"aria-hidden": "true"
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0 flex-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: cn("text-[17px] font-semibold leading-snug", done && "text-muted-foreground"),
						children: title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-0.5 text-[15px] leading-snug text-muted-foreground",
						children: sub
					}),
					action && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-1",
						children: action
					})
				]
			})]
		});
	};
	const linkCls = "inline-flex min-h-[40px] items-center text-[16px] font-semibold text-primary hover:underline underline-offset-4";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mb-8",
		"aria-labelledby": "fiche2-steps-title",
		"data-testid": "fiche2-before-steps",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "fiche2-steps-title",
				className: "mb-1 font-heading text-[21px] font-semibold",
				children: BEFORE_STEPS_TITLE
			}),
			guideExists === false ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
				id: "read_guide",
				title: `${ownerFirstName} prépare le guide de la maison`,
				sub: "Adresse exacte, codes, wifi, vétérinaire et urgences",
				action: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: linkCls,
					onClick: onAskGuide,
					"data-testid": "fiche2-ask-guide",
					children: ["Demander le guide à ", ownerFirstName]
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
				id: "read_guide",
				title: "Lire le guide de la maison",
				sub: "Adresse exacte, codes, wifi, vétérinaire et urgences",
				action: guideHref && guideExists ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: guideHref,
					className: linkCls,
					onClick: () => {
						mark("read_guide", true);
						trackEvent("fiche2_guide_opened", {
							source: "sit_detail",
							metadata: { sit_id: sitId }
						});
						if (propertyId) markHouseGuideRead(propertyId);
					},
					children: "Ouvrir le guide"
				}) : null
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
				id: "message_owner",
				title: `Écrire à ${ownerFirstName} pour l'arrivée`,
				sub: "L'heure, la remise des clés, les dernières consignes",
				action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: linkCls,
					onClick: () => {
						onWriteArrival();
					},
					children: "Préparer mon arrivée"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
				id: "phone_call",
				title: "Un appel ou une rencontre, si vous le souhaitez",
				sub: "Facultatif, à voir ensemble"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
				id: "plan_travel",
				title: "Organiser le trajet",
				sub: "L'itinéraire depuis chez vous",
				action: route ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: route,
					target: "_blank",
					rel: "noopener noreferrer",
					className: linkCls,
					children: "Voir l'itinéraire"
				}) : null
			})
		]
	});
}
/** Lecture de l'existence du guide de la maison (null tant qu'elle n'est pas faite). */
function useHouseGuideExists(propertyId, enabled) {
	const [exists, setExists] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!enabled || !propertyId) return;
		let alive = true;
		(async () => {
			try {
				const { data } = await supabase.from("house_guides").select("id").eq("property_id", propertyId).maybeSingle();
				if (alive) setExists(!!data);
			} catch {
				if (alive) setExists(null);
			}
		})();
		return () => {
			alive = false;
		};
	}, [propertyId, enabled]);
	return exists;
}
/**
* Lot FICHE2 (16/12/2026, choix 4) : après une candidature close, les gardes
* ouvertes aux mêmes dates dans la même ville d'abord, puis les plus proches
* (même ville, puis même département). Rien d'affiché sans garde proche.
*/
function Fiche2NearbySits({ sit }) {
	const { user } = useAuth();
	const [list, setList] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let alive = true;
		const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
		(async () => {
			try {
				let q = supabase.from("sits").select("id, user_id, slug, title, city, departement_code, start_date, end_date, cover_photo_url").eq("status", "published").eq("accepting_applications", true).gte("end_date", today).neq("id", sit.id).order("start_date", { ascending: true }).limit(60);
				if (sit.departement_code) q = q.eq("departement_code", sit.departement_code);
				else if (sit.city) q = q.ilike("city", sit.city);
				const { data } = await q;
				if (!alive) return;
				const others = (data ?? []).filter((s) => !user?.id || s.user_id !== user.id);
				setList(rankNearbySits({
					id: sit.id,
					city: sit.city,
					departement_code: sit.departement_code ?? null,
					start_date: sit.start_date,
					end_date: sit.end_date
				}, others));
			} catch {
				if (alive) setList([]);
			}
		})();
		return () => {
			alive = false;
		};
	}, [
		sit.id,
		sit.city,
		sit.departement_code,
		sit.start_date,
		sit.end_date,
		user?.id
	]);
	if (!list || list.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mb-8",
		"aria-labelledby": "fiche2-nearby-title",
		"data-testid": "fiche2-nearby",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			id: "fiche2-nearby-title",
			className: "mb-3 font-heading text-[21px] font-semibold",
			children: "Près de chez vous"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex flex-col gap-2.5",
			children: list.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: `/annonces/${s.slug || s.id}`,
				onClick: () => trackEvent("fiche2_nearby_clicked", {
					source: "sit_detail",
					metadata: {
						from_sit: sit.id,
						to_sit: s.id
					}
				}),
				className: "flex items-center gap-3 rounded-2xl border border-border bg-card p-3 no-underline text-foreground hover:border-primary/40",
				children: [s.cover_photo_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: s.cover_photo_url,
					alt: "",
					loading: "lazy",
					decoding: "async",
					className: "h-16 w-16 shrink-0 rounded-xl object-cover"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "h-16 w-16 shrink-0 rounded-xl bg-muted",
					"aria-hidden": "true"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "min-w-0 flex-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block text-[15px] font-semibold text-primary",
						children: [s.city, proposalPeriod(s.start_date, s.end_date)].filter(Boolean).join(" · ")
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block text-[17px] font-semibold leading-snug line-clamp-2",
						children: s.title
					})]
				})]
			}, s.id))
		})]
	});
}
/**
* Lot FICHE2 (16/12/2026, choix 1 de Jérémie) : un message prêt pour le
* propriétaire, modifiable, envoyé dans la conversation de la garde. Sert à
* « Demander le guide à {prénom} ». Même chemin d'envoi que PrepareSitSheet
* (modération, conversation sit_application, insertion du message).
*/
function OwnerMessageSheet({ open, onOpenChange, sitId, ownerId, ownerFirstName, userId, title, description, initialText, sentEvent, onSent }) {
	const [text, setText] = (0, import_react.useState)(initialText);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [retained, setRetained] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (open) {
			setText(initialText);
			setRetained(null);
		}
	}, [open, initialText]);
	const onSend = async () => {
		const body = text.trim();
		if (!body) return;
		setBusy(true);
		setRetained(null);
		try {
			const verdict = await moderateContent("message", body);
			if (verdict.status === "block") {
				setRetained(describeRetainedText("message", verdict));
				return;
			}
			const { conversationId } = await startConversation({
				otherUserId: ownerId,
				context: "sit_application",
				sitId
			});
			if (!conversationId) throw new Error("conversation_missing");
			const { error } = await supabase.from("messages").insert({
				conversation_id: conversationId,
				sender_id: userId,
				content: body,
				is_system: false
			});
			if (error) throw error;
			trackEvent(sentEvent, {
				source: "sit_detail",
				metadata: {
					sit_id: sitId,
					edited: body !== initialText.trim()
				}
			});
			toast.success(ownerFirstName ? `Message envoyé à ${ownerFirstName}.` : "Message envoyé.");
			onOpenChange(false);
			onSent?.();
		} catch {
			toast.error("L'envoi n'a pas abouti. Votre message est gardé, réessayez dans un instant.");
		} finally {
			setBusy(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
			side: "bottom",
			className: "max-h-[90dvh] overflow-y-auto rounded-t-3xl px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] md:mx-auto md:max-w-xl",
			"data-testid": "fiche2-owner-message-sheet",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeader, {
					className: "pr-10 text-left",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, {
						className: "font-heading text-[22px]",
						children: title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, {
						className: "text-[15px]",
						children: description
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
					value: text,
					onChange: (e) => setText(e.target.value.slice(0, 1e3)),
					rows: 8,
					className: "mt-4 text-[16px] leading-relaxed",
					"aria-label": "Votre message"
				}),
				retained && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-destructive-text",
					children: retained
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					className: "mt-4 w-full h-12 rounded-full text-base font-semibold",
					disabled: busy || !text.trim(),
					onClick: onSend,
					"data-testid": "fiche2-owner-message-send",
					children: busy ? "Envoi…" : "Envoyer"
				})
			]
		})
	});
}
/**
* Lot REC3 : candidature close sur la fiche d'une annonce.
*
* Avant, toute candidature existante affichait « Candidature envoyée », même
* annulée ou déclinée, et le gardien ne pouvait plus candidater.
*/
/** « 12 novembre », jour de Paris. Chaîne vide sans date lisible. */
function closedApplicationDay(createdAt) {
	if (!createdAt) return "";
	const d = new Date(createdAt);
	if (Number.isNaN(d.getTime())) return "";
	return new Intl.DateTimeFormat("fr-FR", {
		day: "numeric",
		month: "long",
		timeZone: "Europe/Paris"
	}).format(d);
}
function closedApplicationTitle(createdAt) {
	const day = closedApplicationDay(createdAt);
	return day ? `Votre candidature du ${day} est close` : "Votre candidature est close";
}
/** Phrase sous le titre, selon le statut et l'état de l'annonce. */
function closedApplicationLine(status, canReapply, ownerFirstName) {
	const owner = ownerFirstName.trim();
	if (status === "cancelled" && canReapply) return owner ? `L'annonce de ${owner} est toujours ouverte.` : "L'annonce est toujours ouverte.";
	if (status === "rejected") return owner ? `${owner} peut la rouvrir depuis son annonce.` : "Le propriétaire peut la rouvrir depuis son annonce.";
	return "Cette annonce a refermé ses candidatures.";
}
var ClosedApplicationCard = ({ status, createdAt, ownerFirstName, canReapply, onReapply }) => {
	const reapply = status === "cancelled" && canReapply;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "w-full md:w-auto md:min-w-[16rem] md:max-w-sm rounded-2xl border border-border bg-card p-4 space-y-3",
		"data-testid": "closed-application-card",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-heading text-base font-semibold text-foreground",
				children: closedApplicationTitle(createdAt)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: closedApplicationLine(status, canReapply, ownerFirstName)
			}),
			reapply ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				className: "w-full h-11 md:h-12 px-6 rounded-full text-base font-semibold",
				onClick: onReapply,
				children: "Candidater de nouveau"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: "Votre message précédent est repris, libre à vous de le modifier."
			})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				variant: "outline",
				className: "w-full h-11 rounded-full text-sm font-semibold",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/search",
					children: "Voir d'autres gardes près de chez vous"
				})
			})
		]
	});
};
/**
* Lot INV1 (30/11/2026) : bandeau du gardien invité à candidater, sur la
* fiche de la garde (SitterSitView), au-dessus de la barre de candidature.
*
* Maquette Claude Design « Guardiens, décliner une invitation : avant /
* après ». Un seul bouton plein sur la page : « Postuler pour cette garde »
* reste dans la barre juste en dessous ; le bandeau porte le geste
* « Indisponible à ces dates » en contour, qui ouvre la fenêtre « Répondre à
* {prénom} » avec un mot proposé. Le mot part dans la conversation de la
* garde (respond_sit_invitation), le propriétaire le reçoit comme tout
* message. Une fois la réponse partie, le bandeau le dit et mène à la
* conversation ; la garde reste ouverte à la candidature.
*/
var InvitationBanner = ({ invitation, state, sitId, sitPeriod, ownerFirstName, ownerAvatarUrl, autoOpen = false, onDeclined }) => {
	const navigate = useNavigate$1();
	const owner = (ownerFirstName ?? "").trim() || "le propriétaire";
	const Owner = owner.charAt(0).toUpperCase() + owner.slice(1);
	const [open, setOpen] = (0, import_react.useState)(false);
	const [note, setNote] = (0, import_react.useState)(() => defaultDeclineMessage(ownerFirstName));
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const [conversationId, setConversationId] = (0, import_react.useState)(null);
	const autoOpened = (0, import_react.useRef)(false);
	const quote = invitationQuote(invitation.message);
	const openDialog = (source) => {
		setError(null);
		setOpen(true);
		trackEvent("sit_invitation_decline_opened", {
			source,
			metadata: {
				sit_id: sitId,
				invitation_id: invitation.id
			}
		});
	};
	(0, import_react.useEffect)(() => {
		if (!autoOpen || autoOpened.current || state !== "open") return;
		autoOpened.current = true;
		openDialog("email");
	}, [autoOpen, state]);
	const send = async () => {
		setBusy(true);
		setError(null);
		try {
			const res = await respondSitInvitation(invitation.id, note);
			trackEvent("sit_invitation_declined", { metadata: {
				sit_id: sitId,
				invitation_id: invitation.id,
				edited: note.trim() !== defaultDeclineMessage(ownerFirstName)
			} });
			setConversationId(res.conversation_id);
			setOpen(false);
			const now = (/* @__PURE__ */ new Date()).toISOString();
			onDeclined({
				...invitation,
				status: "declined",
				responded_at: now,
				viewed_at: invitation.viewed_at ?? now
			}, res.conversation_id);
		} catch (e) {
			setError(invitationErrorMessage(e));
			trackEvent("sit_invitation_decline_failed", { metadata: {
				sit_id: sitId,
				invitation_id: invitation.id,
				reason: invitationFailureReason(e)
			} });
		} finally {
			setBusy(false);
		}
	};
	const openConversation = async () => {
		if (conversationId) {
			navigate(`/messages?c=${conversationId}`);
			return;
		}
		const { startConversationAndNavigate } = await import("./conversation-CF0uIE-S.mjs").then((n) => n.n).then((n) => n.n);
		await startConversationAndNavigate({
			otherUserId: invitation.owner_id,
			context: "sit_application",
			sitId
		}, navigate);
	};
	if (state === "declined") {
		const day = respondedDayLabel(invitation.responded_at);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			role: "status",
			"aria-label": "Réponse envoyée",
			"data-testid": "invitation-banner-declined",
			className: "mt-4 mb-4 rounded-[20px] bg-primary/10 px-4 py-4 md:px-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "text-[17px] font-semibold text-foreground",
					children: ["Votre réponse est partie chez ", Owner]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-[15px] leading-relaxed text-foreground/80",
					children: [
						"Vous lui avez répondu",
						day ? ` ${day}` : "",
						". Vos dates changent ? La garde reste ouverte, vous pouvez postuler quand vous voulez."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => void openConversation(),
					className: "mt-1 inline-flex min-h-11 items-center text-[15px] font-semibold text-primary underline-offset-4 hover:underline",
					"data-testid": "invitation-open-conversation",
					children: ["Voir la conversation avec ", Owner]
				})
			]
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-label": `Invitation de ${Owner}`,
		"data-testid": "invitation-banner",
		className: "mt-4 mb-4 flex flex-col gap-3 rounded-[20px] bg-[hsl(var(--hero-paper))] px-4 py-4 md:flex-row md:items-center md:gap-5 md:px-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex min-w-0 flex-1 items-start gap-3 md:items-center",
			children: [ownerAvatarUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: avatarImageUrl(ownerAvatarUrl, 96),
				alt: "",
				className: "h-11 w-11 shrink-0 rounded-full object-cover"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				"aria-hidden": "true",
				className: "flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary text-lg font-semibold text-secondary-foreground",
				children: Owner.charAt(0)
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0 space-y-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[12px] font-bold uppercase tracking-[0.12em] text-secondary",
						children: "Invitation"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "text-[17px] font-semibold leading-snug text-foreground",
						children: [Owner, " vous invite à candidater"]
					}),
					quote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "line-clamp-3 text-[15px] italic leading-relaxed text-foreground/80",
						"data-testid": "invitation-message",
						children: [
							"« ",
							quote,
							" »"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[14px] leading-relaxed text-foreground/75",
						children: [
							"Ces dates vous vont ? Postulez juste en dessous. Elles tombent mal ? Prévenez ",
							Owner,
							" en un mot."
						]
					})
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			type: "button",
			variant: "outline",
			onClick: () => openDialog("banner"),
			className: "h-11 w-full shrink-0 rounded-full border-secondary bg-card px-6 text-[15px] font-semibold md:w-auto",
			"data-testid": "invitation-decline-open",
			children: DECLINE_LABEL
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange: (o) => {
			if (!busy) setOpen(o);
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-w-[520px] gap-3 rounded-3xl p-6 max-sm:bottom-0 max-sm:top-auto max-sm:translate-y-0 max-sm:rounded-b-none max-sm:rounded-t-3xl",
			"data-testid": "invitation-decline-dialog",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, {
					className: "font-heading text-[22px] font-semibold",
					children: ["Répondre à ", Owner]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogDescription, {
					className: "text-[15px] leading-relaxed text-foreground/80",
					children: [
						Owner,
						" reçoit votre mot dans la messagerie",
						sitPeriod ? `, avec la garde ${sitPeriod.charAt(0).toLowerCase()}${sitPeriod.slice(1)}` : "",
						". Vous gardez le contact pour une prochaine fois."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					htmlFor: "invitation-decline-note",
					className: "text-[14px] font-semibold text-foreground",
					children: ["Votre mot pour ", Owner]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
					id: "invitation-decline-note",
					rows: 5,
					value: note,
					onChange: (e) => setNote(e.target.value.slice(0, 1e3)),
					className: "text-[16px]"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[13px] text-muted-foreground",
					children: "Texte proposé, à modifier librement."
				}),
				error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "alert",
					className: "text-[14px] font-medium text-destructive",
					children: error
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "ghost",
						className: "h-11",
						disabled: busy,
						onClick: () => setOpen(false),
						children: "Retour"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						className: "h-12 rounded-full px-7 text-base font-semibold",
						disabled: busy,
						onClick: () => void send(),
						"data-testid": "invitation-decline-send",
						children: busy ? "Envoi…" : "Envoyer ma réponse"
					})]
				})
			]
		})
	})] });
};
/**
* Lot J2-A : « Je postule » depuis Alma ouvre directement le formulaire.
* Le lien `?postuler=1` suit exactement la logique du bouton de la fiche :
* candidatures fermées ou déjà envoyées, rien ne s'ouvre ; profil trop
* court, le panneau de complétion s'ouvre ; sinon, le formulaire.
*/
function applyDeepLinkTarget(args) {
	if (args.param !== "1") return null;
	if (!args.acceptingApplications || args.hasApplied) return null;
	if (Number(args.accessLevel) === 1) return "completion";
	if (!args.canApplyGuards) return null;
	return "apply";
}
/**
* Détecte la direction de scroll vertical du document.
* - "up"   : l'utilisateur scrolle vers le haut (ou est en haut de page)
* - "down" : l'utilisateur scrolle vers le bas
*
* Utilisé pour cacher des éléments d'UI flottants (bottom nav) au scroll bas
* et les ramener au scroll haut. Pattern 2026 (Twitter, Spotify, Medium).
*/
function useScrollDirection(threshold = 8) {
	const [direction, setDirection] = (0, import_react.useState)("up");
	(0, import_react.useEffect)(() => {
		let lastY = typeof window !== "undefined" ? window.scrollY : 0;
		let ticking = false;
		const update = () => {
			const y = window.scrollY;
			const delta = y - lastY;
			if (y < 32) setDirection("up");
			else if (Math.abs(delta) > threshold) setDirection(delta > 0 ? "down" : "up");
			lastY = y;
			ticking = false;
		};
		const onScroll = () => {
			if (!ticking) {
				window.requestAnimationFrame(update);
				ticking = true;
			}
		};
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => window.removeEventListener("scroll", onScroll);
	}, [threshold]);
	return direction;
}
/**
* useStarVisibilityGate, retourne true tant que la section "star" désignée
* (attribut data-dashboard-star=variant) est visible à l'écran. Utilisé par
* les sticky CTA mobiles pour éviter de doubler le bouton primaire de la
* star. Fallback : si aucune star ou observer indisponible, la carte est
* considérée non visible (le sticky peut s'afficher).
*/
function useStarVisibilityGate(variant) {
	const [visible, setVisible] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (typeof IntersectionObserver === "undefined") {
			setVisible(false);
			return;
		}
		let observer = null;
		let target = null;
		const attach = () => {
			const el = document.querySelector(`[data-dashboard-star="${variant}"]`);
			if (!el || el === target) return;
			if (observer) observer.disconnect();
			target = el;
			observer = new IntersectionObserver((entries) => {
				for (const entry of entries) setVisible(entry.isIntersecting && entry.intersectionRatio > .1);
			}, { threshold: [
				0,
				.1,
				.5,
				1
			] });
			observer.observe(el);
		};
		attach();
		const t1 = window.setTimeout(attach, 300);
		const t2 = window.setTimeout(attach, 1200);
		const mo = new MutationObserver(attach);
		mo.observe(document.body, {
			childList: true,
			subtree: true
		});
		return () => {
			window.clearTimeout(t1);
			window.clearTimeout(t2);
			if (observer) observer.disconnect();
			mo.disconnect();
		};
	}, [variant]);
	return visible;
}
/**
* Barre d'action sticky mobile pour la vue gardien d'une annonce.
* Visible uniquement < md, fixée en bas de l'écran, respecte safe-area iOS.
* Se masque discrètement au scroll-down et réapparaît au scroll-up (pattern 2026).
*/
var SitMobileStickyApply = ({ sitId, state, onApply, onCompleteProfile, completeProfileHint = "Quelques informations de profil suffisent pour postuler", blockedReason = "Complétez votre profil pour postuler", blockedCtaTo, blockedCtaLabel }) => {
	const scrollDir = useScrollDirection(12);
	if (useStarVisibilityGate("sitter")) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: [
			"md:hidden fixed bottom-[calc(var(--bottom-nav-h,0px)+var(--cookie-banner-h,0px))] left-0 right-0 z-40",
			"bg-background border-t border-border px-3 py-2.5",
			"shadow-[0_-4px_12px_-4px_hsl(var(--foreground)/0.08)]",
			"transition-transform duration-300 ease-in-out",
			scrollDir === "down" ? "translate-y-full" : "translate-y-0"
		].join(" "),
		role: "region",
		"aria-label": "Actions rapides sur cette garde",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FavoriteButton, {
				targetType: "sit",
				targetId: sitId,
				size: "md",
				className: "shrink-0"
			}), state === "applied" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				className: "flex-1 h-11 text-sm font-semibold",
				disabled: true,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
					className: "h-4 w-4 mr-2",
					"aria-hidden": "true"
				}), " Candidature envoyée"]
			}) : state === "complete_profile" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					className: "w-full h-11 text-sm font-semibold shadow-sm",
					onClick: () => {
						trackEvent("sit_apply_clicked", {
							source: "sit_detail_mobile_sticky_gate",
							metadata: { sit_id: sitId }
						});
						onCompleteProfile?.();
					},
					children: "Postuler pour cette garde"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-center text-[11px] text-muted-foreground",
					children: completeProfileHint
				})]
			}) : state === "blocked" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					className: "w-full h-11 text-sm font-semibold",
					disabled: true,
					children: blockedReason
				}), blockedCtaTo && blockedCtaLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: blockedCtaTo,
					className: "block mt-1 text-center text-xs font-medium text-primary underline underline-offset-2",
					children: blockedCtaLabel
				})]
			}) : state === "closed" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				className: "flex-1 h-11 text-sm font-semibold",
				disabled: true,
				children: "Candidatures fermées"
			}) : state === "full" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				className: "flex-1 h-11 text-sm font-semibold",
				disabled: true,
				children: "Candidatures complètes"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				className: "flex-1 h-11 text-sm font-semibold shadow-sm",
				onClick: () => {
					trackEvent("sit_apply_clicked", {
						source: "sit_detail_mobile_sticky",
						metadata: { sit_id: sitId }
					});
					trackCtaClick("sit_apply", "sit_detail_mobile_sticky", { sit_id: sitId });
					onApply();
				},
				children: "Postuler pour cette garde"
			})]
		})
	});
};
/**
* CompleteProfileToApplyModal
* ----------------------------------------------------------------------------
* Complétion de profil « en place » pour un gardien sous le seuil de 40 pour
* cent, ouverte depuis la page d'une annonce. Objectif : ne jamais faire
* quitter l'annonce, puis enchaîner directement sur la candidature.
*
* Principes :
*   - On n'affiche QUE les critères manquants, jamais le profil complet.
*   - Le barème est celui de `src/lib/profileCompletion.ts`, aligné sur le SQL.
*   - Les champs manquants sont ordonnés par ratio points sur effort.
*   - Si le noyau de champs proposés ne suffit pas mathématiquement à franchir
*     le seuil, la liste s'élargit au reste du barème (style de vie, signaux
*     d'affinité, photo de galerie) jusqu'à redevenir suffisante.
*   - Si même le barème ouvert ne suffit pas (cas du seul critère identité,
*     traité manuellement par notre équipe), on n'affiche jamais un bouton
*     mort : une porte de sortie vers le profil complet reste offerte.
*   - La sauvegarde emprunte le chemin canonique `useSitterProfile.saveStep`
*     (écriture, RPC calculate_profile_completion, refreshProfile), sinon
*     `useAccessLevel` resterait bloqué au niveau 1.
*   - Le garde-fou des 40 pour cent n'est pas supprimé, il devient franchissable
*     sur place.
*/
/** Seuil de candidature, aligné sur useAccessLevel (source de vérité). */
var APPLY_THRESHOLD = 40;
/** Même liste que StepSitterProfile, gardée synchrone à la main. */
var LIFESTYLE_OPTIONS = [
	"Sportif / grandes balades",
	"Joueur",
	"Tranquille / casanier",
	"Lève-tôt",
	"Couche-tard"
];
/** Noyau proposé par défaut : les gestes les plus rentables. */
var APPLY_GATE_FIELDS = [
	{
		key: "location",
		points: 15,
		title: "Votre prénom et votre commune",
		why: "C'est ce qui vous place sur la carte, et ce qui déclenche les alertes de gardes proches.",
		effort: 2
	},
	{
		key: "competences",
		points: 15,
		title: "Ce que vous savez faire",
		why: "Les propriétaires cherchent des gestes concrets : soins, jardin, présence rassurante.",
		effort: 2
	},
	{
		key: "avatar",
		points: 20,
		title: "Votre photo de profil",
		why: "C'est la première chose regardée sur une candidature.",
		effort: 2
	},
	{
		key: "bio",
		points: 15,
		title: "Quelques lignes sur vous",
		why: "Cinquante caractères suffisent pour donner envie de vous lire.",
		effort: 5
	}
];
/** Réserve du barème, ouverte seulement si le noyau ne suffit pas. */
var APPLY_GATE_EXTRA_FIELDS = [
	{
		key: "lifestyle",
		points: 10,
		title: "Votre style de vie",
		why: "Un animal calme et un gardien sportif ne font pas toujours bon ménage, cela aide à bien vous placer.",
		effort: 1
	},
	{
		key: "affinity",
		points: 10,
		title: "Vos affinités",
		why: "Langues, animaux acceptés, rythme de vie et centres d'intérêt : de quoi créer une vraie rencontre.",
		effort: 4
	},
	{
		key: "gallery",
		points: 10,
		title: "Vos photos de garde",
		why: "Une première photo rend votre expérience concrète, trois ou plus la rendent décisive.",
		effort: 5
	}
];
var ALL_FIELDS = [...APPLY_GATE_FIELDS, ...APPLY_GATE_EXTRA_FIELDS];
/** Nombre de signaux d'affinité renseignés (barème : 3 sur 4 pour valider). */
function affinitySignals(state) {
	return [
		(state.interests?.length ?? 0) >= 3,
		(state.languages?.length ?? 0) > 0,
		!!state.life_pace,
		(state.animal_types?.length ?? 0) > 0
	].filter(Boolean).length;
}
/** Points d'affinité, parité SQL : partiel 3 puis 6, complet 10. */
function affinityPoints(count) {
	return count >= 3 ? 10 : count === 2 ? 6 : count === 1 ? 3 : 0;
}
/** Champs manquants, calculés sur l'instantané serveur puis sur l'état local. */
function missingFor(state) {
	const isFR = (state.country || "FR") === "FR";
	return {
		location: !(state.first_name && (isFR ? !!state.postal_code : !!state.city)),
		avatar: !state.avatar_url,
		bio: (state.bio || "").trim().length < 50,
		competences: (state.competences || []).length === 0,
		lifestyle: (state.lifestyle || []).length === 0,
		affinity: affinitySignals(state) < 3,
		gallery: !state.has_gallery
	};
}
var CompleteProfileToApplyModal = ({ open, onOpenChange, onReadyToApply, sitId, source = "sit_detail" }) => {
	const { user } = useAuth();
	const { toast } = useToast();
	const { saveStep, uploadAvatar, saving } = useSitterProfile();
	const [snapshot, setSnapshot] = (0, import_react.useState)(null);
	const [form, setForm] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [uploading, setUploading] = (0, import_react.useState)(false);
	const [validatedLabels, setValidatedLabels] = (0, import_react.useState)([]);
	const fileRef = (0, import_react.useRef)(null);
	const completedRef = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	const thresholdSentRef = (0, import_react.useRef)(false);
	const unreachableSentRef = (0, import_react.useRef)(false);
	const succeededRef = (0, import_react.useRef)(false);
	const loadSnapshot = (0, import_react.useCallback)(async () => {
		if (!user) return;
		const [profileRes, sitterRes, galleryRes] = await Promise.all([
			fetchMyProfile(user.id, { fresh: true }),
			fetchMySitterProfile(user.id, { fresh: true }),
			supabase.from("sitter_gallery").select("id", {
				count: "exact",
				head: true
			}).eq("user_id", user.id)
		]);
		const p = profileRes.data || {};
		const s = sitterRes.data || {};
		return {
			first_name: p.first_name || "",
			postal_code: p.postal_code || "",
			city: p.city || "",
			country: p.country || "FR",
			avatar_url: p.avatar_url || "",
			bio: p.bio || "",
			geographic_radius: s.geographic_radius || 0,
			competences: s.competences || [],
			lifestyle: s.lifestyle || [],
			interests: s.interests || [],
			languages: s.languages || [],
			life_pace: s.life_pace || "",
			animal_types: s.animal_types || [],
			has_gallery: (galleryRes.count ?? 0) > 0,
			completion: p.profile_completion || 0
		};
	}, [user]);
	(0, import_react.useEffect)(() => {
		if (!open || !user) return;
		let cancelled = false;
		setLoading(true);
		(async () => {
			const snap = await loadSnapshot();
			if (cancelled || !snap) return;
			setSnapshot(snap);
			setForm({
				...snap,
				geographic_radius: snap.geographic_radius || 100
			});
			setLoading(false);
		})();
		return () => {
			cancelled = true;
		};
	}, [
		open,
		user,
		loadSnapshot
	]);
	(0, import_react.useEffect)(() => {
		if (!open) return;
		completedRef.current = /* @__PURE__ */ new Set();
		thresholdSentRef.current = false;
		unreachableSentRef.current = false;
		succeededRef.current = false;
		trackEvent("apply_gate_inline_opened", {
			source,
			metadata: { sit_id: sitId }
		});
	}, [
		open,
		sitId,
		source
	]);
	(0, import_react.useEffect)(() => {
		if (!open || validatedLabels.length > 0) return;
		fetchValidatedCompetenceLabels().then(setValidatedLabels);
	}, [open, validatedLabels.length]);
	const initialMissing = (0, import_react.useMemo)(() => snapshot ? missingFor(snapshot) : null, [snapshot]);
	const liveMissing = (0, import_react.useMemo)(() => form ? missingFor(form) : null, [form]);
	/** Points récupérables sur un champ manquant, affinité comprise en partiel. */
	const gainOf = (0, import_react.useCallback)((f) => {
		if (f.key !== "affinity") return f.points;
		return 10 - affinityPoints(snapshot ? affinitySignals(snapshot) : 0);
	}, [snapshot]);
	const { visibleFields, maxReachable, unreachable } = (0, import_react.useMemo)(() => {
		if (!snapshot || !initialMissing) return {
			visibleFields: [],
			maxReachable: 0,
			unreachable: false
		};
		const byRatio = (a, b) => b.points / b.effort - a.points / a.effort;
		const core = APPLY_GATE_FIELDS.filter((f) => initialMissing[f.key]).sort(byRatio);
		const extras = APPLY_GATE_EXTRA_FIELDS.filter((f) => initialMissing[f.key]).sort(byRatio);
		const sum = (list) => list.reduce((acc, f) => acc + gainOf(f), 0);
		const selected = [...core];
		let reachable = snapshot.completion + sum(selected);
		for (const extra of extras) {
			if (reachable >= APPLY_THRESHOLD) break;
			selected.push(extra);
			reachable = snapshot.completion + sum(selected);
		}
		return {
			visibleFields: selected,
			maxReachable: Math.min(100, reachable),
			unreachable: reachable < APPLY_THRESHOLD
		};
	}, [
		snapshot,
		initialMissing,
		gainOf
	]);
	const liveScore = (0, import_react.useMemo)(() => {
		if (!snapshot || !initialMissing || !liveMissing) return 0;
		let gained = 0;
		for (const f of ALL_FIELDS) {
			if (!initialMissing[f.key]) continue;
			if (f.key === "affinity") {
				gained += affinityPoints(affinitySignals(form)) - affinityPoints(affinitySignals(snapshot));
				continue;
			}
			if (!liveMissing[f.key]) gained += f.points;
		}
		return Math.min(100, snapshot.completion + gained);
	}, [
		snapshot,
		initialMissing,
		liveMissing,
		form
	]);
	const reached = liveScore >= APPLY_THRESHOLD;
	const remaining = Math.max(0, APPLY_THRESHOLD - liveScore);
	/** Une modification locale existe, donc un enregistrement partiel a du sens. */
	const dirty = (0, import_react.useMemo)(() => {
		if (!snapshot || !form) return false;
		const changed = (a, b) => JSON.stringify(a) !== JSON.stringify(b);
		return changed(form.first_name, snapshot.first_name) || changed(form.postal_code, snapshot.postal_code) || changed(form.city, snapshot.city) || changed(form.country, snapshot.country) || changed(form.bio, snapshot.bio) || changed(form.competences, snapshot.competences) || changed(form.lifestyle, snapshot.lifestyle) || changed(form.interests, snapshot.interests) || changed(form.languages, snapshot.languages) || changed(form.life_pace, snapshot.life_pace) || changed(form.animal_types, snapshot.animal_types);
	}, [snapshot, form]);
	(0, import_react.useEffect)(() => {
		if (!initialMissing || !liveMissing) return;
		ALL_FIELDS.forEach((f) => {
			if (initialMissing[f.key] && !liveMissing[f.key] && !completedRef.current.has(f.key)) {
				completedRef.current.add(f.key);
				trackEvent("apply_gate_field_completed", {
					source,
					metadata: {
						sit_id: sitId,
						field: f.key,
						points: f.points
					}
				});
			}
		});
	}, [
		initialMissing,
		liveMissing,
		sitId,
		source
	]);
	(0, import_react.useEffect)(() => {
		if (reached && !thresholdSentRef.current) {
			thresholdSentRef.current = true;
			trackEvent("apply_gate_threshold_reached", {
				source,
				metadata: {
					sit_id: sitId,
					score: liveScore
				}
			});
		}
	}, [
		reached,
		liveScore,
		sitId,
		source
	]);
	(0, import_react.useEffect)(() => {
		if (!unreachable || !snapshot || unreachableSentRef.current) return;
		unreachableSentRef.current = true;
		trackEvent("apply_gate_unreachable", {
			source,
			metadata: {
				sit_id: sitId,
				start_score: snapshot.completion,
				max_reachable: maxReachable,
				missing_fields: visibleFields.map((f) => f.key)
			}
		});
	}, [
		unreachable,
		snapshot,
		maxReachable,
		visibleFields,
		sitId,
		source
	]);
	/**
	* La galerie s'enregistre elle-même (composant autonome). On resynchronise
	* donc l'instantané quand la fenêtre reprend le focus, pour que la photo
	* ajoutée se voie tout de suite dans la barre de progression.
	*/
	(0, import_react.useEffect)(() => {
		if (!open || !snapshot || snapshot.has_gallery) return;
		if (!visibleFields.some((f) => f.key === "gallery")) return;
		const refresh = async () => {
			const snap = await loadSnapshot();
			if (snap?.has_gallery) {
				setSnapshot(snap);
				setForm((prev) => prev ? {
					...prev,
					has_gallery: true
				} : prev);
			}
		};
		const id = window.setInterval(refresh, 4e3);
		return () => window.clearInterval(id);
	}, [
		open,
		snapshot,
		visibleFields,
		loadSnapshot
	]);
	const patch = (0, import_react.useCallback)((partial) => {
		setForm((prev) => prev ? {
			...prev,
			...partial
		} : prev);
	}, []);
	const handleAvatarChange = async (e) => {
		const input = e.currentTarget;
		const file = input.files?.[0];
		if (!file) return;
		setUploading(true);
		try {
			const url = await uploadAvatar(file);
			if (url) patch({ avatar_url: url });
		} finally {
			input.value = "";
			setUploading(false);
		}
	};
	const persist = async () => {
		if (!form || !initialMissing || !user) return null;
		const payload = {};
		if (initialMissing.location) {
			payload.first_name = form.first_name.trim();
			payload.city = form.city;
			payload.postal_code = form.postal_code;
			payload.country = form.country;
		}
		if (initialMissing.bio) payload.bio = form.bio.trim();
		if (initialMissing.competences) {
			payload.competences = form.competences;
			payload.skill_categories = deriveCategoriesFromCompetences(form.competences);
			payload.available_for_help = true;
		}
		if (initialMissing.lifestyle) payload.lifestyle = form.lifestyle;
		if (initialMissing.affinity) {
			payload.interests = form.interests;
			payload.languages = form.languages;
			payload.life_pace = form.life_pace;
			payload.animal_types = form.animal_types;
		}
		if (Object.keys(payload).length > 0) {
			if (!await saveStep(payload)) return null;
		}
		const { data: row } = await fetchMyProfile(user.id, { fresh: true });
		return row?.profile_completion ?? 0;
	};
	const handleSaveAndApply = async () => {
		const serverScore = await persist();
		if (serverScore === null) return;
		if (serverScore >= APPLY_THRESHOLD) {
			succeededRef.current = true;
			onOpenChange(false);
			onReadyToApply();
			return;
		}
		setSnapshot((prev) => prev ? {
			...prev,
			completion: serverScore
		} : prev);
		toast({
			title: "Presque",
			description: `Il vous manque encore ${APPLY_THRESHOLD - serverScore} points pour envoyer votre candidature.`
		});
	};
	const handlePartialSave = async () => {
		if (await persist() === null) return;
		const snap = await loadSnapshot();
		if (snap) {
			setSnapshot(snap);
			setForm((prev) => prev ? {
				...snap,
				geographic_radius: snap.geographic_radius || prev.geographic_radius
			} : prev);
		}
		toast({
			title: "C'est enregistré",
			description: "Vos informations sont conservées, vous pourrez reprendre où vous en êtes."
		});
	};
	const handleOpenChange = (next) => {
		if (!next && !succeededRef.current) trackEvent("apply_gate_abandoned", {
			source,
			metadata: {
				sit_id: sitId,
				score: liveScore,
				fields_completed: completedRef.current.size
			}
		});
		onOpenChange(next);
	};
	const bioLen = (form?.bio || "").trim().length;
	const signals = form ? affinitySignals(form) : 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange: handleOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-w-2xl max-h-[92vh] overflow-y-auto overflow-x-hidden rounded-3xl p-0 grid-cols-[minmax(0,1fr)]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-6 pt-6 pb-4 border-b border-border bg-card sticky top-0 z-10 rounded-t-3xl",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, {
						className: "space-y-1.5 text-left",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
							className: "font-heading text-xl",
							children: "D'abord, vous."
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
							className: "text-sm",
							children: "Les propriétaires choisissent sur ces éléments. Complétez-les ici, vous restez sur l'annonce, puis vous écrivez votre mot."
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "relative h-2.5 rounded-full bg-muted overflow-hidden",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-full rounded-full bg-primary motion-safe:transition-all motion-safe:duration-500",
									style: { width: `${liveScore}%` }
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "relative h-4",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "absolute top-0 -translate-x-1/2 block w-px h-2 bg-foreground/40",
									style: { left: `${APPLY_THRESHOLD}%` },
									"aria-hidden": "true"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-medium",
								"aria-live": "polite",
								children: reached ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-primary",
									children: "Vous pouvez postuler."
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-muted-foreground",
									children: [
										"Encore ",
										remaining,
										" points pour pouvoir postuler."
									]
								})
							})
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "px-6 py-5 space-y-7",
					children: loading || !form ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-center justify-center py-12 text-muted-foreground",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
							className: "h-5 w-5 animate-spin",
							"aria-hidden": "true"
						})
					}) : visibleFields.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground py-6",
						children: "Votre profil est déjà complet, vous pouvez envoyer votre candidature."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [unreachable && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rounded-2xl border border-border bg-muted/40 p-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-foreground leading-relaxed",
							children: "Il reste quelques éléments à renseigner sur votre profil pour pouvoir postuler. Remplissez déjà ce qui suit, puis terminez sur votre profil complet, nous vous y guidons pas à pas."
						})
					}), visibleFields.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-heading text-base text-foreground",
										children: f.title
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-muted-foreground mt-0.5",
										children: f.why
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${liveMissing && !liveMissing[f.key] ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary"}`,
									children: liveMissing && !liveMissing[f.key] ? "Acquis" : `+ ${gainOf(f)} points`
								})]
							}),
							f.key === "location" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "gate_first_name",
										children: "Prénom"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										id: "gate_first_name",
										value: form.first_name,
										onChange: (e) => patch({ first_name: e.target.value }),
										className: "rounded-lg h-12",
										maxLength: 100
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PostalCodeCityFields, {
									city: form.city,
									postalCode: form.postal_code,
									country: form.country,
									cityId: "gate_city",
									postalId: "gate_postal_code",
									onChange: (partial) => patch(partial)
								})]
							}),
							f.key === "competences" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompetenceAutocomplete, {
								competences: form.competences,
								validatedLabels,
								activeCategory: null,
								onAdd: (label) => {
									if (form.competences.includes(label)) return;
									patch({ competences: [...form.competences, label] });
								},
								onRemove: (label) => patch({ competences: form.competences.filter((c) => c !== label) })
							}),
							f.key === "avatar" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => fileRef.current?.click(),
										className: "w-20 h-20 shrink-0 rounded-full bg-muted border-2 border-dashed border-border flex items-center justify-center overflow-hidden hover:border-primary transition-colors",
										children: form.avatar_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: avatarImageUrl(form.avatar_url, 80),
											alt: "Votre photo de profil",
											className: "w-full h-full object-cover"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, {
											className: "w-6 h-6 text-muted-foreground",
											"aria-hidden": "true"
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										ref: fileRef,
										type: "file",
										accept: "image/*",
										className: "hidden",
										onChange: handleAvatarChange
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-sm text-muted-foreground",
										children: uploading ? "Envoi en cours..." : form.avatar_url ? "Photo enregistrée, vous pouvez la remplacer." : "Ajouter une photo de profil."
									})
								]
							}),
							f.key === "bio" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											htmlFor: "gate_bio",
											children: "Bio"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GenerateBioButton, { onPick: (text) => patch({ bio: text }) })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
										id: "gate_bio",
										value: form.bio,
										onChange: (e) => patch({ bio: e.target.value }),
										placeholder: "Parlez de vous, de votre rapport aux animaux, de ce qui vous met à l'aise dans une maison.",
										className: "rounded-lg min-h-[120px]",
										maxLength: 2e3
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-right text-muted-foreground",
										children: bioLen < 50 ? `${bioLen} sur 50 caractères` : `${bioLen} caractères`
									})
								]
							}),
							f.key === "lifestyle" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChipSelect, {
								options: LIFESTYLE_OPTIONS,
								selected: form.lifestyle,
								onChange: (v) => patch({ lifestyle: v }),
								ariaLabel: "Votre style de vie"
							}),
							f.key === "affinity" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-muted-foreground",
										children: [
											"Trois éléments sur quatre suffisent (vous en avez ",
											signals,
											" sur 4)."
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Langues parlées" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChipSelect, {
											options: LANGUAGE_OPTIONS,
											selected: form.languages,
											onChange: (v) => patch({ languages: v }),
											ariaLabel: "Langues parlées"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Animaux que vous acceptez" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChipSelect, {
											options: SITTER_ANIMAL_TYPES_OPTIONS,
											selected: form.animal_types,
											onChange: (v) => patch({ animal_types: v }),
											ariaLabel: "Animaux que vous acceptez"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											htmlFor: "gate_life_pace",
											children: "Votre rythme de vie"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
											value: form.life_pace,
											onValueChange: (v) => patch({ life_pace: v }),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
												id: "gate_life_pace",
												className: "rounded-lg h-12",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Choisir" })
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: LIFE_PACE_OPTIONS.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
												value: o.value,
												children: o.label
											}, o.value)) })]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Centres d'intérêt (trois minimum)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChipSelect, {
											options: INTEREST_OPTIONS,
											selected: form.interests,
											onChange: (v) => patch({ interests: v }),
											ariaLabel: "Centres d'intérêt"
										})]
									})
								]
							}),
							f.key === "gallery" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "rounded-2xl border border-border p-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitterGallery, {})
							})
						]
					}, f.key))] })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-6 py-4 border-t border-border bg-card sticky bottom-0 rounded-b-3xl space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						className: "w-full h-12 rounded-full text-base font-semibold",
						disabled: !reached || saving || loading,
						onClick: handleSaveAndApply,
						children: saving ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
							className: "h-4 w-4 mr-2 animate-spin",
							"aria-hidden": "true"
						}), "Enregistrement"] }) : "Enregistrer et écrire mon mot"
					}), !reached && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						className: "w-full h-10 rounded-full text-sm",
						disabled: !dirty || saving || loading,
						onClick: handlePartialSave,
						children: "Enregistrer ce que j'ai rempli"
					}), unreachable ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "outline",
						className: "w-full h-11 rounded-full text-sm font-semibold",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/profile",
							children: "Ouvrir mon profil"
						})
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-center text-xs text-muted-foreground",
						children: [
							"Encore ",
							remaining,
							" points, vous y êtes presque."
						]
					})] })]
				})
			]
		})
	});
};
/**
* Critères réellement manquants pour franchir le seuil de candidature.
* Sert uniquement à formuler la mention sous le bouton « Postuler », pour ne
* jamais afficher un texte figé : le gardien doit lire ce qui manque,
* nommément, pas un compteur abstrait.
*/
function useApplyGateMissingCount(enabled) {
	const { user } = useAuth();
	const [missingInfo, setMissingInfo] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!enabled || !user) {
			setMissingInfo(null);
			return;
		}
		let cancelled = false;
		(async () => {
			const [profileRes, sitterRes] = await Promise.all([fetchMyProfile(user.id), fetchMySitterProfile(user.id)]);
			if (cancelled) return;
			const p = profileRes.data || {};
			const s = sitterRes.data || {};
			const missing = missingFor({
				first_name: p.first_name || "",
				postal_code: p.postal_code || "",
				city: p.city || "",
				country: p.country || "FR",
				avatar_url: p.avatar_url || "",
				bio: p.bio || "",
				geographic_radius: s.geographic_radius || 0,
				competences: s.competences || [],
				lifestyle: s.lifestyle || [],
				interests: s.interests || [],
				languages: s.languages || [],
				life_pace: s.life_pace || "",
				animal_types: s.animal_types || [],
				has_gallery: true
			});
			const fields = APPLY_GATE_FIELDS.filter((f) => missing[f.key]);
			setMissingInfo({
				count: fields.length,
				titles: fields.map((f) => f.title)
			});
		})();
		return () => {
			cancelled = true;
		};
	}, [enabled, user]);
	return missingInfo;
}
/**
* Bandeau d'état affiché au gardien quand l'annonce n'est plus actionnable
* (cancelled / expired / completed / unpublished). Le but est de communiquer
* clairement pourquoi il n'y a plus de bouton "Postuler" sans le laisser deviner.
*/
var CONFIG = {
	cancelled: {
		Icon: CircleX,
		title: "Cette garde a été annulée",
		description: "Le propriétaire a annulé son annonce. Vous pouvez explorer d'autres gardes en cours.",
		tone: "border-destructive/20 bg-destructive/5 text-destructive-text"
	},
	expired: {
		Icon: Clock,
		title: "Cette annonce est expirée",
		description: "Les dates de cette garde sont passées. Découvrez les annonces actuellement ouvertes.",
		tone: "border-muted-foreground/20 bg-muted/40 text-muted-foreground"
	},
	completed: {
		Icon: CircleCheck,
		title: "Cette garde est terminée",
		description: "L'annonce reste consultable librement, avec ses photos et son contenu. Pour candidater, choisissez une garde à venir.",
		tone: "border-primary/20 bg-primary/5 text-primary"
	},
	archived: {
		Icon: CircleCheck,
		title: "Cette garde est terminée",
		description: "L'annonce reste consultable librement, avec ses photos et son contenu. Pour candidater, choisissez une garde à venir.",
		tone: "border-muted-foreground/20 bg-muted/40 text-muted-foreground"
	}
};
var UNPUBLISHED_FOUND = {
	Icon: UserCheck,
	title: "Le propriétaire a trouvé un gardien",
	description: "Cette annonce a été retirée car le propriétaire a confirmé qu'il avait trouvé une solution. Découvrez d'autres gardes ouvertes.",
	tone: "border-muted-foreground/20 bg-muted/40 text-muted-foreground"
};
var UNPUBLISHED_OTHER = {
	Icon: ArchiveX,
	title: "Cette annonce a été retirée",
	description: "Le propriétaire a dépublié son annonce. Vous pouvez explorer d'autres gardes en cours.",
	tone: "border-muted-foreground/20 bg-muted/40 text-muted-foreground"
};
var OTHER_SITTER_CHOSEN = {
	Icon: UserCheck,
	title: "Le propriétaire a retenu un autre gardien",
	description: "Merci pour votre candidature. D'autres gardes vous attendent, découvrez celles qui sont ouvertes près de chez vous.",
	tone: "border-muted-foreground/20 bg-muted/40 text-muted-foreground"
};
var SitterStatusBanner = ({ status, unpublishedAt, unpublishedReason, city, startDate, endDate, otherSitterChosen = false }) => {
	let cfg = otherSitterChosen ? OTHER_SITTER_CHOSEN : CONFIG[status] ?? null;
	if (!cfg && status === "draft" && unpublishedAt) cfg = unpublishedReason === "found_offline" || unpublishedReason === "found_onplatform" ? UNPUBLISHED_FOUND : UNPUBLISHED_OTHER;
	if (!cfg) return null;
	const { Icon, title, description, tone } = cfg;
	const params = new URLSearchParams();
	if (city && city.trim()) params.set("ville", city.trim());
	if (startDate) params.set("debut", startDate);
	if (endDate) params.set("fin", endDate);
	const qs = params.toString();
	const searchHref = qs ? `/search?${qs}` : "/search";
	const ctaLabel = Boolean(city || startDate || endDate) ? "Voir les gardes similaires" : "Voir les autres gardes";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: `mb-6 rounded-xl border p-4 md:p-5 ${tone}`,
		role: "status",
		"aria-live": "polite",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-start gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
				className: "h-5 w-5 shrink-0 mt-0.5",
				"aria-hidden": "true"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 min-w-0",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-heading text-base font-semibold text-foreground",
						children: title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground mt-1 mb-3",
						children: description
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: searchHref,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							size: "sm",
							children: ctaLabel
						})
					})
				]
			})]
		})
	});
};
/**
* SitterAffinitySection, grammaire ring partagée sur la page annonce (vague 21).
*
* Encapsule le calcul via useAffinityWithShadow et le rendu premium :
*  - trio d'en-tête signature (SectionHeader partagé),
*  - carte blanche bordure border rayon 20px,
*  - AffinityRing partagé 70px avec popover d'explication au clic,
*  - sous-titre Playfair « Ce qui vous rapproche de {prénom} »,
*  - texte muted rappelant le nombre réel de critères et l'affordance,
*  - chips pin doux des raisons réelles (result.matched).
*
* RÈGLE ABSOLUE (lot affinité août 2026) : la section ne se monte que si le
* chiffre est fiable (`full.scoreReliable === true`) ET sans incompatibilité
* déclarée. Doctrine : on trie par pertinence, on n'élimine jamais, mais une
* section narrative « faite pour vous entendre » n'a de sens que sur un score
* solide. Le badge d'affinité reste visible ailleurs (cartes, listes) même
* quand cette section ne se monte pas. Aucun fallback CTA ici.
*/
var SitterAffinitySection = ({ sitterProfile, ownerProfile, pets, ownerFirstName, targetId }) => {
	const { full, displayed } = useAffinityWithShadow(ownerProfile ? {
		...ownerProfile,
		pets: pets || []
	} : null, sitterProfile, {
		context: "sit_detail",
		targetId,
		enabled: !!sitterProfile && !!ownerProfile
	});
	if (!full || !full.scoreReliable || full.hasDeclaredIncompatibility) return null;
	const reasons = full.matched ?? [];
	const criteriaCount = full.total ?? reasons.length;
	const first = (ownerFirstName ?? "").trim();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-label": "Votre rencontre avec cette maison",
		className: "mt-6 mb-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeader, {
			eyebrow: "Votre rencontre avec cette maison",
			title: "Vous êtes faits pour vous entendre."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("article", {
			className: "bg-card border border-border",
			style: {
				borderRadius: "20px",
				padding: "22px",
				boxShadow: "0 1px 2px rgba(29,27,22,0.04), 0 8px 24px rgba(29,27,22,0.05)"
			},
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start gap-[18px] flex-wrap",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AffinityRing, {
					score: full.score,
					result: full,
					size: 70
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0 flex-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-heading text-foreground",
							style: {
								fontSize: "17px",
								fontWeight: 600,
								lineHeight: 1.3
							},
							children: first ? `Ce qui vous rapproche de ${first}` : "Ce qui vous rapproche de cette maison"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-muted-foreground mt-[6px]",
							style: {
								fontSize: "13px",
								lineHeight: 1.5
							},
							children: `Basé sur ${criteriaCount} critère${criteriaCount > 1 ? "s" : ""} comparé${criteriaCount > 1 ? "s" : ""} entre vos deux profils. Touchez le cercle pour le détail.`
						}),
						reasons.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "flex flex-wrap gap-[8px] mt-[14px] list-none p-0",
							children: reasons.map((reason) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
								className: "text-primary",
								style: {
									background: "hsl(var(--primary) / 0.10)",
									borderRadius: "9999px",
									padding: "5px 12px",
									fontSize: "12.5px",
									fontWeight: 500
								},
								children: reason
							}, reason))
						})
					]
				})]
			})
		})]
	});
};
function firstLine(x) {
	return (x ?? "").trim().split(/\n+/)[0] ?? "";
}
function SitLookOwnerPets({ ownerName, avatarUrl, verified, quote, pets }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mb-5 flex flex-col gap-5",
		"data-testid": "sit-look-owner-pets",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-start gap-3 rounded-2xl border border-border bg-card p-4",
			children: [avatarUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: avatarImageUrl(avatarUrl, 96),
				alt: "",
				className: "h-12 w-12 shrink-0 rounded-full object-cover"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				"aria-hidden": "true",
				className: "flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-muted font-heading text-lg font-semibold text-foreground",
				children: ownerName.charAt(0)
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex min-w-0 flex-col gap-0.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "m-0 flex items-center gap-2 text-[17px] font-semibold text-foreground",
					children: [ownerName, verified && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerifiedBadge, {})]
				}), quote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "m-0 font-heading text-[18px] italic leading-snug text-foreground",
					children: [
						"«",
						"\xA0",
						quote,
						"\xA0",
						"»"
					]
				})]
			})]
		}), pets.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-col gap-2.5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "m-0 text-[14px] font-bold uppercase tracking-[0.12em] text-[#8A5D3B]",
				children: pets.length === 1 ? "L'animal" : "Les animaux"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "m-0 flex list-none flex-wrap gap-3 p-0",
				children: pets.map((pet, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex w-[84px] flex-col items-center gap-1.5",
					children: [
						pet.photo_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: avatarImageUrl(pet.photo_url, 144),
							alt: "",
							loading: "lazy",
							className: "h-[72px] w-[72px] rounded-full object-cover"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							className: "flex h-[72px] w-[72px] items-center justify-center rounded-full bg-primary/10 font-heading text-2xl font-semibold text-primary",
							children: pet.name.charAt(0).toUpperCase()
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[17px] font-semibold text-foreground",
							children: pet.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[14px] text-muted-foreground",
							children: petSpeciesLabel(pet.species ?? null) ?? ""
						})
					]
				}, pet.id ?? `${pet.name}-${i}`))
			})]
		})]
	});
}
/**
* Alma, Trigger sitter_popular_sit_context (P1).
*
* Monté sur SitterSitView (fiche annonce côté gardien authentifié). Charge
* les vraies vues sur 7 jours via RPC `get_sit_view_count_week` (seulement
* si l'annonce est publiée) et calcule le score d'affinité réel avec
* `useAffinityWithShadow`. Ne s'affiche QUE si :
*   - views_week >= 15
*   - applicationsCount >= 2
*   - affinity.score >= AFFINITY_HIGHLIGHT_SCORE_PERCENT (60)
*
* Le seuil d'affinité est un seuil de MISE EN AVANT (highlight), pas
* d'affichage : il décide qu'Alma recommande proactivement ce couple, sans
* jamais masquer le score ailleurs. Une incompatibilité déclarée ou un
* score non fiable ne déclenche jamais le whisper.
*
* Aucune valeur inventée : si l'une des trois métriques est absente ou en
* deçà du seuil, aucun whisper.
*/
var MIN_VIEWS_WEEK = 15;
var MIN_APPLICATIONS = 2;
function AlmaPopularSitWhisper({ sitId, applicationsCount, ownerProfile, sitterProfile, pets, onApply }) {
	const { user } = useAuth();
	const { queueWhisper, canEmit } = useAlma();
	const fired = (0, import_react.useRef)(false);
	const [viewsWeek, setViewsWeek] = (0, import_react.useState)(null);
	const { full: affinity } = useAffinityWithShadow(ownerProfile ? {
		...ownerProfile,
		pets: pets || []
	} : null, sitterProfile, {
		context: "sit_detail_alma",
		targetId: sitId,
		enabled: !!ownerProfile && !!sitterProfile
	});
	(0, import_react.useEffect)(() => {
		if (fired.current) return;
		if (!user?.id) return;
		if (applicationsCount < MIN_APPLICATIONS) return;
		if (!canEmit("sitter_popular_sit_context")) return;
		let cancelled = false;
		(async () => {
			const { data, error } = await supabase.rpc("get_sit_view_count_week", { p_sit_id: sitId });
			if (cancelled || error) return;
			const n = data === null || data === void 0 ? null : Number(data);
			if (n === null || !Number.isFinite(n)) return;
			setViewsWeek(n);
		})();
		return () => {
			cancelled = true;
		};
	}, [
		sitId,
		applicationsCount,
		canEmit,
		user?.id
	]);
	(0, import_react.useEffect)(() => {
		if (fired.current) return;
		if (viewsWeek === null) return;
		if (viewsWeek < MIN_VIEWS_WEEK) return;
		if (applicationsCount < MIN_APPLICATIONS) return;
		if (!affinity || !affinity.scoreReliable || affinity.hasDeclaredIncompatibility) return;
		if (affinity.score < 60) return;
		if (!canEmit("sitter_popular_sit_context")) return;
		fired.current = true;
		queueWhisper(buildPopularSitWhisper({
			viewCount: viewsWeek,
			applicationsCount,
			affinityScore: affinity.score,
			onApply
		}));
	}, [
		viewsWeek,
		applicationsCount,
		affinity,
		canEmit,
		queueWhisper,
		onApply
	]);
	return null;
}
/**
* Alma, Trigger sitter_reactive_owner_context (P2).
*
* Monté sur SitterSitView. Charge la latence médiane de première réponse de
* l'owner via RPC `get_owner_response_median_minutes`. Ne s'affiche QUE si
* le RPC retourne une valeur non nulle (>= 3 conversations exploitables sur
* 90 jours) ET si median <= 180 minutes (« moins de 3h »), ce qui correspond
* au message figé du builder.
*
* Aucune valeur inventée : si NULL ou > 3h, aucun whisper.
*/
var REACTIVE_MAX_MINUTES = 180;
function AlmaReactiveOwnerWhisper({ ownerId }) {
	const { user } = useAuth();
	const { queueWhisper, canEmit } = useAlma();
	const fired = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		if (fired.current) return;
		if (!user?.id || user.id === ownerId) return;
		if (!canEmit("sitter_reactive_owner_context")) return;
		let cancelled = false;
		(async () => {
			const { data, error } = await supabase.rpc("get_owner_response_median_minutes", { p_owner_id: ownerId });
			if (cancelled || error) return;
			if (data === null || data === void 0) return;
			const minutes = Number(data);
			if (!Number.isFinite(minutes)) return;
			if (minutes > REACTIVE_MAX_MINUTES) return;
			fired.current = true;
			queueWhisper(buildReactiveOwnerWhisper());
		})();
		return () => {
			cancelled = true;
		};
	}, [
		ownerId,
		user?.id,
		canEmit,
		queueWhisper
	]);
	return null;
}
function sitterPresenceOnSit(sitStatus, applicationStatus) {
	const s = String(sitStatus);
	if (applicationStatus === "accepted" && (s === "confirmed" || s === "in_progress" || s === "completed")) return "chosen";
	if (applicationStatus && applicationStatus !== "accepted" && (s === "confirmed" || s === "in_progress")) return "other_chosen";
	return "none";
}
function sitApplySurface({ activeRole, userRole, sitStatus }) {
	if (sitStatus !== "published") return "none";
	if (activeRole === "sitter") return "apply";
	if (userRole === "both") return "switch_space";
	return "none";
}
var SitterSitView = ({ sit, setSit, owner, property, pets, ownerProfile, reviews, coords, appCount, setAppCount, hasApplied, setHasApplied, myApplicationStatus = null, setMyApplicationStatus = () => {}, myApplicationTimes = null, hasReviewedThisSit, sitterProfile, currentUserId, activeRole }) => {
	const presence = sitterPresenceOnSit(sit.status, myApplicationStatus);
	const receiptLine = applicationReceiptLine({
		ownerFirstName: owner?.first_name,
		createdAt: myApplicationTimes?.createdAt,
		viewedAt: myApplicationTimes?.viewedAt,
		status: myApplicationStatus
	});
	const isChosenSitter = presence === "chosen";
	const { t } = useTranslation();
	const { user, switchRole } = useAuth();
	const { level: accessLevel, profileCompletion, canApplyGuards, identityRecommended } = useAccessLevel();
	const [applyOpen, setApplyOpen] = (0, import_react.useState)(false);
	const lookPhone = useIsMobile() && isLookOn();
	const lookFold = (id, title, sub, node) => lookPhone ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookFold, {
		id,
		title,
		sub,
		children: node
	}) : node;
	/**
	* Complétion « en place » : un gardien sous 40 pour cent ne quitte plus
	* l'annonce, il complète le strict nécessaire dans une modale puis enchaîne
	* sur sa candidature. Le seuil lui-même reste porté par useAccessLevel.
	*/
	const [completionOpen, setCompletionOpen] = (0, import_react.useState)(false);
	const missing = useApplyGateMissingCount(accessLevel === 1);
	/**
	* Mention sous le bouton, point d'arrivée du digest : le gardien doit lire
	* son pourcentage actuel et ce qu'il lui manque, nommément. Le bouton
	* ouvre la modale qui complète ces champs précis, un par un.
	*/
	const missingHint = (() => {
		if (missing === null) return "Quelques informations de profil suffisent pour postuler";
		const pct = `Profil rempli à ${profileCompletion} %`;
		if (missing.count === 0) return `${pct}, encore quelques informations pour postuler.`;
		const shown = missing.titles.slice(0, 2).map((title) => title.charAt(0).toLowerCase() + title.slice(1));
		const rest = missing.count - shown.length;
		return `${pct} : il vous manque ${rest > 0 ? `${shown.join(", ")} et ${rest} autre${rest > 1 ? "s" : ""}` : shown.join(" et ")}.`;
	})();
	/** Encart identité affiché sur la page. Si vrai, la modale n'en remet pas un. */
	const showIdentityInvite = identityRecommended && accessLevel !== 0 && accessLevel !== 1 && canApplyGuards;
	/**
	* Lot Y1 : une annonce au plafond reste publiée, ouverte et visible ; le
	* gardien qui n'a pas encore postulé lit « Candidatures complètes » à la
	* place du bouton. Calcul à l'écran, aucune écriture navigateur.
	*/
	const capFull = !hasApplied && applicationAvailability({
		status: sit.status,
		acceptingApplications: sit.accepting_applications,
		maxApplications: sit.max_applications,
		liveApplications: appCount
	}) === "full";
	const canStillApply = Boolean(sit.accepting_applications) && !capFull;
	const applicationClosed = hasApplied && (myApplicationStatus === "cancelled" || myApplicationStatus === "rejected");
	const canReapply = hasApplied && myApplicationStatus === "cancelled" && sit.status === "published" && canStillApply;
	const navigate = useNavigate$1();
	const f2 = fiche2Active() ? fiche2State({
		sitStatus: sit.status,
		applicationStatus: myApplicationStatus,
		hasApplied,
		canReapply
	}) : null;
	const f2Chosen = f2 === "chosen" || f2 === "in_progress" || f2 === "after";
	const f2Owner = publicFirstName(owner?.first_name) || "votre hôte";
	const f2GuideExists = useHouseGuideExists(sit.property_id, f2 === "chosen" || f2 === "in_progress");
	const f2SearchHref = similarSearchHref(owner?.city ?? sit.city ?? null, sit.start_date, sit.end_date);
	const [f2PrepareOpen, setF2PrepareOpen] = (0, import_react.useState)(false);
	const [f2AskGuideOpen, setF2AskGuideOpen] = (0, import_react.useState)(false);
	const [f2WithdrawOpen, setF2WithdrawOpen] = (0, import_react.useState)(false);
	const [f2Withdrawing, setF2Withdrawing] = (0, import_react.useState)(false);
	const f2OpenConversation = () => {
		trackEvent("fiche2_conversation_opened", {
			source: "sit_detail",
			metadata: {
				sit_id: sit.id,
				state: f2
			}
		});
		startConversationAndNavigate({
			otherUserId: sit.user_id,
			context: "sit_application",
			sitId: sit.id
		}, navigate);
	};
	const f2Withdraw = async () => {
		if (!currentUserId) return;
		setF2Withdrawing(true);
		try {
			const { error } = await supabase.from("applications").update({ status: "cancelled" }).eq("sit_id", sit.id).eq("sitter_id", currentUserId);
			if (error) throw error;
			const { conversationId } = await startConversation({
				otherUserId: sit.user_id,
				context: "sit_application",
				sitId: sit.id
			});
			if (conversationId) await supabase.from("messages").insert({
				conversation_id: conversationId,
				sender_id: currentUserId,
				content: "Le gardien a retiré sa candidature.",
				is_system: true
			});
			trackEvent("fiche2_application_withdrawn", {
				source: "sit_detail",
				metadata: { sit_id: sit.id }
			});
			toast.success("Candidature retirée");
			setMyApplicationStatus("cancelled");
			setF2WithdrawOpen(false);
		} catch {
			toast.error("Le retrait n'a pas abouti. Réessayez dans un instant.");
		} finally {
			setF2Withdrawing(false);
		}
	};
	const applySurface = sitApplySurface({
		activeRole,
		userRole: user?.role ?? null,
		sitStatus: sit.status
	});
	const [cancelOpen, setCancelOpen] = (0, import_react.useState)(false);
	const [ownerAccordSigned, setOwnerAccordSigned] = (0, import_react.useState)(false);
	const [ownerAccordDeclined, setOwnerAccordDeclined] = (0, import_react.useState)(false);
	const [sitterAccordSigned, setSitterAccordSigned] = (0, import_react.useState)(null);
	const [sitterAccordDeclined, setSitterAccordDeclined] = (0, import_react.useState)(false);
	const [accordOpen, setAccordOpen] = (0, import_react.useState)(false);
	const [accordData, setAccordData] = (0, import_react.useState)(null);
	const [accordLoaded, setAccordLoaded] = (0, import_react.useState)(false);
	const loadAccordStatus = async () => {
		const { data, error } = await supabase.rpc("get_garde_accord_status", { p_garde_id: sit.id });
		if (error || !data) return;
		const d = data;
		const proprio = d?.proprio ?? null;
		const gardien = d?.gardien ?? null;
		setOwnerAccordSigned(!!proprio?.accepted);
		setOwnerAccordDeclined(!!proprio?.declined && !proprio?.accepted);
		setSitterAccordSigned(gardien?.accepted && gardien?.accepted_at ? { accepted_at: gardien.accepted_at } : null);
		setSitterAccordDeclined(!!gardien?.declined && !gardien?.accepted);
		if (d?.document) setAccordData(d.document);
		setAccordLoaded(true);
	};
	const [invitation, setInvitation] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!currentUserId || !sit.id) return;
		let cancelled = false;
		fetchMySitInvitation(sit.id, currentUserId).then(async (inv) => {
			if (cancelled || !inv) return;
			setInvitation(inv);
			if (inv.status === "sent") {
				const viewedAt = await markSitInvitationViewed(inv.id);
				if (!cancelled && viewedAt) setInvitation({
					...inv,
					status: "viewed",
					viewed_at: viewedAt
				});
			}
		});
		return () => {
			cancelled = true;
		};
	}, [sit.id, currentUserId]);
	const invitationState = invitationBannerState(invitation, {
		sitStatus: sit.status,
		hasApplied
	});
	(0, import_react.useEffect)(() => {
		if (![
			"confirmed",
			"in_progress",
			"completed"
		].includes(sit.status) || !currentUserId || !isChosenSitter) return;
		loadAccordStatus();
	}, [
		sit.id,
		sit.status,
		currentUserId,
		isChosenSitter
	]);
	const { avgRating, formatDate, matchingBadges: badges } = useSitDerived({
		reviews,
		pets,
		sitterProfile,
		owner,
		context: "sitter",
		activeRole,
		userRole: user?.role ?? null,
		userFirstName: user?.firstName ?? null
	});
	const [searchParams] = useSearchParams();
	const fromOwnerToggle = searchParams.get("view") === "sitter" && !!user && user.role === "both";
	const [deepLinkDone, setDeepLinkDone] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (deepLinkDone) return;
		const target = applyDeepLinkTarget({
			param: searchParams.get("postuler"),
			acceptingApplications: canStillApply,
			accessLevel,
			hasApplied: Boolean(hasApplied),
			canApplyGuards: Boolean(canApplyGuards)
		});
		if (!target) return;
		setDeepLinkDone(true);
		if (target === "apply") setApplyOpen(true);
		else setCompletionOpen(true);
	}, [
		deepLinkDone,
		searchParams,
		canStillApply,
		accessLevel,
		hasApplied,
		canApplyGuards
	]);
	const accordNode = isChosenSitter && accordLoaded && [
		"confirmed",
		"in_progress",
		"completed"
	].includes(sit.status) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mt-8",
		children: accordOpen && accordData ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LazyAccordDeGarde, {
			garde: {
				...accordData,
				gardeId: sit.id
			},
			role: "gardien",
			onClose: () => {
				setAccordOpen(false);
				loadAccordStatus();
			}
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
			className: "border",
			style: {
				background: "hsl(var(--hero-paper))",
				borderColor: "hsl(var(--border))",
				borderRadius: "16px",
				padding: "20px"
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-heading text-foreground",
					style: {
						fontSize: "16px",
						fontWeight: 600,
						lineHeight: 1.3
					},
					children: "Notre accord de garde"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-muted-foreground mt-[8px]",
					style: {
						fontSize: "13px",
						lineHeight: 1.5
					},
					children: "Un accord de garde facultatif est disponible pour cette réservation. Il met par écrit les dates, ce que chacun prévoit et les contacts utiles."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-muted-foreground mt-[8px]",
					style: {
						fontSize: "13px",
						lineHeight: 1.5
					},
					children: [
						!ownerAccordSigned && !ownerAccordDeclined && "En attente de signature du propriétaire. Dès qu'il aura signé l'accord, vous pourrez le lire et le signer à votre tour.",
						!ownerAccordSigned && ownerAccordDeclined && "Le propriétaire a choisi de ne pas signer l'accord de cette garde. La garde reste confirmée ; si vous en ressentez le besoin, échangez ensemble dans la messagerie.",
						ownerAccordSigned && sitterAccordSigned && `Vous l'avez signé${sitterAccordSigned.accepted_at ? " le " + format(new Date(sitterAccordSigned.accepted_at), "d MMMM yyyy", { locale: fr }) : ""}. Vous pouvez le relire à tout moment.`,
						ownerAccordSigned && !sitterAccordSigned && sitterAccordDeclined && "Le propriétaire l'a signé. Vous avez choisi de ne pas le signer pour le moment : il reste disponible si vous changez d'avis.",
						ownerAccordSigned && !sitterAccordSigned && !sitterAccordDeclined && "Le propriétaire l'a signé. Vous pouvez le lire et le signer à votre tour, si vous le souhaitez."
					]
				}),
				ownerAccordSigned && accordData && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-[14px]",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => setAccordOpen(true),
						className: "rounded-full bg-card border-border",
						children: sitterAccordSigned ? "Voir l'accord" : "Voir et signer l'accord"
					})
				})
			]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		fromOwnerToggle && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-4 rounded-xl border border-border bg-secondary/30 px-3 py-2 flex flex-wrap items-center justify-between gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs md:text-sm text-foreground/80",
				children: [
					"Vous consultez cette annonce ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-medium text-foreground",
						children: "comme gardien"
					}),
					"."
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				size: "sm",
				variant: "outline",
				className: "h-8 text-xs",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: `/annonces/${sit.slug || sit.id}`,
					className: "inline-flex items-center gap-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-3.5 w-3.5" }), " Retour à l'aperçu public"]
				})
			})]
		}),
		!f2 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitterStatusBanner, {
			status: sit.status,
			unpublishedAt: sit.unpublished_at ?? null,
			unpublishedReason: sit.last_unpublished_reason ?? null,
			city: owner?.city ?? null,
			startDate: sit.start_date,
			endDate: sit.end_date,
			otherSitterChosen: presence === "other_chosen"
		}),
		isStartedOpenSit(sit) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mb-4 rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm font-medium text-foreground",
			"data-testid": "started-sit-notice",
			children: "Garde déjà commencée, arrivée possible en cours de séjour"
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
			isOwner: false,
			isAuthenticatedNonOwner: !!currentUserId,
			reviewCount: reviews.length,
			avgRating,
			compact: true
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitImmersiveHero, {
			sit,
			owner,
			property,
			pets
		}),
		lookPhone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-4",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitLookOwnerPets, {
				ownerName: publicFirstName(owner?.first_name) || "Votre hôte",
				avatarUrl: owner?.avatar_url,
				verified: !!owner?.identity_verified,
				quote: firstLine(sit.owner_message) || firstLine(sit.specific_expectations),
				pets
			})
		}),
		f2 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fiche2StatusCard, {
			state: f2,
			sitId: sit.id,
			ownerFirstName: f2Owner,
			startDate: sit.start_date,
			endDate: sit.end_date,
			petNames: pets.map((p) => p?.name).filter(Boolean),
			applicationStatus: myApplicationStatus,
			applicationCreatedAt: myApplicationTimes?.createdAt ?? null,
			receiptLine,
			closedTitle: closedTitle({
				applicationStatus: myApplicationStatus,
				sitStatus: sit.status,
				ownerFirstName: publicFirstName(owner?.first_name) || null,
				unpublishedReason: sit.last_unpublished_reason ?? null
			}),
			withdrawn: myApplicationStatus === "cancelled",
			hasReviewed: hasReviewedThisSit,
			guideExists: f2GuideExists,
			guideHref: sit.property_id ? `/house-guide/${sit.property_id}` : null,
			searchHref: f2SearchHref,
			onOpenConversation: f2OpenConversation,
			onWithdraw: () => setF2WithdrawOpen(true),
			onAskGuide: () => setF2AskGuideOpen(true),
			onReview: () => navigate(`/review/${sit.id}`),
			onGuideOpened: () => {
				if (sit.property_id) markHouseGuideRead(sit.property_id);
			}
		}),
		f2 === "chosen" && currentUserId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fiche2BeforeSteps, {
			sitId: sit.id,
			propertyId: sit.property_id,
			userId: currentUserId,
			ownerFirstName: f2Owner,
			ownerCity: owner?.city ?? null,
			guideExists: f2GuideExists,
			onWriteArrival: () => setF2PrepareOpen(true),
			onAskGuide: () => setF2AskGuideOpen(true)
		}),
		f2Chosen && accordNode,
		f2 === "closed" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fiche2NearbySits, { sit: {
			id: sit.id,
			city: sit.city ?? owner?.city ?? null,
			departement_code: sit.departement_code ?? null,
			start_date: sit.start_date,
			end_date: sit.end_date
		} }),
		badges.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex flex-wrap gap-2 mt-4 mb-4",
			children: badges.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "px-3 py-1.5 rounded-full text-xs font-medium bg-primary/10 text-primary",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
					className: "inline h-3.5 w-3.5 mr-1 -mt-0.5",
					"aria-hidden": "true"
				}), b]
			}, b))
		}),
		applySurface === "switch_space" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
			"aria-label": "Action de candidature",
			className: "mt-4 mb-6 rounded-[20px] border border-border bg-card px-4 md:px-6 py-3 md:py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3",
			"data-testid": "sit-switch-to-sitter",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Vous consultez cette annonce en espace propriétaire."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "outline",
				className: "w-full md:w-auto h-11 px-6 rounded-full text-sm font-semibold",
				onClick: () => {
					trackEvent("sit_apply_clicked", {
						source: "sit_detail_switch_space",
						metadata: { sit_id: sit.id }
					});
					switchRole("sitter", "garde");
				},
				children: "Passer en espace gardien pour postuler"
			})]
		}),
		applySurface === "apply" && invitation && invitationState && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InvitationBanner, {
			invitation,
			state: invitationState,
			sitId: sit.id,
			sitPeriod: proposalPeriod(sit.start_date, sit.end_date) || null,
			ownerFirstName: owner?.first_name,
			ownerAvatarUrl: owner?.avatar_url,
			autoOpen: searchParams.get("invitation") === "decliner",
			onDeclined: (next) => setInvitation(next)
		}),
		applySurface === "apply" && !f2 && (() => {
			const days = sit.start_date && sit.end_date ? Math.max(1, (daysBetween(sit.start_date, sit.end_date) ?? 0) + 1) : 0;
			const showRecap = accessLevel !== 1 && canApplyGuards && !hasApplied && canStillApply;
			const plainApply = !capFull && !!sit.accepting_applications && accessLevel !== 1 && !applicationClosed && !hasApplied && canApplyGuards;
			if (lookPhone && plainApply && !showIdentityInvite) return null;
			const Fact = ({ icon: Icon, label }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "inline-flex items-center gap-1.5 text-muted-foreground",
				style: { fontSize: "13px" },
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
					className: "h-3.5 w-3.5 text-primary/70",
					"aria-hidden": "true"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-foreground",
					style: { fontWeight: 600 },
					children: label
				})]
			});
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
				"aria-label": "Action de candidature",
				"data-dashboard-star": "sitter",
				className: "mt-4 mb-6 bg-card border border-border",
				style: {
					borderRadius: "20px",
					boxShadow: "0 1px 2px rgba(29,27,22,0.04), 0 8px 24px rgba(29,27,22,0.05)"
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 md:px-6 py-3 md:py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3 md:gap-6",
					children: [showRecap ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-x-5 gap-y-1.5 min-w-0",
						children: [
							(owner?.city || owner?.location_label) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
								icon: MapPin,
								label: owner.city || owner.location_label
							}),
							days > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
								icon: CalendarDays,
								label: `${days} ${days === 1 ? "jour" : "jours"}`
							}),
							pets.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
								icon: PawPrint,
								label: `${pets.length} ${pets.length === 1 ? "animal" : "animaux"}`
							}),
							appCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
								icon: Users,
								label: `${appCount} candidature${appCount > 1 ? "s" : ""} déjà reçue${appCount > 1 ? "s" : ""}`
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { "aria-hidden": "true" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-full md:w-auto md:shrink-0",
						children: capFull ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border border-border bg-muted/40 p-4 md:min-w-[16rem]",
							"data-testid": "sit-applications-full",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold uppercase tracking-widest text-muted-foreground",
								children: t("application_cap.badge")
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm text-foreground leading-relaxed",
								children: t("application_cap.sitter_message", { max: sit.max_applications })
							})]
						}) : !sit.accepting_applications ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							className: "w-full md:w-auto md:min-w-[16rem] h-11 md:h-12 px-6 rounded-full text-base font-semibold",
							disabled: true,
							children: "Candidatures fermées"
						}) : accessLevel === 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "w-full md:w-auto md:min-w-[16rem] space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								className: "w-full md:w-auto md:min-w-[16rem] h-11 md:h-12 px-8 rounded-full text-base font-semibold",
								style: { boxShadow: "0 6px 14px rgba(44,109,80,0.24)" },
								onClick: () => {
									trackEvent("sit_apply_clicked", {
										source: "sit_detail_top_gate",
										metadata: { sit_id: sit.id }
									});
									setCompletionOpen(true);
								},
								children: "Postuler pour cette garde"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-center text-xs text-muted-foreground",
								children: missingHint
							})]
						}) : applicationClosed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClosedApplicationCard, {
							status: myApplicationStatus,
							createdAt: myApplicationTimes?.createdAt,
							ownerFirstName: owner?.first_name || "",
							canReapply,
							onReapply: () => setApplyOpen(true)
						}) : hasApplied ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "w-full md:w-auto md:min-w-[16rem] space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									className: "w-full md:w-auto md:min-w-[16rem] h-11 md:h-12 px-6 rounded-full text-base font-semibold",
									disabled: true,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
										className: "h-5 w-5 mr-2",
										"aria-hidden": "true"
									}), " Candidature envoyée"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OwnerResponsePendingNote, {
									sitId: sit.id,
									applicationStatus: myApplicationStatus,
									className: "text-left"
								}),
								receiptLine && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground",
									"data-testid": "application-receipt-line",
									children: receiptLine
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PushMomentOffer, {
									moment: "application_sent",
									className: "text-left md:max-w-md"
								})
							]
						}) : !canApplyGuards ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccessGateBanner, {
							level: "3A",
							profileCompletion,
							context: "guard"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "w-full md:w-auto md:min-w-[16rem] space-y-3",
							children: [showIdentityInvite && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccessGateBanner, {
								level: 2,
								profileCompletion,
								context: "guard",
								showIdentityRecommendation: true
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								className: "w-full md:w-auto md:min-w-[16rem] h-11 md:h-12 px-8 rounded-full text-base font-semibold",
								style: { boxShadow: "0 6px 14px rgba(44,109,80,0.24)" },
								onClick: () => {
									trackEvent("sit_apply_clicked", {
										source: "sit_detail_top",
										metadata: { sit_id: sit.id }
									});
									setApplyOpen(true);
								},
								children: "Postuler pour cette garde"
							})]
						})
					})]
				})
			});
		})(),
		lookFold("affinite", `Vous et ${publicFirstName(owner?.first_name) || "votre hôte"}`, "Votre affinité, critère par critère", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitterAffinitySection, {
			sitterProfile,
			ownerProfile,
			pets,
			ownerFirstName: owner?.first_name,
			targetId: sit.id
		})),
		activeRole === "sitter" && sit.status === "published" && !!currentUserId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaPopularSitWhisper, {
			sitId: sit.id,
			applicationsCount: appCount,
			ownerProfile,
			sitterProfile,
			pets,
			onApply: () => setApplyOpen(true)
		}), owner?.id && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaReactiveOwnerWhisper, { ownerId: owner.id })] }),
		!f2 && isChosenSitter && (sit.status === "confirmed" || sit.status === "in_progress") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mb-8",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PostConfirmationChecklist, {
				sitId: sit.id,
				sitOwnerId: sit.user_id,
				propertyId: sit.property_id,
				startDate: sit.start_date,
				endDate: sit.end_date,
				ownerCity: owner?.city,
				isOwner: false
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitCarNeed, {
			carRequired: property?.car_required,
			userId: user?.id,
			userRole: user?.role ?? null,
			sitId: sit.id
		}),
		lookFold("garde", "Tout sur la garde", "Les animaux, la maison, la journée type, le mot de l'hôte", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitImmersiveBody, {
			sit,
			owner,
			property,
			pets,
			ownerProfile
		})),
		lookFold("avis", "Avis sur l'hôte", reviews.length > 0 ? `${reviews.length} avis` : "Pas encore d'avis", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: lookPhone ? void 0 : "mt-10",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "mb-[22px]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-[8px]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						className: "inline-block bg-secondary",
						style: {
							width: "20px",
							height: "2px"
						}
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-secondary uppercase",
						style: {
							fontSize: "11px",
							fontWeight: 700,
							letterSpacing: "0.16em"
						},
						children: "Ce que les gardiens en disent"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-heading text-foreground mt-[8px]",
					style: {
						fontSize: "20px",
						fontWeight: 600,
						lineHeight: 1.25
					},
					children: "Une maison déjà racontée."
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReviewsTab, {
				sitId: sit.id,
				sitOwnerId: sit.user_id,
				sitStatus: sit.status,
				sitEndDate: sit.end_date,
				isSitParty: isChosenSitter,
				currentUserId,
				hasReviewedThisSit
			})]
		})),
		!f2Chosen && accordNode,
		(() => {
			const today = /* @__PURE__ */ new Date();
			today.setHours(0, 0, 0, 0);
			const endDate = sit.end_date ? calendarDate(sit.end_date) : null;
			if (!(!(endDate ? endDate < today : false) && isChosenSitter && (sit.status === "confirmed" || sit.status === "in_progress"))) return null;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-10 mb-6 bg-card",
				style: {
					borderRadius: "16px",
					border: "1px dashed hsl(var(--border))",
					padding: "18px 20px"
				},
				"aria-labelledby": "sitter-cancel-title",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "sitter-cancel-title",
						className: "font-heading text-foreground",
						style: {
							fontSize: "15px",
							fontWeight: 600,
							lineHeight: 1.3
						},
						children: "Besoin d'annuler votre participation ?"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-muted-foreground mt-[6px]",
						style: {
							fontSize: "12.5px",
							lineHeight: 1.5
						},
						children: sit.status === "in_progress" ? "La garde est en cours. Prévenez d'abord l'hôte si possible : une annulation le met en difficulté." : "Prévenez d'abord l'hôte directement si possible, puis confirmez ici. Il sera notifié immédiatement."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setCancelOpen(true),
						className: "text-destructive hover:underline underline-offset-4 mt-[12px]",
						style: {
							fontSize: "12.5px",
							fontWeight: 700
						},
						children: "Annuler ma participation"
					})
				]
			});
		})(),
		!lookPhone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitFooterReassurance, {}),
		applySurface === "apply" && !f2 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "md:hidden h-20",
			"aria-hidden": "true"
		}),
		applySurface === "apply" && !f2 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitMobileStickyApply, {
			sitId: sit.id,
			state: !sit.accepting_applications ? "closed" : capFull ? "full" : canReapply ? "apply" : applicationClosed ? "closed" : hasApplied ? "applied" : accessLevel === 1 ? "complete_profile" : !canApplyGuards ? "blocked" : "apply",
			onApply: () => setApplyOpen(true),
			onCompleteProfile: () => setCompletionOpen(true),
			completeProfileHint: missingHint,
			blockedReason: "Espace gardien requis pour postuler",
			blockedCtaTo: "/tarifs",
			blockedCtaLabel: "Voir les avantages"
		}),
		f2 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fiche2StickyBar, {
			state: f2,
			ownerFirstName: f2Owner,
			applicationCreatedAt: myApplicationTimes?.createdAt ?? null,
			hasReviewed: hasReviewedThisSit,
			searchHref: f2SearchHref,
			lookPhone,
			onOpenConversation: f2OpenConversation,
			onReview: () => navigate(`/review/${sit.id}`)
		}),
		f2 && currentUserId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PrepareSitSheet, {
				open: f2PrepareOpen,
				onOpenChange: setF2PrepareOpen,
				target: {
					sitId: sit.id,
					ownerId: sit.user_id,
					ownerFirstName: owner?.first_name ?? null,
					startDate: sit.start_date
				},
				userId: currentUserId,
				sitterFirstName: user?.firstName ?? null,
				chapter: "fiche2"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OwnerMessageSheet, {
				open: f2AskGuideOpen,
				onOpenChange: setF2AskGuideOpen,
				sitId: sit.id,
				ownerId: sit.user_id,
				ownerFirstName: publicFirstName(owner?.first_name) || null,
				userId: currentUserId,
				title: `Demander le guide à ${f2Owner}`,
				description: "Votre message part dans votre conversation. Vous pouvez le modifier avant de l'envoyer.",
				initialText: guideRequestMessage(publicFirstName(owner?.first_name) || null, user?.firstName ?? null),
				sentEvent: "fiche2_guide_requested"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: f2WithdrawOpen,
				onOpenChange: (o) => {
					if (!f2Withdrawing) setF2WithdrawOpen(o);
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Retirer votre candidature ?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogDescription, { children: [f2Owner, " reçoit un message et continue avec les autres candidatures. Tant que l'annonce est ouverte, vous pourrez candidater de nouveau."] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, {
					disabled: f2Withdrawing,
					children: "Garder ma candidature"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
					disabled: f2Withdrawing,
					onClick: (e) => {
						e.preventDefault();
						f2Withdraw();
					},
					className: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
					"data-testid": "fiche2-withdraw-confirm",
					children: f2Withdrawing ? "Retrait…" : "Retirer"
				})] })] })
			})
		] }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompleteProfileToApplyModal, {
			open: completionOpen,
			onOpenChange: setCompletionOpen,
			sitId: sit.id,
			onReadyToApply: () => setApplyOpen(true)
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ApplicationModal, {
			open: applyOpen,
			onOpenChange: setApplyOpen,
			hideIdentityHint: showIdentityInvite,
			returnToStory: true,
			reapply: canReapply,
			sitId: sit.id,
			ownerId: sit.user_id,
			ownerFirstName: owner?.first_name || "",
			petNames: pets.map((p) => p.name),
			city: owner?.city || "",
			startDate: formatDate(sit.start_date),
			endDate: formatDate(sit.end_date),
			onSuccess: () => {
				setHasApplied(true);
				setMyApplicationStatus("pending");
				setAppCount(appCount + 1);
			}
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CancelSitModal, {
			open: cancelOpen,
			onOpenChange: setCancelOpen,
			sitId: sit.id,
			sitTitle: sit.title,
			sitOwnerId: sit.user_id,
			startDate: formatDate(sit.start_date),
			endDate: formatDate(sit.end_date),
			onCancelled: (outcome) => {
				setSit({
					...sit,
					status: outcome === "republished" ? "published" : "cancelled"
				});
				setMyApplicationStatus("cancelled");
				setCancelOpen(false);
			}
		})
	] });
};
//#endregion
export { SitterSitView as default };
