import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { o as useNavigate$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { o as pinceauProps, r as isLookOn } from "./lookPreview-BVTqDLEb.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { c as trackEvent, d as trackFirstAction } from "./analytics-B-PSPMub.mjs";
import { a as fetchMySitterProfile, m as useAuth, u as patchMyProfileCache } from "./AuthContext-DiC29hUm.mjs";
import { t as Car } from "../_libs/lucide-react27.mjs";
import { t as MapPin } from "../_libs/lucide-react106.mjs";
import { t as Send } from "../_libs/lucide-react134.mjs";
import { t as ShieldCheck } from "../_libs/lucide-react139.mjs";
import { t as Shield } from "../_libs/lucide-react141.mjs";
import { t as Star } from "../_libs/lucide-react146.mjs";
import { t as TriangleAlert } from "../_libs/lucide-react156.mjs";
import { n as computeAffinityResultFull } from "./affinityScore-BKfYB9ND.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { a as DialogHeader, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-BQ_bUnUG.mjs";
import { r as storageImageUrl } from "./storageImage-nyidlxFN.mjs";
import { n as AvatarFallback, r as AvatarImage, t as Avatar } from "./avatar-CNkpB1gL.mjs";
import { t as useIsMobile } from "./use-mobile-BHjt32rF.mjs";
import { n as AlertDescription, t as Alert } from "./alert-CYuC96MZ.mjs";
import { t as cityAt } from "./cityGrammar-DHrE2JMj.mjs";
import { t as toast } from "./use-toast-KrvZ-dr_.mjs";
import { g as invalidateMySentApplications } from "./dashboardShared-Bv48JA4P.mjs";
import { t as LookFold } from "./LookFold-CeoG7Uzf.mjs";
import { t as formatFirstName } from "./formatFirstName-BSQ3QQx9.mjs";
import { i as afterApplyTarget, s as isDesktopViewport } from "./afterPublish-BK5L2wRT.mjs";
import { n as publicFirstName } from "./displayName-Cn8PBXP8.mjs";
import { t as AffinityBadge } from "./AffinityBadge-Uvha1dsU.mjs";
import { n as trackCowrite, t as cowriteEdited } from "./cowrite-BG2h8nIh.mjs";
import { i as moderateContent, r as describeRetainedText, t as RETENTION_TITLE } from "./moderation-9YaRgA8i.mjs";
import { t as useAccessLevel } from "./useAccessLevel-Y5kMRPHt.mjs";
import { t as AlmaBubble } from "./AlmaBubble-CoBQSNt3.mjs";
import { t as shouldWarnPricing } from "./pricingDetection-DohBAUKU.mjs";
import { t as PricingAuthorWarning } from "./PricingNotices-CpixO45j.mjs";
import { i as readDigestAttribution, n as clearDigestAttribution, r as queElide } from "./elision-przZUBRj.mjs";
import { t as asksSentence } from "./fiche1-CUnFDSUc.mjs";
import { t as formatCityLabel } from "./cityLabel-Bs-LKAqI.mjs";
import { n as hasTripsAnswer } from "./trips-BAJy0u1J.mjs";
import { t as TripsQuestion } from "./TripsQuestion-BW_de2sl.mjs";
import { a as describeSitClosedError, t as SIT_CLOSED_NOTICE } from "./applicationCap-CWJHsmab.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ApplicationModal-DelGIgUv.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Détecte, dans un texte libre saisi par le propriétaire (owner_message ou
* specific_expectations), des restrictions courantes concernant les
* accompagnants du gardien (animaux ou enfants).
*
* Sert de repli tant que les propriétaires n'ont pas renseigné les nouveaux
* champs structurés `sits.accepts_sitter_pets` / `sits.accepts_sitter_children`
* (défaut 'discuss'). Retourne true dès qu'un mot-clé restrictif est repéré.
*/
var PET_PATTERNS = [
	/\bpas\s+d[e']?\s*animal/i,
	/\bpas\s+d[e']?\s*animaux/i,
	/\bsans\s+animal/i,
	/\bsans\s+animaux/i,
	/\bsans\s+chien/i,
	/\bsans\s+chat/i,
	/\bpas\s+d[e']?\s*chien/i,
	/\bpas\s+d[e']?\s*chat/i,
	/\bseul(?:\.e|e|s)?\b/i
];
var CHILDREN_PATTERNS = [
	/\bpas\s+d[e']?\s*enfant/i,
	/\bpas\s+d[e']?\s*enfants/i,
	/\bsans\s+enfant/i,
	/\bsans\s+enfants/i
];
function detectRestrictionInText(text, kind) {
	if (!text) return false;
	return (kind === "pets" ? PET_PATTERNS : CHILDREN_PATTERNS).some((re) => re.test(text));
}
/**
* Détection d'un refus / dégénérescence LLM inséré comme message utilisateur.
* Utilisé côté client (avant envoi de candidature ou message) pour bloquer
* la publication d'un texte du type
*   "Je suis désolée, mais je ne peux pas rédiger de lettre..."
* qui a été historiquement collé dans la messagerie et les candidatures.
*
* Aligné sur les patterns de l'edge function `draft-application-letter`.
*/
var REFUSAL_PATTERNS = [
	/je ne peux pas (rédiger|écrire|produire|générer)/i,
	/je suis (désolée?|navrée?),? mais/i,
	/je suis incapable de/i,
	/je ne suis pas en mesure de/i,
	/informations? (sur (l'|la|le) [\wéèêà']+ )?(sont|est) manquantes?/i,
	/(pourrais|pourriez|peux)-(tu|vous) me fournir/i,
	/pourrais-tu me fournir les détails/i,
	/je n'ai pas (assez )?(d'|de )?(éléments|informations|détails|contexte)/i,
	/impossible de rédiger/i
];
function isLlmRefusal(text) {
	const t = (text || "").trim();
	if (!t) return false;
	return REFUSAL_PATTERNS.some((re) => re.test(t));
}
/**
* Lot CAND2 : texte d'ouverture de la fenêtre de candidature.
*
* Avant ce lot, le texte prérempli laissait une ligne vide au milieu, à la
* place de la présentation du gardien. 22 candidatures sur 86 (26 %) sont
* parties avec ce gabarit du 10/11 au 10/12/2026, dont 21 sans un mot ajouté :
* le propriétaire recevait un trou. Le texte est désormais complet : il ne
* reprend que des faits déclarés (prénom du propriétaire, animaux, commune
* de l'annonce, commune du gardien, gardes réalisées, dates), jamais de
* ligne vide, et le prénom passe par la règle d'affichage du site.
*/
/** Ligne de présentation du gardien, faite de ses seuls faits déclarés. */
function sitterIntroLine(sitterCity, completedSits) {
	const place = formatCityLabel(sitterCity);
	const count = typeof completedSits === "number" && completedSits > 0 ? Math.floor(completedSits) : 0;
	const sits = count > 0 ? `j'ai déjà réalisé ${count} ${count > 1 ? "gardes" : "garde"} avec Guardiens` : "";
	if (place && sits) return `J'habite ${cityAt(place)} et ${sits}.`;
	if (place) return `J'habite ${cityAt(place)}.`;
	if (sits) return `${sits.charAt(0).toUpperCase()}${sits.slice(1)}.`;
	return "";
}
function applicationOpening(input) {
	const owner = formatFirstName(publicFirstName(input.ownerFirstName));
	const pets = (input.petNames ?? []).map((n) => n.trim()).filter(Boolean);
	const animals = pets.length > 0 ? pets.join(", ") : "vos animaux";
	const place = formatCityLabel(input.city);
	return [
		owner ? `Bonjour ${owner},` : "Bonjour,",
		`Votre annonce pour ${animals}${place ? ` ${cityAt(place)}` : ""} m'intéresse beaucoup.`,
		sitterIntroLine(input.sitterCity, input.completedSits),
		input.startDate && input.endDate ? `Je serais disponible du ${input.startDate} au ${input.endDate}.` : ""
	].filter(Boolean).join("\n\n");
}
/** Brouillon d'Alma gardé pour l'annonce, le temps de la session. */
var ALMA_LETTER_KEY = (sitId) => `guardiens_alma_letter:${sitId}`;
function readStoredAlmaLetter(sitId) {
	try {
		const value = sessionStorage.getItem(ALMA_LETTER_KEY(sitId));
		return value && value.trim() ? value : null;
	} catch {
		return null;
	}
}
function storeAlmaLetter(sitId, draft) {
	try {
		sessionStorage.setItem(ALMA_LETTER_KEY(sitId), draft);
	} catch {}
}
function clearStoredAlmaLetter(sitId) {
	try {
		sessionStorage.removeItem(ALMA_LETTER_KEY(sitId));
	} catch {}
}
function applicationIdeas(startDate, endDate) {
	return [
		{
			label: "Comment je viens",
			text: "Pour venir, je "
		},
		{
			label: "Mon expérience",
			text: "Avec les animaux, j'ai l'habitude de "
		},
		{
			label: "Une question",
			text: "J'aimerais savoir "
		}
	];
}
var snoozeKey = (userId) => `guardiens_trips_snooze_${userId}`;
function isTripsSnoozed(userId, now = Date.now()) {
	try {
		const raw = localStorage.getItem(snoozeKey(userId));
		if (!raw) return false;
		const at = Number(raw);
		return Number.isFinite(at) && now - at < 2592e6;
	} catch {
		return false;
	}
}
function snoozeTrips(userId, now = Date.now()) {
	try {
		localStorage.setItem(snoozeKey(userId), String(now));
	} catch {}
}
/** La question s'affiche seulement si la voiture est nécessaire et la réponse absente. */
function shouldAskTrips(carRequired, cols, userId) {
	if (carRequired !== true || !userId) return false;
	if (hasTripsAnswer(cols ?? {})) return false;
	return !isTripsSnoozed(userId);
}
var TripsPrompt = ({ userId, carRequired, columns, context, sitId, onAnswered }) => {
	const [visible, setVisible] = (0, import_react.useState)(() => shouldAskTrips(carRequired, columns, userId));
	const [saved, setSaved] = (0, import_react.useState)(null);
	const [failed, setFailed] = (0, import_react.useState)(false);
	const seenRef = (0, import_react.useRef)(false);
	const titleId = (0, import_react.useId)();
	(0, import_react.useEffect)(() => {
		if (!saved) setVisible(shouldAskTrips(carRequired, columns, userId));
	}, [
		carRequired,
		columns?.has_vehicle,
		columns?.has_license,
		userId,
		saved
	]);
	(0, import_react.useEffect)(() => {
		if (visible && !seenRef.current) {
			seenRef.current = true;
			trackEvent("trips_prompt_seen", { metadata: {
				context,
				sit_id: sitId ?? null
			} });
		}
	}, [
		visible,
		context,
		sitId
	]);
	if (saved) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		role: "status",
		className: "text-sm text-muted-foreground",
		"data-testid": "trips-prompt-saved",
		children: saved
	});
	if (!visible) return null;
	const answer = async (cols) => {
		if (cols.has_vehicle === null) return;
		setFailed(false);
		const { data, error } = await supabase.from("sitter_profiles").update({
			has_license: cols.has_license,
			has_vehicle: cols.has_vehicle
		}).eq("user_id", userId).select("user_id");
		if (error || !data || data.length === 0) {
			setFailed(true);
			return;
		}
		patchMyProfileCache(userId, {
			has_license: cols.has_license,
			has_vehicle: cols.has_vehicle
		}, "my-sitter-profile");
		trackEvent("trips_prompt_answered", { metadata: {
			context,
			sit_id: sitId ?? null,
			has_vehicle: cols.has_vehicle,
			has_license: cols.has_license
		} });
		setSaved("Merci, c'est noté sur votre profil.");
		onAnswered?.(cols);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-[18px] bg-pastel-sky p-4 space-y-3",
		"aria-labelledby": context === "application" ? titleId : void 0,
		"aria-label": context === "application" ? void 0 : "Pour vos trajets sur place",
		"data-testid": "trips-prompt",
		children: [
			context === "application" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				id: titleId,
				className: "flex items-center gap-2.5 text-base font-semibold text-pastel-sky-ink",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": true,
					className: "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-card",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Car, { className: "h-[18px] w-[18px]" })
				}), "Cette maison demande une voiture sur place."]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TripsQuestion, {
				value: columns ?? {},
				onChange: answer,
				roleLine: "Votre réponse rejoint votre profil et compte double sur les annonces où une voiture est nécessaire."
			}),
			failed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-destructive",
				children: "Enregistrement impossible pour le moment. Réessayez."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "block mx-auto text-sm text-muted-foreground underline underline-offset-2 min-h-11",
				onClick: () => {
					snoozeTrips(userId);
					setVisible(false);
					trackEvent("trips_prompt_snoozed", { metadata: {
						context,
						sit_id: sitId ?? null
					} });
				},
				children: "Plus tard"
			})
		]
	});
};
/**
* Page d'une annonce vue par un gardien connecté (SitterSitView) : la voiture
* nécessaire se dit en tête du contenu, puis la question des trajets si le
* gardien n'a jamais répondu. Lecture du profil seulement quand la voiture
* est nécessaire (cache partagé de src/lib/myProfile.ts).
*/
var SitCarNeed = ({ carRequired, userId, userRole, sitId }) => {
	const asksTrips = userRole === "sitter" || userRole === "both";
	const [cols, setCols] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (carRequired !== true || !userId || !asksTrips) return;
		let cancelled = false;
		fetchMySitterProfile(userId).then(({ data }) => {
			if (cancelled) return;
			const sp = data ?? {};
			setCols({
				has_license: typeof sp.has_license === "boolean" ? sp.has_license : null,
				has_vehicle: typeof sp.has_vehicle === "boolean" ? sp.has_vehicle : null
			});
		}).catch(() => {});
		return () => {
			cancelled = true;
		};
	}, [
		carRequired,
		userId,
		asksTrips
	]);
	if (carRequired !== true) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-6 space-y-3",
		"data-testid": "sit-car-need",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "inline-flex min-h-9 items-center gap-1.5 rounded-full bg-pastel-sky px-3 py-1.5 text-sm font-medium text-pastel-sky-ink",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Car, {
				className: "h-4 w-4",
				"aria-hidden": true
			}), "Voiture nécessaire sur place"]
		}), userId && asksTrips && cols && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TripsPrompt, {
			userId,
			carRequired: true,
			columns: cols,
			context: "sit_view",
			sitId,
			onAnswered: setCols
		})]
	});
};
var ApplicationModal = ({ open, onOpenChange, sitId, ownerId, ownerFirstName, petNames, city, startDate, endDate, onSuccess, hideIdentityHint = false, returnToStory = false, reapply = false, questions }) => {
	const { user } = useAuth();
	const navigate = useNavigate$1();
	const { identityRecommended } = useAccessLevel();
	const lookPhone = useIsMobile() && isLookOn();
	const [introFacts, setIntroFacts] = (0, import_react.useState)({});
	const [companionParagraph, setCompanionParagraph] = (0, import_react.useState)("");
	const asks = asksSentence(questions ?? []);
	const autoMessage = applicationOpening({
		ownerFirstName,
		petNames,
		city,
		startDate,
		endDate,
		...introFacts
	}) + (asks ? `\n\n${asks}` : "") + companionParagraph;
	const [storedAlmaLetter] = (0, import_react.useState)(() => readStoredAlmaLetter(sitId));
	const [message, setMessage] = (0, import_react.useState)(storedAlmaLetter ?? autoMessage);
	/**
	* Lot CAND2 : vrai dès que le texte ne vient plus du gabarit (saisie,
	* brouillon d'Alma, message d'une candidature reprise). Tant qu'il est
	* faux, le texte suit le gabarit complété (prénom, présentation).
	*/
	const touchedRef = (0, import_react.useRef)(storedAlmaLetter !== null);
	(0, import_react.useEffect)(() => {
		if (!touchedRef.current) setMessage(autoMessage);
	}, [autoMessage]);
	(0, import_react.useEffect)(() => {
		if (!open || !reapply || !user) return;
		let cancelled = false;
		supabase.from("applications").select("message").eq("sit_id", sitId).eq("sitter_id", user.id).eq("status", "cancelled").maybeSingle().then(({ data }) => {
			const previous = data?.message;
			if (!cancelled && previous && previous.trim()) {
				touchedRef.current = true;
				setMessage(previous);
			}
		});
		return () => {
			cancelled = true;
		};
	}, [
		open,
		reapply,
		user,
		sitId
	]);
	const [sending, setSending] = (0, import_react.useState)(false);
	const [sitterInfo, setSitterInfo] = (0, import_react.useState)(null);
	const [almaLoading, setAlmaLoading] = (0, import_react.useState)(false);
	const [almaDismissed, setAlmaDismissed] = (0, import_react.useState)(() => storedAlmaLetter !== null);
	const [almaUsed, setAlmaUsed] = (0, import_react.useState)(() => storedAlmaLetter !== null);
	const [almaDraftText, setAlmaDraftText] = (0, import_react.useState)(() => storedAlmaLetter);
	const [unpersonalizedConfirmOpen, setUnpersonalizedConfirmOpen] = (0, import_react.useState)(false);
	/**
	* Lot Y1 : annonce complète ou close au moment de l'envoi. Le message reste
	* dans la fenêtre de candidature, avec une sortie vers la recherche.
	*/
	const [closedNotice, setClosedNotice] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (open) setClosedNotice(null);
	}, [open, sitId]);
	const textareaRef = (0, import_react.useRef)(null);
	/**
	* Verrou synchrone anti double soumission. L'état `sending` n'est posé
	* qu'après plusieurs `await` (import dynamique, modération), ce qui laissait
	* passer un second clic et créait des candidatures en double.
	*/
	const sendingRef = (0, import_react.useRef)(false);
	const almaSeenRef = (0, import_react.useRef)(false);
	const [companionWarning, setCompanionWarning] = (0, import_react.useState)(null);
	const prefillAppliedRef = (0, import_react.useRef)(false);
	const [affinity, setAffinity] = (0, import_react.useState)(null);
	/** Lot SC3 : voiture requise et réponse du gardien, pour la question des trajets. */
	const [tripsCtx, setTripsCtx] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!user || !open) return;
		const load = async () => {
			const [profileRes, sitterRes, reviewRes, badgeRes, galleryRes, sitRes, ownerAffRes] = await Promise.all([
				supabase.from("profiles").select("first_name, avatar_url, city, identity_verified, pro_status, completed_sits_count").eq("id", user.id).single(),
				supabase.from("sitter_profiles").select("experience_years, animal_types, own_animals, travels_with_children, travels_with_own_animals, life_pace, lifestyle, availability_during, has_vehicle, has_license, farm_animals_ok, languages, interests, work_during_sit, sensitivities, special_animal_skills, sitter_type").eq("user_id", user.id).maybeSingle(),
				supabase.from("reviews").select("overall_rating").eq("reviewee_id", user.id).eq("published", true),
				supabase.from("badge_attributions").select("badge_id").eq("user_id", user.id),
				supabase.from("sitter_gallery").select("photo_url").eq("user_id", user.id).limit(4),
				supabase.from("sits").select("accepts_sitter_pets, accepts_sitter_children, owner_message, specific_expectations, property_id").eq("id", sitId).maybeSingle(),
				supabase.from("public_owner_profiles").select("preferred_sitter_types, home_ambiance, languages, interests, life_pace, presence_expected").eq("user_id", ownerId).maybeSingle()
			]);
			const reviews = reviewRes.data || [];
			const avgRating = reviews.length > 0 ? (reviews.reduce((s, r) => s + r.overall_rating, 0) / reviews.length).toFixed(1) : null;
			const badgeMap = /* @__PURE__ */ new Map();
			(badgeRes.data || []).forEach((b) => badgeMap.set(b.badge_id, (badgeMap.get(b.badge_id) || 0) + 1));
			const badgeCounts = Array.from(badgeMap.entries()).map(([badge_key, count]) => ({
				badge_key,
				count
			})).sort((a, b) => b.count - a.count);
			{
				const me = profileRes.data ?? {};
				setIntroFacts({
					sitterCity: me.city,
					completedSits: me.completed_sits_count
				});
			}
			setSitterInfo({
				profile: profileRes.data,
				sitterProfile: sitterRes.data,
				avgRating,
				reviewCount: reviews.length,
				badgeCounts,
				gallery: galleryRes.data || []
			});
			const sp = sitterRes.data || {};
			const sit = sitRes.data || {};
			const ownAnimalsDetail = (Array.isArray(sp.own_animals) ? sp.own_animals : []).filter((s) => s && s.toLowerCase() !== "non").map((s) => s.replace(/^Oui[\s,\-\u2014]*/i, "").trim()).filter(Boolean).join(", ");
			const acceptsPets = sit.accepts_sitter_pets || "discuss";
			const acceptsKids = sit.accepts_sitter_children || "discuss";
			const restrictiveText = `${sit.owner_message || ""}\n${sit.specific_expectations || ""}`;
			const petsRestricted = acceptsPets === "no" || acceptsPets === "discuss" && detectRestrictionInText(restrictiveText, "pets");
			const kidsRestricted = acceptsKids === "no" || acceptsPets === "discuss" && detectRestrictionInText(restrictiveText, "children") || acceptsKids === "discuss" && detectRestrictionInText(restrictiveText, "children");
			const petsMismatch = !!sp.travels_with_own_animals && petsRestricted;
			const childrenMismatch = !!sp.travels_with_children && kidsRestricted;
			if (petsMismatch || childrenMismatch) {
				const parts = [];
				if (petsMismatch) parts.push(`Cette annonce n'accepte pas les gardiens qui viennent avec leurs animaux. Votre profil indique que vous voyagez avec ${ownAnimalsDetail || "vos animaux"}.`);
				if (childrenMismatch) parts.push("Cette annonce n'accepte pas les gardiens qui viennent avec leurs enfants. Votre profil indique que vous voyagez parfois avec vos enfants.");
				parts.push("Vous pouvez tout de même postuler pour en discuter avec le propriétaire.");
				setCompanionWarning({
					text: parts.join(" "),
					petsMismatch,
					childrenMismatch,
					ownAnimalsLabel: ownAnimalsDetail
				});
				if (!prefillAppliedRef.current) {
					prefillAppliedRef.current = true;
					const companionsList = [];
					if (petsMismatch) companionsList.push(`mes animaux${ownAnimalsDetail ? ` (${ownAnimalsDetail})` : ""}`);
					if (childrenMismatch) companionsList.push("mes enfants");
					const paragraph = `\n\nJe précise que je voyage habituellement avec ${companionsList.join(" et ")}. J'en discuterai volontiers avec vous pour trouver une solution qui convienne à chacun.`;
					if (touchedRef.current) setMessage((prev) => prev.includes("Je précise que je voyage") ? prev : `${prev.trimEnd()}${paragraph}`);
					else setCompanionParagraph(paragraph);
				}
			} else setCompanionWarning(null);
			try {
				const ownerAff = ownerAffRes.data || null;
				const propertyId = sitRes.data?.property_id || null;
				let pets = [];
				let carRequired = null;
				if (propertyId) {
					const [{ data: petsData }, { data: propertyRow }] = await Promise.all([supabase.from("public_pets").select("species, special_needs, breed").eq("property_id", propertyId), supabase.from("properties").select("car_required").eq("id", propertyId).maybeSingle()]);
					pets = petsData || [];
					carRequired = propertyRow?.car_required ?? null;
				}
				setTripsCtx({
					carRequired,
					cols: {
						has_license: sp.has_license ?? null,
						has_vehicle: sp.has_vehicle ?? null
					}
				});
				if (ownerAff && sitterRes.data) {
					const ownerInput = {
						...ownerAff,
						pets,
						accepts_sitter_pets: sitRes.data?.accepts_sitter_pets ?? null,
						accepts_sitter_children: sitRes.data?.accepts_sitter_children ?? null,
						car_required: carRequired,
						distance_km: null
					};
					const sitterInput = sitterRes.data;
					setAffinity(computeAffinityResultFull(ownerInput, sitterInput));
				} else setAffinity(null);
			} catch {
				setAffinity(null);
			}
		};
		load();
	}, [
		user,
		open,
		sitId
	]);
	(0, import_react.useEffect)(() => {
		if (open && !almaSeenRef.current) {
			almaSeenRef.current = true;
			trackEvent("alma_application_bubble_seen", { metadata: { sit_id: sitId } });
			trackCowrite("shown", "candidature", { sit_id: sitId });
		}
		if (!open) {
			almaSeenRef.current = false;
			prefillAppliedRef.current = false;
			setCompanionWarning(null);
		}
	}, [open, sitId]);
	const doSendInner = async (viaUneditedDraft = false) => {
		if (!user || !message.trim()) return;
		if (isLlmRefusal(message)) {
			toast({
				title: "Message à retravailler",
				description: "Le brouillon ressemble à une réponse d'assistant IA en échec. Récrivez quelques phrases personnelles avant d'envoyer.",
				variant: "destructive"
			});
			return;
		}
		{
			const verdict = await moderateContent("message", message.trim());
			if (verdict.status === "block") {
				toast({
					title: RETENTION_TITLE.application,
					description: describeRetainedText("application", verdict),
					variant: "destructive"
				});
				return;
			}
		}
		if (viaUneditedDraft) try {
			await trackEvent("application_sent_unedited_draft", { metadata: { sit_id: sitId } });
		} catch {}
		setSending(true);
		const { data: sitCheck } = await supabase.from("sits").select("status, accepting_applications, max_applications").eq("id", sitId).single();
		if (!sitCheck || sitCheck.status !== "published" || !sitCheck.accepting_applications) {
			setSending(false);
			setClosedNotice(SIT_CLOSED_NOTICE);
			return;
		}
		const { data: created, error } = reapply ? await supabase.rpc("reapply_to_sit", {
			p_sit_id: sitId,
			p_message: message.trim()
		}).then((r) => ({
			data: r.data ? { id: r.data } : null,
			error: r.error
		})) : await supabase.from("applications").insert({
			sit_id: sitId,
			sitter_id: user.id,
			message: message.trim(),
			status: "pending"
		}).select("id").single();
		if (error) {
			setSending(false);
			if (error.code === "23505") {
				toast({
					title: "Candidature déjà envoyée",
					description: "Vous avez déjà postulé à cette annonce."
				});
				onOpenChange(false);
				onSuccess();
				return;
			}
			const sitClosed = describeSitClosedError(error.message);
			if (sitClosed) {
				setClosedNotice(sitClosed);
				return;
			}
			if (String(error.message ?? "").includes("PROFILE_INCOMPLETE")) {
				toast({
					title: "Profil à compléter",
					description: "Complétez votre profil jusqu'à 40 % pour pouvoir candidater. Vous pouvez déjà consulter toutes les annonces.",
					variant: "destructive"
				});
				return;
			}
			toast({
				title: "Erreur",
				description: "Impossible d'envoyer la candidature.",
				variant: "destructive"
			});
			return;
		}
		try {
			await trackEvent(almaUsed ? "alma_application_sent_with_draft" : "alma_application_sent_without_draft", { metadata: { sit_id: sitId } });
		} catch {}
		clearStoredAlmaLetter(sitId);
		if (almaUsed) trackCowrite("sent", "candidature", {
			sit_id: sitId,
			edited: cowriteEdited(almaDraftText, message)
		});
		try {
			await trackEvent("application_submitted", {
				source: "modal",
				metadata: {
					source: "modal",
					used_alma_draft: almaUsed,
					message_length: message.trim().length,
					sit_id: sitId
				}
			});
		} catch {}
		const digestAttr = readDigestAttribution(sitId);
		try {
			await trackFirstAction("application_sent", {
				sit_id: sitId,
				from_digest: !!digestAttr,
				digest_email_id: digestAttr?.email_id ?? null
			});
		} catch {}
		if (digestAttr) {
			try {
				await trackEvent("sitter_digest_apply_from_email", {
					source: "ApplicationModal",
					metadata: {
						sit_id: sitId,
						application_id: created?.id ?? null,
						email_id: digestAttr.email_id ?? null
					}
				});
			} catch {}
			clearDigestAttribution();
		}
		const { data: convId, error: convErr } = await supabase.rpc("get_or_create_conversation", {
			p_other_user_id: ownerId,
			p_context_type: "sit_application",
			p_sit_id: sitId,
			p_small_mission_id: null
		});
		if (!convErr && convId) await supabase.from("messages").insert({
			conversation_id: convId,
			sender_id: user.id,
			content: message.trim()
		});
		setSending(false);
		invalidateMySentApplications(user.id);
		const storyTarget = returnToStory ? afterApplyTarget({
			firstName: ownerFirstName,
			phone: !isDesktopViewport()
		}) : null;
		if (!storyTarget) toast({
			title: "Candidature envoyée !",
			description: "Vous serez notifié quand le propriétaire répondra."
		});
		onOpenChange(false);
		onSuccess();
		if (storyTarget) navigate(storyTarget);
	};
	/**
	* Point d'entrée unique de l'envoi, protégé par un verrou synchrone :
	* un second clic pendant l'envoi (double clic, double événement tactile,
	* ou deux boutons distincts) est ignoré.
	*/
	const doSend = async (viaUneditedDraft = false) => {
		if (sendingRef.current) return;
		sendingRef.current = true;
		try {
			await doSendInner(viaUneditedDraft);
		} finally {
			sendingRef.current = false;
		}
	};
	const handleSend = () => {
		if (!user || !message.trim() || sending || sendingRef.current) return;
		const trimmed = message.trim();
		if (almaDraftText && trimmed === almaDraftText.trim()) {
			setUnpersonalizedConfirmOpen(true);
			return;
		}
		doSend(false);
	};
	const p = sitterInfo?.profile;
	if (closedNotice) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-w-md",
			"data-testid": "application-closed-notice",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
				className: "font-heading",
				children: closedNotice.title
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: closedNotice.description })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					onClick: () => onOpenChange(false),
					children: "Fermer"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/recherche",
						onClick: () => onOpenChange(false),
						children: "Voir d'autres gardes"
					})
				})]
			})]
		})
	});
	const draftWithAlma = async () => {
		setAlmaLoading(true);
		try {
			const { data, error } = await supabase.functions.invoke("draft-application-letter", { body: { sit_id: sitId } });
			if (error) throw error;
			if (data?.error) throw new Error(data.error);
			const draft = data?.draft;
			if (!draft) throw new Error("Aucun brouillon reçu");
			touchedRef.current = true;
			setMessage(draft);
			setAlmaDraftText(draft);
			storeAlmaLetter(sitId, draft);
			setAlmaUsed(true);
			setAlmaDismissed(true);
			await trackEvent("alma_application_letter_generated", { metadata: { sit_id: sitId } });
			trackCowrite("used", "candidature", { sit_id: sitId });
			toast({
				title: "Brouillon Alma prêt",
				description: "Vous pouvez relire et personnaliser avant d'envoyer."
			});
		} catch (e) {
			toast({
				title: "Alma indisponible",
				description: e?.message || "Réessayez dans un instant.",
				variant: "destructive"
			});
		} finally {
			setAlmaLoading(false);
		}
	};
	const ownerName = formatFirstName(publicFirstName(ownerFirstName)) || "le propriétaire";
	const addIdea = (text) => {
		touchedRef.current = true;
		setMessage((m) => `${m.replace(/\s+$/, "")}\n\n${text}`);
		trackEvent("application_idea_added", { metadata: { sit_id: sitId } });
		window.setTimeout(() => {
			const el = textareaRef.current;
			if (el) {
				el.focus();
				el.setSelectionRange(el.value.length, el.value.length);
			}
		}, 0);
	};
	const lookIdeas = applicationIdeas(startDate, endDate);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, {
		open,
		onOpenChange,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: lookPhone ? "left-0 top-0 h-[100dvh] max-h-none w-full max-w-none translate-x-0 translate-y-0 overflow-y-auto overflow-x-hidden rounded-none p-5 pb-0 grid-cols-[minmax(0,1fr)] content-start gap-4" : "max-w-2xl max-h-[90vh] overflow-y-auto overflow-x-hidden grid-cols-[minmax(0,1fr)]",
			"data-testid": lookPhone ? "application-look" : void 0,
			children: [
				lookPhone ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, {
					className: "pr-8 text-left",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "m-0 text-[14px] font-bold uppercase tracking-[0.12em] text-[#8A5D3B]",
							children: "Postuler"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, {
							className: "font-heading text-[28px] font-semibold leading-tight",
							children: ["Votre candidature à ", ownerName]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogDescription, {
							className: "text-[17px] leading-relaxed text-foreground/85",
							children: [ownerName, " le lit avec votre profil. Une rencontre avant la garde reste possible si vous le souhaitez tous les deux."]
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
					className: "font-heading",
					children: "Postuler à cette garde"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Le propriétaire verra votre profil ci-dessous en plus de votre message." })] }),
				affinity && !lookPhone && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 flex-wrap mt-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AffinityBadge, {
						result: affinity,
						size: "md",
						trackingContext: "application_modal",
						trackingId: sitId
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs text-muted-foreground",
						children: "Votre affinité avec ce propriétaire"
					})]
				}),
				user && tripsCtx && !lookPhone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TripsPrompt, {
					userId: user.id,
					carRequired: tripsCtx.carRequired,
					columns: tripsCtx.cols,
					context: "application",
					sitId,
					onAnswered: (cols) => setTripsCtx((cur) => cur ? {
						...cur,
						cols
					} : cur)
				}),
				companionWarning && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, {
					className: "mt-1 border-warning/40 bg-warning/10 text-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-4 w-4 text-warning" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, {
						className: "text-sm",
						children: companionWarning.text
					})]
				}),
				identityRecommended && !hideIdentityHint && lookPhone && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/settings?section=security&src=application_modal",
					className: "order-last flex min-h-[48px] items-center gap-2 text-[16px] text-foreground underline underline-offset-4",
					"data-testid": "application-look-identity",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
						className: "h-5 w-5 shrink-0 text-primary",
						"aria-hidden": "true"
					}), "Vérifier mon identité rassure les propriétaires"]
				}),
				identityRecommended && !hideIdentityHint && !lookPhone && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-lg p-3 flex items-start gap-2.5 mt-1",
					style: {
						backgroundColor: "hsl(40 33% 96%)",
						borderLeft: "3px solid hsl(153 42% 30%)"
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-4 w-4 text-primary mt-0.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1 flex-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold text-foreground",
								children: "Conseil, vérifiez votre identité pour être plus souvent retenu"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: "L'écusson « Identité vérifiée » rassure les propriétaires. Vous pouvez postuler dès maintenant et vérifier votre identité plus tard."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/settings?section=security&src=application_modal",
								className: "text-xs text-primary font-medium hover:underline inline-block mt-0.5",
								children: "Vérifier mon identité (1 min) →"
							})
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-[minmax(0,1fr)] md:grid-cols-[minmax(0,1fr)_220px] gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "application-message",
								className: lookPhone ? "sr-only" : "text-sm font-medium",
								children: "Votre message"
							}),
							!almaDismissed && !lookPhone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaBubble, {
								audience: "sitter",
								variant: "inline",
								loading: almaLoading,
								onDismiss: () => setAlmaDismissed(true),
								actions: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "button",
									size: "sm",
									className: "h-auto min-h-[44px] whitespace-normal text-left",
									onClick: () => void draftWithAlma(),
									disabled: almaLoading,
									children: "Oui, écrire un brouillon"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "button",
									size: "sm",
									variant: "ghost",
									className: "h-auto min-h-[44px] whitespace-normal text-left",
									onClick: () => setAlmaDismissed(true),
									children: "Non, je préfère écrire moi-même"
								})] }),
								children: "Je peux vous suggérer un début de lettre à partir de votre bio et de cette annonce. Vous gardez le contrôle."
							}),
							almaUsed && !almaDismissed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[10px] font-medium text-primary/80 uppercase tracking-wider",
								children: "Brouillon Alma, à personnaliser"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
								ref: textareaRef,
								id: "application-message",
								value: message,
								onChange: (e) => {
									touchedRef.current = true;
									setMessage(e.target.value);
								},
								rows: lookPhone ? 9 : 10,
								className: lookPhone ? "resize-none text-[17px] leading-relaxed" : "resize-none",
								placeholder: "Votre message de candidature...",
								"aria-describedby": "application-message-help"
							}),
							lookPhone && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col gap-2",
								"data-testid": "application-look-ideas",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "m-0 text-[17px] font-semibold text-foreground",
										children: "Ajoutez une phrase"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex flex-wrap gap-2",
										children: lookIdeas.map((idea) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => addIdea(idea.text),
											className: "inline-flex min-h-[46px] items-center rounded-xl border-[1.5px] border-dashed border-[#CFC4B3] bg-card px-3.5 text-[16px] font-semibold text-foreground",
											children: ["+ ", idea.label]
										}, idea.label))
									}),
									!almaUsed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => void draftWithAlma(),
										disabled: almaLoading,
										className: "flex min-h-[48px] w-fit items-center text-[17px] font-semibold text-primary underline underline-offset-4",
										"data-testid": "application-look-alma",
										children: almaLoading ? "Alma écrit…" : "Alma peut l'écrire avec vous"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								id: "application-message-help",
								className: lookPhone ? "sr-only" : "text-xs text-muted-foreground",
								"data-testid": "application-message-help",
								children: "Présentez-vous, dites d'où vous venez, comment vous arrivez et à quelle date. Une rencontre avant la garde reste possible, si vous le souhaitez tous les deux."
							}),
							shouldWarnPricing(message, sitterInfo?.profile?.pro_status) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PricingAuthorWarning, {}),
							almaUsed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: "Brouillon Alma inséré, à personnaliser avant envoi."
							})
						]
					}), sitterInfo && (lookPhone ? (node) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookFold, {
						id: "apercu",
						title: `Ce ${queElide(ownerName)} verra`,
						sub: "Votre photo, votre ville, votre expérience",
						last: true,
						children: node
					}) : (node) => node)(/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-accent/50 rounded-xl p-4 space-y-3 h-fit",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60",
								children: "Ce que le proprio verra"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Avatar, {
									className: "h-11 w-11",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, { src: p?.avatar_url }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarFallback, {
										className: "font-semibold bg-primary/10 text-primary",
										children: publicFirstName(p?.first_name).charAt(0) || "?"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-medium text-sm",
										children: publicFirstName(p?.first_name)
									}), p?.identity_verified && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "h-3.5 w-3.5 text-primary" })]
								}), p?.city && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs text-muted-foreground flex items-center gap-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-3 w-3" }),
										" ",
										p.city
									]
								})] })]
							}),
							sitterInfo.avgRating && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5 text-sm",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "h-4 w-4 text-amber-500 fill-amber-500" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold",
										children: sitterInfo.avgRating
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-xs text-muted-foreground",
										children: [
											"(",
											sitterInfo.reviewCount,
											" avis)"
										]
									})
								]
							}),
							sitterInfo.sitterProfile?.experience_years && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground",
								children: [sitterInfo.sitterProfile.experience_years, " d'expérience"]
							}),
							sitterInfo.gallery.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-2 gap-1 rounded-lg overflow-hidden",
								children: sitterInfo.gallery.slice(0, 4).map((g, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: storageImageUrl(g.photo_url, {
										width: 310,
										height: 64
									}),
									alt: "",
									className: "w-full h-16 object-cover"
								}, i))
							}),
							!sitterInfo.avgRating && sitterInfo.badgeCounts.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground italic",
								children: "Complétez votre profil pour rassurer les propriétaires !"
							})
						]
					}))]
				}),
				(sitterInfo?.profile?.pro_status === "declared" || sitterInfo?.profile?.pro_status === "verified") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-2 rounded-xl border border-border bg-accent/40 p-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-foreground",
						children: "Votre statut professionnel sera visible par le propriétaire. Une garde sur Guardiens se fait sans échange d'argent, la maison contre la présence, et vos prestations rémunérées se traitent en dehors de la plateforme."
					})
				}),
				lookPhone ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "sticky bottom-0 -mx-5 border-t border-border bg-background px-5 pb-[calc(env(safe-area-inset-bottom)+14px)] pt-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: handleSend,
						disabled: sending || !message.trim(),
						size: "lg",
						className: "w-full",
						...pinceauProps("Envoyer ma candidature"),
						children: sending ? "Envoi..." : "Envoyer ma candidature"
					})
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex justify-end gap-2 mt-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => onOpenChange(false),
						children: "Annuler"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: handleSend,
						disabled: sending || !message.trim(),
						className: "gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-4 w-4" }), sending ? "Envoi..." : "Envoyer ma candidature"]
					})]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
			open: unpersonalizedConfirmOpen,
			onOpenChange: setUnpersonalizedConfirmOpen,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Un mot personnel fait la différence" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, { children: "Ce message est le brouillon d'Alma tel quel. Les propriétaires choisissent d'abord une personne : une phrase personnelle augmente vos chances d'être choisi(e)." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, {
				onClick: () => {
					setUnpersonalizedConfirmOpen(false);
					setTimeout(() => textareaRef.current?.focus(), 50);
				},
				children: "Personnaliser mon message"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
				onClick: () => {
					setUnpersonalizedConfirmOpen(false);
					doSend(true);
				},
				children: "Envoyer quand même"
			})] })] })
		})]
	});
};
//#endregion
export { ApplicationModal as default, SitCarNeed as t };
