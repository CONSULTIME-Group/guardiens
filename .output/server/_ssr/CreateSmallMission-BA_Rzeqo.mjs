import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { c as useSearchParams, o as useNavigate$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { o as pinceauProps, r as isLookOn } from "./lookPreview-BVTqDLEb.mjs";
import { n as buttonVariants, t as Button } from "./button-CtTYFzzY.mjs";
import { i as i18n, o as useTranslation } from "./react-DN1aXhBb.mjs";
import { c as trackEvent, d as trackFirstAction } from "./analytics-B-PSPMub.mjs";
import { r as useQueryClient } from "../_libs/tanstack__react-query2.mjs";
import { h as useMyProfile, m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as Calendar } from "../_libs/lucide-react25.mjs";
import { t as Check } from "../_libs/lucide-react31.mjs";
import { t as ChevronLeft } from "../_libs/lucide-react33.mjs";
import { t as ChevronRight } from "../_libs/lucide-react34.mjs";
import { t as CircleAlert } from "../_libs/lucide-react36.mjs";
import { t as MapPin } from "../_libs/lucide-react106.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
import { t as startOfDay } from "../_libs/date-fns8.mjs";
import { t as parseISO } from "../_libs/date-fns31.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { t as Label } from "./label-BPuF5-mq.mjs";
import { t as PostalCodeCityFields } from "./PostalCodeCityFields-BJsEPaHh.mjs";
import { i as inferMissionCategory } from "./missionCategories-CoPyOVKo.mjs";
import { t as useIsMobile } from "./use-mobile-BHjt32rF.mjs";
import { n as useToast } from "./use-toast-KrvZ-dr_.mjs";
import { n as previousPath, r as recordMissionCreatedAttribution } from "./navHistory-DpFrJEqb.mjs";
import { r as useHideBottomNav } from "./ChromeVisibility-CwQs55Sr.mjs";
import { a as rememberPublishIntent, n as dropPublishIntentFor, t as clearPublishIntent } from "./postOnboardingIntent-DXCAwzu7.mjs";
import { n as trackCowrite, t as cowriteEdited } from "./cowrite-BG2h8nIh.mjs";
import { n as automatedRetentionNotice } from "./moderation-9YaRgA8i.mjs";
import { t as useAccessLevel } from "./useAccessLevel-Y5kMRPHt.mjs";
import { t as sanitizeUserTitle } from "./sanitizeTitle-CiYUc7Aw.mjs";
import { n as readPublishVia, t as readFormPrefill } from "./formPrefill-BhGaO-Ai.mjs";
import { a as selfOfferSitterSignals, i as rehomingSignals, n as moneyWordingSignals, o as sitLikeSignals, s as writeSitPrefill, t as hasMoneyMention } from "./missionContentGuards-BNy0rHHo.mjs";
import { i as isHomeworkHelpRequest, n as HOMEWORK_CONDITIONS_SOURCE, r as HOMEWORK_CONDITIONS_TITLE, t as HOMEWORK_CONDITIONS } from "./missionHomework-BoU0SemB.mjs";
import { t as geocodeCity } from "./geocode--nw7k58q.mjs";
import { t as MissionPhotoUpload } from "./MissionPhotoUpload-TtwFGMmd.mjs";
import { n as detectContactDetails, t as contactDetailsMessage } from "./contact-details-BCrTC-ih.mjs";
import { t as stripEmojis } from "./stripEmojis-DYevLwBL.mjs";
import { d as chipPrefixOf, f as needAudienceTitle, m as placeFromProfile, p as ownTitleText, s as NEED_STEP_LABELS, u as applyChipPrefix } from "./depEntraide-_P37Jl5k.mjs";
import { i as reportsSitLike, l as sitPrefillNote, n as SIT_MODE_QUESTION_TITLE, o as shouldAskSitMode, r as isMissionSitMode, s as sitCreateUrl, t as SIT_MODE_OPTIONS } from "./missionSitMode-BQRx8Q38.mjs";
import { t as draftMissionFromPhrase } from "./missionDraft-BTWuTiuW.mjs";
import { a as DrawerHeader, n as DrawerClose, o as DrawerTitle, r as DrawerContent, s as DrawerTrigger, t as Drawer$1 } from "./drawer-Cpm_usuH.mjs";
import { t as QUESTIONS_COPY } from "./communityQuestions-GEZifxwu.mjs";
import { n as composeExchangeOffer, t as EXCHANGE_SUGGESTIONS } from "./entraideExchange-C3-tDZyM.mjs";
import { i as publishedReachLine } from "./entraideCopy-BC_oe3qW.mjs";
import { t as IdentityRecommendedHint } from "./IdentityRecommendedHint-CpyWYLEG.mjs";
import { t as DayPicker } from "../_libs/react-day-picker.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/CreateSmallMission-BA_Rzeqo.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
i18n.addResourceBundle("fr", "common", JSON.parse("{\"create_mission_page\":{\"meta_title_offer\":\"Je propose un coup de main | Guardiens\",\"meta_title_need\":\"J'ose demander un coup de main | Guardiens\",\"meta_description\":\"Publiez une demande ou une offre d'entraide. Des coups de main entre gens du coin, échangés contre un merci, un repas ou un service rendu.\",\"back\":\"Retour\",\"encouragement_title_need\":\"J'ose demander un coup de main\",\"encouragement_title_offer\":\"Je propose un coup de main\",\"encouragement_offer\":\"Décrivez ce que vous savez faire, même modestement, et le temps que vous pouvez donner. Quelqu'un du coin a peut-être besoin exactement de ça.\",\"encouragement_need\":\"Décrivez votre besoin, même petit : vous offrez à quelqu'un du coin l'occasion de rendre service.\",\"note_label\":\"À noter :\",\"note_text\":\"l'Entraide concerne des coups de main ponctuels, le temps d'une visite. Pour une garde avec nuitées, passez par la garde de maison.\",\"free_badge\":\"Un service contre un service, ouvert à tous.\",\"card_title_offer\":\"J'ai du temps à offrir\",\"card_title_need\":\"J'ose demander\",\"publishing_label\":\"Vous publiez…\",\"type_need\":\"Une demande\",\"type_offer\":\"Une offre d'aide\",\"category_label\":\"Catégorie\",\"title_label\":\"Titre\",\"title_ph_offer\":\"Ex : Je peux promener un chien le week-end\",\"title_ph_need\":\"Ex : Promener mon chien 3 fois cette semaine\",\"desc_label_offer\":\"Ce que vous proposez\",\"desc_label_need\":\"Description\",\"desc_ph_offer\":\"Décrivez ce que vous savez faire. Soyez concret : quand êtes-vous dispo, à quelle fréquence, ce qu'il faut savoir.\",\"desc_ph_need\":\"Décrivez ce dont vous avez besoin. Soyez précis : quand, combien de temps, ce qu'il faut savoir.\",\"exchange_label_offer\":\"Ce que vous aimeriez en échange\",\"exchange_label_need\":\"En échange\",\"exchange_ph_offer\":\"Ex : à voir ensemble, un service en retour, un café et une bonne conversation\",\"exchange_ph_need\":\"Ex : un coup de main en retour quand vous en aurez besoin, un arrosage cet été, un panier du jardin\",\"exchange_error_euros\":\"Ici on s'échange des coups de main, des savoir-faire et des bons repas. Retirez le montant en euros pour publier.\",\"date_label\":\"Date (optionnel)\",\"date_placeholder\":\"Choisir une date\",\"date_clear\":\"Effacer\",\"duration_label\":\"Durée estimée\",\"duration_placeholder\":\"Choisir...\",\"dur_1_2h\":\"1-2 heures\",\"dur_half_day\":\"Une demi-journée\",\"dur_several\":\"Plusieurs passages\",\"dur_weekend\":\"Un week-end\",\"photo_label\":\"Photo\",\"photo_label_optional\":\"Photo (facultatif)\",\"photo_help_required\":\"Une photo montre de quoi il s'agit, et les publications qui en ont une reçoivent bien plus de réponses.\",\"photo_help_optional\":\"Ajoutez une photo si vous avez quelque chose à montrer, sinon passez.\",\"photo_error_required\":\"Ajoutez une photo pour cette publication.\",\"photo_uploading\":\"Envoi de la photo en cours\",\"photo_failed_hint\":\"L'envoi de la photo est à relancer. Réessayez, ou publiez maintenant et ajoutez la photo plus tard.\",\"photo_skip\":\"Publier maintenant\",\"photo_waived\":\"Publication immédiate activée, photo à ajouter plus tard\",\"submit_publishing\":\"Publication...\",\"submit_offer\":\"J'ai du temps à offrir\",\"submit_need\":\"J'ose, je publie\",\"toast_required_title\":\"Champs requis\",\"toast_required_desc\":\"Remplissez tous les champs obligatoires.\",\"toast_error_title\":\"Erreur\",\"toast_published_title\":\"Votre besoin est en ligne.\",\"toast_published_desc\":\"On vous emmène la voir.\",\"title_question_need\":\"De quoi avez-vous besoin ?\",\"title_question_offer\":\"Qu'est-ce que vous pouvez faire ?\",\"photo_profile_note\":\"Votre photo de profil illustrera votre offre.\",\"photo_profile_missing\":\"Ajoutez une photo de profil ici : c'est facultatif, et cela aide les gens à se projeter.\"}}"), true, true);
function Calendar$1({ className, classNames, showOutsideDays = true, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DayPicker, {
		showOutsideDays,
		className: cn("p-3", className),
		classNames: {
			months: "relative flex flex-col sm:flex-row gap-4",
			month: "space-y-4",
			month_caption: "flex justify-center pt-1 relative items-center h-7",
			caption_label: "text-sm font-medium",
			nav: "absolute inset-x-1 top-1 z-10 flex items-center justify-between",
			button_previous: cn(buttonVariants({ variant: "outline" }), "h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100"),
			button_next: cn(buttonVariants({ variant: "outline" }), "h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100"),
			month_grid: "w-full border-collapse space-y-1",
			weekdays: "flex",
			weekday: "text-muted-foreground rounded-md w-9 font-normal text-[0.8rem]",
			week: "flex w-full mt-2",
			day: "h-9 w-9 text-center text-sm p-0 relative rounded-md focus-within:relative focus-within:z-20",
			day_button: cn(buttonVariants({ variant: "ghost" }), "h-9 w-9 p-0 font-normal"),
			range_end: "day-range-end",
			selected: "[&>button]:bg-primary [&>button]:text-primary-foreground [&>button]:hover:bg-primary [&>button]:hover:text-primary-foreground [&>button]:focus:bg-primary [&>button]:focus:text-primary-foreground",
			today: "[&>button]:bg-accent [&>button]:text-accent-foreground",
			outside: "day-outside text-muted-foreground opacity-50",
			disabled: "text-muted-foreground opacity-50",
			range_middle: "[&>button]:bg-accent [&>button]:text-accent-foreground",
			hidden: "invisible",
			...classNames
		},
		components: { Chevron: ({ orientation }) => orientation === "left" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "h-4 w-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-4 w-4" }) },
		...props
	});
}
Calendar$1.displayName = "Calendar";
/**
* Lot ALMA2 (10/11/2026, arène « Alma vivante », lot L2) : écrire avec Alma.
*
* Encart sous le champ principal : le membre dit son besoin en une phrase,
* Alma met en forme, le texte arrive dans le formulaire et le membre le relit.
* Mesure : alma_cowrite_shown à l'affichage, alma_cowrite_used au brouillon
* reçu (src/lib/alma/cowrite.ts). L'envoi est mesuré par l'écran parent.
*/
function AlmaCoWrite({ moment, intro, placeholder, onDraft, minLength = 10 }) {
	const [phrase, setPhrase] = (0, import_react.useState)("");
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [done, setDone] = (0, import_react.useState)(false);
	const shownRef = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		if (shownRef.current) return;
		shownRef.current = true;
		trackCowrite("shown", moment);
	}, [moment]);
	const ready = phrase.trim().length >= minLength && !loading;
	const submit = async () => {
		if (!ready) return;
		setLoading(true);
		try {
			if (await onDraft(phrase.trim())) {
				trackCowrite("used", moment, { phrase_length: phrase.trim().length });
				setDone(true);
			}
		} finally {
			setLoading(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-card border border-dashed border-border bg-card p-3 space-y-2",
		"data-testid": "alma-cowrite",
		"data-moment": moment,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-start gap-2.5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-0.5 h-8 w-8 shrink-0 rounded-full",
				style: { background: "radial-gradient(circle at 30% 30%, hsl(var(--hero-paper)) 0%, hsl(var(--primary) / 0.18) 100%)" },
				"aria-hidden": "true"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0 flex-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-[13px] font-bold leading-tight text-primary",
					children: ["Alma ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-normal text-muted-foreground",
						children: "· Compagne IA de Guardiens"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-0.5 text-sm text-foreground/90",
					children: done ? "C'est dans le formulaire. Relisez, ajustez, c'est votre texte." : intro
				})]
			})]
		}), !done && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-col gap-2 sm:flex-row",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				value: phrase,
				onChange: (e) => setPhrase(e.target.value),
				onKeyDown: (e) => {
					if (e.key === "Enter") {
						e.preventDefault();
						submit();
					}
				},
				placeholder,
				maxLength: 800,
				className: "h-11 text-base",
				"aria-label": "Votre besoin en une phrase"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "button",
				variant: "outline",
				className: "h-11 shrink-0",
				disabled: !ready,
				onClick: () => void submit(),
				children: loading ? "Alma écrit…" : "Écrire avec Alma"
			})]
		})]
	});
}
/** Seul prérequis de publication : être connecté. */
var canPublishSmallMission = (isAuthenticated) => isAuthenticated;
/**
* Lot E12 (14/10/2026) : la garde d'enfants est exclue de l'Entraide.
*
* Décision de Jérémie du 14/10/2026, qui remplace celle du 11/10/2026 : un
* besoin qui demande de garder un mineur est refusé à la publication (CGU 7).
* L'aide aux devoirs reste possible. Module pur, sans dépendance, partagé par
* le site (src/lib/missionChildCare.ts) et par Alma. Détection volontairement étroite : elle
* vise la garde d'un enfant, jamais un animal ni une simple mention d'enfants
* dans le foyer.
*/
var CHILD = "(?:enfants?|fils|filles?|b[ée]b[ée]s?|petits?-enfants?|petite-fille|petit-fils|gamins?|loulous?|petits?|petites?)";
var MINE = "(?:mon|ma|mes|nos|notre|les|leurs?)";
var PATTERNS = [
	/\bgardes?\s+d['’]\s*enfants?\b/i,
	/\bbaby[\s-]?sitt?(?:ing|eur|euse|er)?\b/i,
	/\bnounou\b/i,
	new RegExp(`\\bgarder\\s+${MINE}\\s+${CHILD}\\b`, "i"),
	new RegExp(`\\bs['’]\\s*occuper\\s+(?:de\\s+)?${MINE}\\s+${CHILD}\\b`, "i"),
	new RegExp(`\\b(?:aller\\s+)?chercher\\s+${MINE}\\s+${CHILD}\\s+(?:à|a)\\s+l['’]\\s*(?:école|ecole|crèche|creche)\\b`, "i"),
	/\bsortie\s+d['’]\s*(?:école|ecole|crèche|creche)\b/i
];
function isChildCareRequest(title, description = "") {
	const text = `${title}\n${description}`;
	return PATTERNS.some((p) => p.test(text));
}
var CHILD_CARE_EXCLUDED_TITLE = "Garde d'enfants";
var CHILD_CARE_EXCLUDED_MESSAGE = "La garde d'enfants reste hors de l'Entraide Guardiens, qui réunit des coups de main entre adultes : jardin, potager, courses, trajets, jeux de société, aide aux devoirs.";
/**
* Lot J2d : encadré d'information sur l'aide aux devoirs (CGU 7.4), affiché
* par le formulaire de besoin quand le texte en parle. Information seule,
* la publication reste possible.
*/
var HomeworkConditionsNote = () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "rounded-xl border border-primary/30 bg-primary/5 p-4 space-y-2",
	role: "note",
	"data-testid": "homework-conditions-note",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm font-semibold text-foreground",
			children: HOMEWORK_CONDITIONS_TITLE
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "list-disc pl-5 space-y-1 text-xs text-muted-foreground",
			children: HOMEWORK_CONDITIONS.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: line }, line))
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted-foreground",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/cgu",
				target: "_blank",
				rel: "noopener noreferrer",
				className: "underline hover:text-foreground",
				children: HOMEWORK_CONDITIONS_SOURCE
			})
		})
	]
});
async function resolveMissionCoords(place, geocode, postalLookup) {
	if (place.fieldCoords) return place.fieldCoords;
	const postal = place.postalCode.trim();
	if (/^\d{5}$/.test(postal)) {
		const official = postalLookup ? await postalLookup(postal, place.city.trim()).catch(() => null) : null;
		if (official) return official;
		const byPostal = await geocode(postal, "FR").catch(() => null);
		if (byPostal) return byPostal;
	}
	const city = place.city.trim();
	if (city.length >= 2) {
		const byCity = await geocode(city, "FR").catch(() => null);
		if (byCity) return byCity;
	}
	return null;
}
var MISSION_PLACE_NOT_FOUND = "Saisissez à nouveau le code postal de votre commune, puis choisissez-la si une liste s'affiche : votre besoin part alors vers les personnes disponibles les plus proches.";
/** Centre d'une commune par l'annuaire officiel (geo.api.gouv.fr), la commune nommée de préférence. */
async function officialPostalCentre(postalCode, city) {
	const res = await fetch(`https://geo.api.gouv.fr/communes?codePostal=${encodeURIComponent(postalCode)}&fields=nom,centre&limit=20`);
	if (!res.ok) return null;
	const rows = await res.json();
	const fold = (v) => v.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
	const match = rows.find((row) => fold(row.nom) === fold(city)) ?? rows[0];
	if (!match?.centre?.coordinates) return null;
	const [lng, lat] = match.centre.coordinates;
	return {
		lat,
		lng
	};
}
/** Vocabulaire de garde prolongée, hors coup de main ponctuel. */
var MULTI_DAY_RX = new RegExp([
	"\\bgardes?\\b",
	"\\bgarder\\b",
	"\\bgardiennage\\b",
	"pendant\\s+(les\\s+)?vacances",
	"pendant\\s+(mon|notre)\\s+absence",
	"pendant\\s+\\d+\\s*(jours?|semaines?|mois)",
	"pendant\\s+(deux|trois|quatre|cinq|plusieurs)\\s+(jours?|semaines?|mois)",
	"\\bnoel\\b",
	"\\bsejour\\b",
	"nourrir\\s+pendant\\s+(mon|notre)\\s+absence"
].join("|"), "i");
var normalize = (value) => value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’]/g, "'");
/** Écart en jours entiers entre deux dates ISO, ou null. */
function dayGap(start, end) {
	if (!start || !end) return null;
	const a = new Date(start).getTime();
	const b = new Date(end).getTime();
	if (Number.isNaN(a) || Number.isNaN(b)) return null;
	return Math.round((b - a) / 864e5);
}
function looksLikeMultiDaySit(title, description, dateNeeded, endDate) {
	const gap = dayGap(dateNeeded, endDate);
	if (gap !== null && gap > 2) return true;
	const text = normalize(`${title ?? ""} ${description ?? ""}`);
	if (!text.trim()) return false;
	return MULTI_DAY_RX.test(text);
}
function waveAudienceMessage(count) {
	if (count <= 0) return "Votre besoin reste visible sur la page Entraide, et les personnes qui rejoignent votre secteur le découvriront.";
	if (count === 1) return "La personne disponible la plus proche de chez vous sera prévenue.";
	if (count < 10) return `Les ${count} personnes disponibles autour de chez vous seront prévenues.`;
	return "Les 10 personnes disponibles les plus proches seront prévenues tout de suite, puis 10 autres 48 h plus tard si besoin.";
}
var COPY = {
	animals: {
		titleNeed: "Ex : Promener mon chien 3 fois cette semaine",
		titleOffer: "Ex : Je peux nourrir vos chats en semaine",
		descNeed: "Précisez l'animal (espèce, taille, âge), les dates approximatives et ce que vous attendez concrètement (promenade, gamelle, jeu). Plus c'est clair, plus vite vous aurez des propositions.",
		descOffer: "Dites avec quels animaux vous êtes à l'aise, vos disponibilités et ce que vous proposez concrètement (promenade, gamelle, visite).",
		exchangeHint: "Ce que vous pouvez offrir : quelque chose de chez vous, un moment partagé, ou un coup de main en retour. Dites-le avec vos mots."
	},
	garden: {
		titleNeed: "Ex : Arroser le potager pendant une semaine",
		titleOffer: "Ex : Je peux tondre une pelouse le samedi",
		descNeed: "Décrivez le jardin (surface, ce qui pousse), les gestes attendus (arrosage, tonte, taille) et la fréquence souhaitée.",
		descOffer: "Dites ce que vous savez faire au jardin, avec quel matériel, et sur quels créneaux vous êtes disponible.",
		exchangeHint: "Ce que vous pouvez offrir : une part de la récolte, un moment partagé, ou un coup de main en retour. Dites-le avec vos mots."
	},
	house: {
		titleNeed: "Ex : Fixer deux étagères dans le salon",
		titleOffer: "Ex : Je peux dépanner en petit bricolage",
		descNeed: "Décrivez la pièce, ce qui est à faire, le matériel déjà sur place et le temps que cela demande selon vous.",
		descOffer: "Dites quels travaux simples vous savez faire, votre outillage, et vos créneaux habituels.",
		exchangeHint: "Ce que vous pouvez offrir : un repas partagé, un savoir-faire, ou un coup de main en retour. Dites-le avec vos mots."
	},
	errand: {
		titleNeed: "Ex : Récupérer un colis en point relais jeudi",
		titleOffer: "Ex : Je fais mes courses le mardi, je peux en prendre",
		descNeed: "Précisez ce qu'il faut aller chercher, où, à quel moment, et comment vous récupérez ensuite les affaires.",
		descOffer: "Dites votre secteur, vos jours de courses, et ce que vous acceptez de transporter.",
		exchangeHint: "Ce que vous pouvez offrir : quelque chose de chez vous, un moment partagé, ou un coup de main en retour. Dites-le avec vos mots."
	},
	transport: {
		titleNeed: "Ex : M'accompagner à un rendez-vous médical mardi",
		titleOffer: "Ex : Je peux accompagner à un rendez-vous en journée",
		descNeed: "Indiquez le trajet, l'horaire, la durée d'attente prévue et si un accompagnement sur place est utile. Aucun paiement n'est demandé ni proposé.",
		descOffer: "Dites votre secteur, vos créneaux, et si vous pouvez attendre sur place. Aucun paiement n'est demandé ni proposé.",
		exchangeHint: "Ce que vous pouvez offrir : un moment partagé, quelque chose de chez vous, ou un coup de main en retour. Dites-le avec vos mots."
	},
	company: {
		titleNeed: "Ex : Un peu de compagnie pour ma mère le mercredi",
		titleOffer: "Ex : Je peux passer discuter une heure par semaine",
		descNeed: "Dites qui a besoin de présence, à quel rythme, ce qui fait plaisir (discuter, une promenade, un jeu) et ce qu'il faut savoir.",
		descOffer: "Dites ce que vous aimez partager (discussion, promenade, lecture) et vos disponibilités.",
		exchangeHint: "Ce que vous pouvez offrir : un moment partagé, quelque chose de chez vous, ou un coup de main en retour. Dites-le avec vos mots."
	},
	skills: {
		titleNeed: "Ex : Aide pour remplir un dossier en ligne",
		titleOffer: "Ex : Je peux aider sur les démarches administratives",
		descNeed: "Décrivez le savoir-faire recherché ou la démarche à faire, le niveau d'aide attendu et le temps que cela peut prendre.",
		descOffer: "Décrivez votre savoir-faire, ce que vous pouvez transmettre, et sur quels créneaux.",
		exchangeHint: "Ce que vous pouvez offrir : un savoir-faire en retour, un moment partagé, ou un coup de main quand vous voulez. Dites-le avec vos mots."
	},
	other: {
		titleNeed: "Ex : Un coup de main pour un déménagement samedi",
		titleOffer: "Ex : Je propose un coup de main ponctuel",
		descNeed: "Décrivez précisément ce dont vous avez besoin, quand, et ce que la personne devra faire concrètement.",
		descOffer: "Décrivez ce que vous proposez, quand, et pour qui cela peut être utile.",
		exchangeHint: "Ce que vous pouvez offrir : quelque chose de chez vous, un moment partagé, ou un coup de main en retour. Dites-le avec vos mots."
	}
};
var FALLBACK = COPY.other;
function categoryTitleExample(category, missionType) {
	const c = category && COPY[category] || FALLBACK;
	return missionType === "offre" ? c.titleOffer : c.titleNeed;
}
function categoryDescHelp(category, missionType) {
	const c = category && COPY[category] || FALLBACK;
	return missionType === "offre" ? c.descOffer : c.descNeed;
}
/**
* Cohérence entre la période annoncée et la durée déclarée.
*
* Mesuré : neuf publications sur vingt-six annonçaient « 1-2 heures » pour
* 41 jours ou « week-end » pour 82 jours. Les deux valeurs s'affichent côte à
* côte sur la fiche et décrédibilisent l'annonce.
*
* Le contrôle est explicite, jamais bloquant : on propose la durée cohérente.
*/
/** Nombre de jours maximum couvert par une durée déclarée, null si ouvert. */
var DURATION_MAX_DAYS = {
	"1-2h": 1,
	half_day: 1,
	full_day: 1,
	weekend: 2,
	week: 7,
	several: null
};
var DURATION_LABEL = {
	"1-2h": "1-2 heures",
	half_day: "Demi-journée",
	full_day: "Journée",
	weekend: "Week-end",
	week: "Semaine",
	several: "Plusieurs passages"
};
/** Nombre de jours couverts par la période, bornes incluses. */
function periodDays(start, end) {
	if (!start || !end) return null;
	const s = new Date(start);
	const e = new Date(end);
	if (isNaN(s.getTime()) || isNaN(e.getTime())) return null;
	const diff = Math.round((e.getTime() - s.getTime()) / 864e5);
	if (diff < 0) return null;
	return diff + 1;
}
/**
* Retourne une incohérence explicable, ou null si la durée déclarée tient.
*/
function durationMismatch(duration, start, end) {
	if (!duration) return null;
	const days = periodDays(start, end);
	if (days == null) return null;
	const max = DURATION_MAX_DAYS[duration];
	if (max == null || days <= max) return null;
	const suggested = days <= 2 ? "weekend" : "several";
	if (suggested === duration) return null;
	return {
		days,
		declared: duration,
		suggested,
		message: `Votre période couvre ${days} jours, la durée déclarée est « ${DURATION_LABEL[duration] || duration} ». La durée cohérente serait « ${DURATION_LABEL[suggested]} ».`
	};
}
var MONEY_RETENTION = automatedRetentionNotice("mission", {
	rule: "payment",
	facts: "votre texte mentionne de l'argent, alors que l'entraide s'échange service contre service"
});
var CHILD_CARE_RETENTION = `${CHILD_CARE_EXCLUDED_MESSAGE} ${automatedRetentionNotice("mission", {
	rule: "child_care",
	facts: "votre texte décrit une garde d'enfants"
})}`;
/** Longueurs minimales pour éviter les annonces vides ou illisibles. */
var MIN_TITLE_LEN = 10;
/** Lot DEP-E1 : deux lignes suffisent (60 caractères avant). */
var MIN_DESC_LEN = 30;
var MAX_TITLE_LEN = 100;
var MAX_DESCRIPTION_PREFILL = 1e3;
/**
* Lot LIS6 (14/12/2026, maquette « Coup de main · après » du canevas v5, « Oui » de Jérémie) :
* au téléphone avec l'allure, l'étape 1 tient en une question, un champ et des pastilles de sujet.
*/
var LOOK_NEED_TITLE = "De quoi avez-vous besoin\xA0?";
var LOOK_NEED_LEAD = "Une phrase suffit. Les membres près de chez vous la reçoivent.";
var LOOK_NEED_ALMA = "Alma peut l'écrire avec vous";
var LOOK_NEED_CHIPS = [
	{
		label: "Jardin",
		category: "garden"
	},
	{
		label: "Courses",
		category: "errand"
	},
	{
		label: "Trajet",
		category: "transport"
	},
	{
		label: "Animaux",
		category: "animals"
	},
	{
		label: "Bricolage",
		category: "house"
	},
	{
		label: "Jeux",
		category: "company"
	}
];
/**
* Lot DEP-E1 : au téléphone avec l'allure, l'avancement vit dans la page, sous le retour.
* La barre collante passait sous l'en-tête et cachait « Étape précédente ».
*/
var LookStepper = ({ current, total }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "flex flex-col gap-2",
	"data-testid": "need-look-stepper",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex gap-1.5",
		"aria-hidden": "true",
		children: Array.from({ length: total }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn("h-[5px] flex-1 rounded-full", i < current ? "bg-primary" : "bg-muted") }, i))
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "m-0 text-[15px] text-muted-foreground",
		children: [
			current,
			" sur ",
			total,
			" · ",
			STEP_LABELS[current - 1]
		]
	})]
});
var STEP_LABELS = NEED_STEP_LABELS;
var StepperBar = ({ current, total }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: "sticky top-12 md:top-0 z-30 bg-background/95 backdrop-blur border-b border-border px-4 py-3",
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-2xl mx-auto",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between mb-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "text-xs font-medium text-muted-foreground",
				children: [
					"Étape ",
					current,
					" / ",
					total
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-xs text-muted-foreground",
				children: STEP_LABELS[current - 1]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "h-1.5 bg-muted rounded-full overflow-hidden",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "h-full bg-primary rounded-full transition-all duration-300",
				style: { width: `${current / total * 100}%` }
			})
		})]
	})
});
var CreateSmallMission = () => {
	const { user, switchRole } = useAuth();
	const navigate = useNavigate$1();
	(0, import_react.useEffect)(() => {
		rememberPublishIntent(`${window.location.pathname}${window.location.search}`);
	}, []);
	const [searchParams] = useSearchParams();
	const { toast } = useToast();
	const queryClient = useQueryClient();
	const { t } = useTranslation();
	const tp = (k, opts) => t(`create_mission_page.${k}`, opts);
	const { profileCompletion, identityRecommended, loading: accessLoading } = useAccessLevel();
	const canPublish = canPublishSmallMission(!!user);
	const showCompletionNudge = false;
	const DURATIONS = (0, import_react.useMemo)(() => [
		{
			value: "1-2h",
			label: tp("dur_1_2h")
		},
		{
			value: "half_day",
			label: tp("dur_half_day")
		},
		{
			value: "several",
			label: tp("dur_several")
		},
		{
			value: "weekend",
			label: tp("dur_weekend")
		}
	], [t]);
	const [step, setStep] = (0, import_react.useState)(1);
	const lookPhone = useIsMobile() && isLookOn();
	useHideBottomNav(lookPhone);
	const [almaOpen, setAlmaOpen] = (0, import_react.useState)(false);
	const missionType = "besoin";
	const [photoTouched, setPhotoTouched] = (0, import_react.useState)(false);
	const [photoUploading, setPhotoUploading] = (0, import_react.useState)(false);
	const [photoFailed, setPhotoFailed] = (0, import_react.useState)(false);
	const [photoWaived, setPhotoWaived] = (0, import_react.useState)(false);
	const prefill = (0, import_react.useMemo)(() => readFormPrefill(searchParams, {
		titleMax: MAX_TITLE_LEN,
		descriptionMax: MAX_DESCRIPTION_PREFILL
	}), []);
	const publishVia = (0, import_react.useMemo)(() => readPublishVia(searchParams), []);
	const [title, setTitle] = (0, import_react.useState)(() => prefill.title);
	const [titleTouched, setTitleTouched] = (0, import_react.useState)(false);
	const [description, setDescription] = (0, import_react.useState)(() => prefill.description);
	const almaMissionDraftRef = (0, import_react.useRef)(null);
	const [pickedCategory, setPickedCategory] = (0, import_react.useState)(null);
	const category = (0, import_react.useMemo)(() => pickedCategory ?? inferMissionCategory(title, description), [
		pickedCategory,
		title,
		description
	]);
	const [descTouched, setDescTouched] = (0, import_react.useState)(false);
	const [exchangeChips, setExchangeChips] = (0, import_react.useState)([]);
	const [exchangeFree, setExchangeFree] = (0, import_react.useState)("");
	const toggleExchangeChip = (label) => setExchangeChips((prev) => prev.includes(label) ? prev.filter((c) => c !== label) : [...prev, label]);
	const exchangeOffer = (0, import_react.useMemo)(() => composeExchangeOffer(exchangeChips, exchangeFree), [exchangeChips, exchangeFree]);
	const exchangeMoney = (0, import_react.useMemo)(() => hasMoneyMention(null, null, exchangeFree), [exchangeFree]);
	const [placeTouched, setPlaceTouched] = (0, import_react.useState)(false);
	const [city, setCity] = (0, import_react.useState)("");
	const [postalCode, setPostalCode] = (0, import_react.useState)("");
	const { data: myProfile } = useMyProfile(user?.id);
	const [placeEditing, setPlaceEditing] = (0, import_react.useState)(false);
	const [placeFromProfileUsed, setPlaceFromProfileUsed] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (placeFromProfileUsed || city || postalCode) return;
		const place = placeFromProfile(myProfile);
		if (!place) return;
		setCity(place.city);
		setPostalCode(place.postalCode);
		setPlaceFromProfileUsed(true);
	}, [myProfile]);
	/** Lot E10 : centre de la commune choisie par le code postal. */
	const [placeCoords, setPlaceCoords] = (0, import_react.useState)(null);
	const [dateNeeded, setDateNeeded] = (0, import_react.useState)("");
	const [endDate, setEndDate] = (0, import_react.useState)("");
	const [calendarOpen, setCalendarOpen] = (0, import_react.useState)(false);
	const [endCalendarOpen, setEndCalendarOpen] = (0, import_react.useState)(false);
	const [duration, setDuration] = (0, import_react.useState)("");
	const [petSpecies, setPetSpecies] = (0, import_react.useState)("");
	const [petSize, setPetSize] = (0, import_react.useState)("");
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const [photos, setPhotos] = (0, import_react.useState)([]);
	const actionBarRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const el = actionBarRef.current;
		if (!el || typeof window === "undefined") return;
		const apply = () => {
			const h = Math.round(el.getBoundingClientRect().height);
			document.documentElement.style.setProperty("--mission-action-bar-h", `${h}px`);
		};
		apply();
		let ro = null;
		if (typeof ResizeObserver !== "undefined") {
			ro = new ResizeObserver(apply);
			ro.observe(el);
		}
		window.addEventListener("resize", apply);
		return () => {
			ro?.disconnect();
			window.removeEventListener("resize", apply);
			document.documentElement.style.removeProperty("--mission-action-bar-h");
		};
	}, []);
	const titleRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (typeof window === "undefined") return;
		if (window.matchMedia?.("(min-width: 768px)")?.matches) titleRef.current?.focus();
	}, []);
	const submittedRef = (0, import_react.useRef)(false);
	const stepRef = (0, import_react.useRef)(step);
	stepRef.current = step;
	const titleLenRef = (0, import_react.useRef)(title.trim().length);
	titleLenRef.current = title.trim().length;
	const descLenRef = (0, import_react.useRef)(description.trim().length);
	descLenRef.current = description.trim().length;
	(0, import_react.useEffect)(() => {
		const from = previousPath(window.location.pathname);
		try {
			trackEvent("mission_composer_opened", { metadata: {
				type: missionType,
				from,
				prefilled: !!prefill.title
			} });
		} catch {}
		return () => {
			if (!submittedRef.current) {
				const titleLen = titleLenRef.current;
				try {
					trackEvent("mission_composer_abandoned", { metadata: {
						last_step: stepRef.current,
						has_title: titleLen > 0,
						title_len: titleLen,
						from
					} });
				} catch {}
				if (titleLen === 0 && descLenRef.current === 0) dropPublishIntentFor("/petites-missions/creer");
			}
		};
	}, []);
	const handleTitleBlur = () => {
		setTitleTouched(true);
		if (title.trim().length > 0 && title.trim().length < MIN_TITLE_LEN) try {
			trackEvent("mission_composer_field_abandoned", { metadata: {
				field: "title",
				length: title.trim().length
			} });
		} catch {}
	};
	const handleDescBlur = () => {
		setDescTouched(true);
		if (description.trim().length > 0 && description.trim().length < MIN_DESC_LEN) try {
			trackEvent("mission_composer_field_abandoned", { metadata: {
				field: "description",
				length: description.trim().length
			} });
		} catch {}
	};
	/** La photo illustre le besoin, elle ne conditionne jamais sa publication. */
	const photoRequiredByRule = false;
	const photoRequired = photoRequiredByRule;
	/** Étape 1 : une seule question, le titre. */
	const titleOwnLength = ownTitleText(title).length;
	const titleHasPrefix = chipPrefixOf(title) !== null;
	const titleLength = titleHasPrefix ? titleOwnLength : title.trim().length;
	const step1Valid = titleLength >= MIN_TITLE_LEN;
	/** Étape 2 : le détail, une seule question, la description. */
	const step2Valid = description.trim().length >= MIN_DESC_LEN;
	/**
	* Champs obligatoires, avec l'étape qui les porte. Source unique du toast,
	* du défilement et du renvoi vers la bonne des trois étapes.
	*/
	const requiredFields = () => [
		{
			id: "mission-field-title",
			label: "Titre",
			step: 1,
			invalid: titleLength < MIN_TITLE_LEN
		},
		{
			id: "mission-field-description",
			label: "Description",
			step: 2,
			invalid: description.trim().length < MIN_DESC_LEN
		},
		{
			id: "mission-field-photo",
			label: "Photo",
			step: 3,
			invalid: photoRequired
		},
		{
			id: "mission-field-place",
			label: "Ville",
			step: 3,
			invalid: !city.trim()
		},
		{
			id: "mission-field-place",
			label: "Code postal",
			step: 3,
			invalid: !postalCode.trim()
		}
	];
	const touchStep = (s) => {
		if (s === 1) setTitleTouched(true);
		if (s === 2) setDescTouched(true);
		if (s === 3) {
			setPhotoTouched(true);
			setPlaceTouched(true);
		}
	};
	/**
	* Signale les champs manquants : même toast nommant les champs, même
	* défilement vers le premier champ en défaut, et renvoi vers son étape.
	*/
	const reportMissing = (missing) => {
		if (missing.length === 0) return;
		toast({
			title: missing.length > 1 ? "Champs manquants" : "Champ manquant",
			description: `À compléter : ${missing.map((f) => f.label).join(", ")}.`,
			variant: "destructive"
		});
		const first = missing[0];
		touchStep(first.step);
		setStep(first.step);
		if (typeof document !== "undefined") window.setTimeout(() => {
			document.getElementById(first.id)?.scrollIntoView({
				behavior: "smooth",
				block: "center"
			});
		}, 50);
	};
	const handleNextStep = () => {
		touchStep(step);
		if (step === 1) {
			if (step1Valid) {
				setStep(2);
				try {
					trackEvent("mission_composer_step1_completed");
				} catch {}
				return;
			}
			if (titleLength > 0 || titleHasPrefix) {
				toast({
					title: "Titre trop court",
					description: titleHasPrefix ? "Finissez la phrase : ce qu'il y a à faire, et quand." : `Votre titre fait ${title.trim().length} caractères sur les ${MIN_TITLE_LEN} attendus. Précisez l'objet ou le moment.`,
					variant: "destructive"
				});
				window.setTimeout(() => {
					document.getElementById("mission-field-title")?.scrollIntoView({
						behavior: "smooth",
						block: "center"
					});
				}, 50);
				return;
			}
			reportMissing(requiredFields().filter((f) => f.step === 1 && f.invalid));
			return;
		}
		if (photoUploading) {
			toast({ title: tp("photo_uploading") });
			return;
		}
		if (step2Valid) {
			setStep(3);
			try {
				trackEvent("mission_composer_step2_completed");
			} catch {}
			return;
		}
		reportMissing(requiredFields().filter((f) => f.step === 2 && f.invalid));
	};
	/**
	* Garde-fous éditoriaux, recalculés à chaque frappe :
	* une mission qui ressemble à une garde d'animaux est invitée vers
	* /sits/create (canal dédié), une cession ou adoption d'animaux est
	* signalée à la modération. Jamais bloquant.
	*/
	const sitLike = (0, import_react.useMemo)(() => sitLikeSignals(title, description), [title, description]);
	/** Garde de plusieurs jours : la question s'ouvre, la personne décide. */
	const multiDaySit = (0, import_react.useMemo)(() => looksLikeMultiDaySit(title, description, dateNeeded, endDate), [
		missionType,
		title,
		description,
		dateNeeded,
		endDate
	]);
	/** Lot E9 : la question s'ouvre aussi pour tout besoin qui parle d'animaux. */
	const titleCategory = (0, import_react.useMemo)(() => inferMissionCategory(title), [title]);
	const askSitMode = (0, import_react.useMemo)(() => shouldAskSitMode({
		missionType,
		multiDay: multiDaySit,
		titleCategory,
		sitLike: !!sitLike
	}), [
		missionType,
		multiDaySit,
		titleCategory,
		sitLike
	]);
	const [sitMode, setSitMode] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!askSitMode) setSitMode(null);
	}, [askSitMode]);
	const [sitHomeStayConfirmed, setSitHomeStayConfirmed] = (0, import_react.useState)(false);
	const rehoming = (0, import_react.useMemo)(() => rehomingSignals(title, description), [title, description]);
	/**
	* Lot LIS10 (14/12/2026, décision de Jérémie) : une personne qui se propose comme gardienne
	* n'a pas besoin de publier un besoin, son profil de gardien suffit. Le formulaire l'y oriente
	* et ne publie pas ; modifier le texte lève l'orientation.
	*/
	const selfOffer = (0, import_react.useMemo)(() => selfOfferSitterSignals(title, description), [
		missionType,
		title,
		description
	]);
	const goSitterProfile = () => {
		trackEvent("mission_self_offer_redirected", { metadata: { step } });
		switchRole("sitter", "autre");
		navigate("/profile");
	};
	const moneyWording = (0, import_react.useMemo)(() => moneyWordingSignals(title, description), [title, description]);
	const homeworkHelp = (0, import_react.useMemo)(() => isHomeworkHelpRequest(title, description), [title, description]);
	/**
	* Cohérence période / durée déclarée. Explicite, jamais bloquant : on
	* propose la durée cohérente, la personne décide.
	*/
	const durationIssue = (0, import_react.useMemo)(() => durationMismatch(duration, dateNeeded, endDate), [
		duration,
		dateNeeded,
		endDate
	]);
	const [audienceCount, setAudienceCount] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (step !== 3 || !city.trim()) {
			setAudienceCount(null);
			return;
		}
		let cancelled = false;
		const timer = window.setTimeout(async () => {
			try {
				const coords = await resolveMissionCoords({
					fieldCoords: placeCoords,
					postalCode,
					city
				}, (query, country) => geocodeCity(query, country), officialPostalCentre);
				if (cancelled || !coords) return;
				const { data } = await supabase.rpc("mission_wave_audience_preview", {
					p_lat: coords.lat,
					p_lng: coords.lng
				});
				if (!cancelled) setAudienceCount(typeof data === "number" ? data : null);
			} catch {
				if (!cancelled) setAudienceCount(null);
			}
		}, 600);
		return () => {
			cancelled = true;
			window.clearTimeout(timer);
		};
	}, [
		step,
		city,
		postalCode,
		placeCoords
	]);
	const handleSubmit = async (e) => {
		e.preventDefault();
		if (!user) return;
		if (selfOffer) return;
		if (hasMoneyMention(null, null, exchangeOffer)) {
			toast({
				title: "Ici, on s'échange des services",
				description: MONEY_RETENTION,
				variant: "destructive"
			});
			setStep(2);
			return;
		}
		if (submitting) return;
		if (askSitMode && !isMissionSitMode(sitMode)) {
			toast({
				title: SIT_MODE_QUESTION_TITLE,
				description: "Choisissez le déroulement qui correspond, puis publiez.",
				variant: "destructive"
			});
			if (typeof document !== "undefined") window.setTimeout(() => {
				document.getElementById("sit-mode-question")?.scrollIntoView({
					behavior: "smooth",
					block: "center"
				});
			}, 50);
			return;
		}
		const missing = requiredFields().filter((f) => f.invalid);
		if (missing.length > 0) {
			reportMissing(missing);
			return;
		}
		await performSubmit();
	};
	const performSubmit = async () => {
		if (!user) return;
		if (hasMoneyMention(title, description, exchangeOffer)) {
			toast({
				title: "Ici, on s'échange des services",
				description: MONEY_RETENTION,
				variant: "destructive"
			});
			setStep(2);
			setDescTouched(true);
			return;
		}
		if (isChildCareRequest(title, description)) {
			toast({
				title: CHILD_CARE_EXCLUDED_TITLE,
				description: CHILD_CARE_RETENTION,
				variant: "destructive"
			});
			setStep(2);
			setDescTouched(true);
			return;
		}
		const contactKinds = detectContactDetails(`${title}\n${description}`);
		if (contactKinds.length > 0) {
			toast({
				title: "Coordonnées détectées",
				description: automatedRetentionNotice("mission", {
					rule: "contact_details",
					facts: contactDetailsMessage(contactKinds)
				}),
				variant: "destructive"
			});
			try {
				await supabase.rpc("report_contact_details_attempt", {
					_context: "small_mission_create",
					_kinds: contactKinds,
					_excerpt: `${title}\n${description}`.slice(0, 500)
				});
			} catch {}
			setStep(2);
			setDescTouched(true);
			return;
		}
		setSubmitting(true);
		const coords = await resolveMissionCoords({
			fieldCoords: placeCoords,
			postalCode,
			city
		}, (query, country) => geocodeCity(query, country), officialPostalCentre);
		if (!coords) {
			setSubmitting(false);
			toast({
				title: "Commune à préciser",
				description: MISSION_PLACE_NOT_FOUND,
				variant: "destructive"
			});
			setStep(3);
			setPlaceTouched(true);
			window.setTimeout(() => {
				document.getElementById("mission-field-place")?.scrollIntoView({
					behavior: "smooth",
					block: "center"
				});
			}, 50);
			return;
		}
		const cleanTitle = stripEmojis(sanitizeUserTitle(title) || title.trim());
		const cleanDescription = stripEmojis(description);
		const cleanExchange = stripEmojis(exchangeOffer).trim();
		const { data: inserted, error } = await supabase.from("small_missions").insert({
			user_id: user.id,
			title: cleanTitle,
			description: cleanDescription,
			category,
			mission_type: missionType,
			exchange_offer: cleanExchange,
			city: city.trim(),
			postal_code: postalCode.trim(),
			date_needed: dateNeeded || null,
			end_date: endDate || null,
			duration_estimate: duration || null,
			sit_mode: askSitMode && sitMode ? sitMode : null,
			pet_species: petSpecies || null,
			pet_size: petSize || null,
			photos,
			latitude: coords?.lat ?? null,
			longitude: coords?.lng ?? null
		}).select("id, slug").maybeSingle();
		setSubmitting(false);
		if (error) {
			const hint = error?.hint || "";
			const msg = String(error.message || "");
			if (hint === "money_in_mutual_aid" || msg.includes("money_in_mutual_aid")) {
				toast({
					title: "Ici, on s'échange des services",
					description: MONEY_RETENTION,
					variant: "destructive"
				});
				setStep(2);
				return;
			}
			if (hint === "account_not_active" || msg.includes("account_not_active")) {
				toast({
					title: "Compte non actif",
					description: "Contactez le support pour rétablir l'accès à l'entraide.",
					variant: "destructive"
				});
				return;
			}
			if (hint === "child_care_in_mutual_aid" || msg.includes("child_care_in_mutual_aid")) {
				toast({
					title: CHILD_CARE_EXCLUDED_TITLE,
					description: CHILD_CARE_RETENTION,
					variant: "destructive"
				});
				setStep(2);
				return;
			}
			if (hint === "mission_place_missing" || msg.includes("mission_place_missing")) {
				toast({
					title: "Commune à préciser",
					description: MISSION_PLACE_NOT_FOUND,
					variant: "destructive"
				});
				setStep(3);
				setPlaceTouched(true);
				return;
			}
			if (hint === "duplicate_small_mission" || msg.includes("duplicate_small_mission")) {
				toast({
					title: "Ce besoin est déjà en ligne",
					description: error.message,
					variant: "destructive"
				});
				setStep(1);
				setTitleTouched(true);
				return;
			}
			toast({
				title: tp("toast_error_title"),
				description: error.message,
				variant: "destructive"
			});
			return;
		}
		try {
			await trackFirstAction("mission_created", {
				category,
				mission_type: missionType
			});
		} catch {}
		const almaMissionDraft = almaMissionDraftRef.current;
		if (almaMissionDraft) {
			trackCowrite("sent", "besoin", {
				mission_id: inserted?.id ?? null,
				edited: cowriteEdited(almaMissionDraft.title, title) || cowriteEdited(almaMissionDraft.description, description)
			});
			almaMissionDraftRef.current = null;
		}
		if (typeof profileCompletion === "number" && profileCompletion < 40) try {
			await trackEvent("mission_created_incomplete_profile", { metadata: {
				profile_completion: profileCompletion,
				mission_id: inserted?.id ?? null
			} });
		} catch {}
		if (inserted?.id) try {
			await recordMissionCreatedAttribution(inserted.id);
		} catch {}
		if (inserted?.id) try {
			await supabase.functions.invoke("notify-mission-wave", { body: { mission_id: inserted.id } });
		} catch {}
		if (inserted?.id && (sitLike || rehoming)) {
			const mid = inserted.id;
			const metaBase = {
				title: cleanTitle,
				city: city.trim()
			};
			const rpc = supabase.rpc.bind(supabase);
			if (sitLike && reportsSitLike(true, sitMode)) rpc("report_mission_content_signal", {
				_mission_id: mid,
				_signal_type: "sit_like_mission",
				_metadata: {
					...metaBase,
					reason: sitLike.matched.join(" + ")
				}
			}).then(({ error }) => {
				if (error) console.warn("signal sit_like_mission", error);
			});
			if (rehoming) {
				rpc("report_mission_content_signal", {
					_mission_id: mid,
					_signal_type: "animal_rehoming_listing",
					_metadata: {
						...metaBase,
						reason: rehoming.matched.join(" + ")
					}
				}).then(({ error }) => {
					if (error) console.warn("signal animal_rehoming_listing", error);
				});
				toast({
					title: "Besoin transmis pour relecture",
					description: "Notre équipe va relire votre besoin : la cession et l'adoption d'animaux passent par les associations."
				});
			}
		}
		await queryClient.invalidateQueries({ queryKey: ["small-missions-all"] });
		submittedRef.current = true;
		try {
			trackEvent("mission_composer_submitted", { metadata: {
				mission_id: inserted?.id,
				category,
				mission_type: missionType,
				via: publishVia
			} });
		} catch {}
		toast({
			title: tp("toast_published_title"),
			description: publishedReachLine(audienceCount),
			duration: 4e3
		});
		const insertedAny = inserted;
		clearPublishIntent();
		navigate(insertedAny?.id ? `/petites-missions/${insertedAny.slug || insertedAny.id}?published=1` : "/petites-missions", { state: { waveAudience: audienceCount } });
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
			title: tp("meta_title_need"),
			description: tp("meta_description")
		}),
		(accessLoading || canPublish) && !lookPhone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StepperBar, {
			current: step,
			total: 3
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
			id: "main-content",
			className: "max-w-2xl mx-auto px-4 py-6 space-y-5 md:pb-36",
			style: { paddingBottom: "calc(var(--mission-action-bar-h, 4.5rem) + var(--bottom-nav-h, 4rem) + 2rem)" },
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => step === 1 ? navigate("/petites-missions") : setStep(step - 1),
					className: lookPhone ? "-ml-2 flex min-h-[48px] items-center gap-1 px-2 text-[17px] font-semibold text-foreground" : "flex items-center gap-1 min-h-[44px] text-sm text-foreground/60 hover:text-foreground transition-colors -ml-1",
					"data-testid": "mission-back",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: lookPhone ? "h-6 w-6" : "h-4 w-4" }), step === 1 ? lookPhone ? "Entraide" : tp("back") : "Étape précédente"]
				}),
				lookPhone && (accessLoading || canPublish) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookStepper, {
					current: step,
					total: 3
				}),
				showCompletionNudge,
				(accessLoading || canPublish) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleSubmit,
					className: "space-y-5",
					children: [
						step === 1 && lookPhone && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col gap-4",
							"data-testid": "need-step1-look",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-col gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
										className: "m-0 font-heading text-[28px] font-semibold leading-tight text-foreground",
										children: "De quoi avez-vous besoin\xA0?"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "m-0 text-[17px] leading-relaxed text-muted-foreground",
										children: "Une phrase suffit. Les membres près de chez vous la reçoivent."
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-col gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "m-0 text-[16px] font-semibold text-foreground",
										children: "C'est plutôt…"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex flex-wrap gap-2",
										role: "group",
										"aria-label": "Sujet du coup de main",
										children: LOOK_NEED_CHIPS.map((chip) => {
											const on = pickedCategory === chip.category;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												"aria-pressed": on,
												onClick: () => {
													setPickedCategory(on ? null : chip.category);
													const next = applyChipPrefix(title, on ? null : chip.label);
													setTitle(next);
													try {
														trackEvent("need_chip_prefix", { metadata: {
															chip: chip.label,
															on: !on
														} });
													} catch {}
													window.setTimeout(() => {
														const el = titleRef.current;
														if (!el) return;
														el.focus();
														el.setSelectionRange(next.length, next.length);
													}, 0);
												},
												className: cn("inline-flex min-h-[48px] items-center rounded-full border px-4 text-[16px] font-medium", on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground"),
												children: chip.label
											}, chip.label);
										})
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									id: "mission-field-title",
									className: "flex flex-col gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											htmlFor: "mission-title-input",
											className: "text-[16px] font-semibold text-foreground",
											children: "Votre phrase"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
											id: "mission-title-input",
											ref: titleRef,
											value: title,
											onChange: (e) => setTitle(e.target.value.replace(/\n/g, " ")),
											onBlur: handleTitleBlur,
											placeholder: categoryTitleExample(category, missionType),
											maxLength: 120,
											rows: 3,
											className: "mt-1 resize-none text-[17px]"
										}),
										titleHasPrefix && titleLength < MIN_TITLE_LEN ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "m-0 text-[15px] text-primary",
											"data-testid": "need-chip-hint",
											children: "Le début est écrit, finissez la phrase à votre façon."
										}) : (titleTouched || title.trim().length > 0) && titleLength < MIN_TITLE_LEN && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "m-0 text-[16px] text-destructive",
											children: [
												"Encore quelques mots (",
												titleLength,
												"/",
												MIN_TITLE_LEN,
												" caractères)."
											]
										})
									]
								}),
								almaOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaCoWrite, {
									moment: "besoin",
									intro: "Dites-le simplement, je le mets en forme.",
									placeholder: "Ex : besoin d'aide pour tailler la haie samedi",
									onDraft: async (phrase) => {
										const res = await draftMissionFromPhrase(phrase);
										if ("message" in res) {
											toast({
												title: "Alma",
												description: res.message
											});
											return false;
										}
										setTitle(res.title.slice(0, 120));
										setDescription(res.description);
										setTitleTouched(true);
										almaMissionDraftRef.current = {
											title: res.title,
											description: res.description
										};
										if (res.warnings.length > 0) toast({
											title: "Brouillon prêt",
											description: res.warnings[0]
										});
										return true;
									}
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setAlmaOpen(true),
									className: "flex min-h-[48px] w-fit items-center text-[17px] font-semibold text-primary underline underline-offset-4",
									"data-testid": "need-alma-link",
									children: "Alma peut l'écrire avec vous"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/questions?poser=1",
									className: "flex min-h-[48px] w-fit items-center text-[16px] text-muted-foreground underline underline-offset-4",
									"data-testid": "need-form-ask-question",
									children: QUESTIONS_COPY.fromNeedForm
								})
							]
						}),
						step === 1 && !lookPhone && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl p-4 border border-primary/20 bg-primary/5 space-y-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
										className: "font-heading font-bold text-foreground text-base",
										children: tp("encouragement_title_need")
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-muted-foreground",
										children: tp("encouragement_need")
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/questions?poser=1",
										className: "inline-flex min-h-11 items-center text-sm font-medium text-primary underline underline-offset-4",
										"data-testid": "need-form-ask-question",
										children: QUESTIONS_COPY.fromNeedForm
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								id: "mission-field-title",
								className: "space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "mission-title-input",
										className: "text-base font-medium",
										children: tp("title_question_need")
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										id: "mission-title-input",
										ref: titleRef,
										value: title,
										onChange: (e) => setTitle(e.target.value),
										onBlur: handleTitleBlur,
										placeholder: categoryTitleExample(category, missionType),
										maxLength: 120,
										className: "h-12 text-base"
									}),
									(titleTouched || title.trim().length > 0) && title.trim().length < MIN_TITLE_LEN && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-destructive flex items-center gap-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "h-3 w-3 shrink-0" }),
											"Titre trop court (",
											title.trim().length,
											"/",
											MIN_TITLE_LEN,
											" caractères). Ex\xA0: « Ramasser les pommes du jardin samedi matin »."
										]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaCoWrite, {
								moment: "besoin",
								intro: "Un coup de main au potager, un trajet, une partie de jeu de société ? Dites-le simplement, je le mets en forme.",
								placeholder: "Ex : besoin d'aide pour tailler la haie samedi",
								onDraft: async (phrase) => {
									const res = await draftMissionFromPhrase(phrase);
									if ("message" in res) {
										toast({
											title: "Alma",
											description: res.message
										});
										return false;
									}
									setTitle(res.title.slice(0, 120));
									setDescription(res.description);
									setTitleTouched(true);
									almaMissionDraftRef.current = {
										title: res.title,
										description: res.description
									};
									if (res.warnings.length > 0) toast({
										title: "Brouillon prêt",
										description: res.warnings[0]
									});
									return true;
								}
							})
						] }),
						step === 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: lookPhone ? "m-0 font-heading text-[28px] font-semibold leading-tight" : "font-heading font-semibold text-lg",
									children: "Quelques mots de plus"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: lookPhone ? "m-0 text-[17px] leading-relaxed text-muted-foreground" : "m-0 text-sm text-muted-foreground",
									children: "Ce qu'il y a à faire, et à quel moment. Deux lignes suffisent."
								})]
							}),
							moneyWording && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-warning/40 bg-warning/10 p-4 space-y-1",
								role: "note",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-semibold text-foreground",
									children: "Ici, on s'échange des services"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground",
									children: "L'entraide s'échange en services et en attentions : proposez plutôt un coup de main en retour. C'est une simple relecture, vous restez libre de publier."
								})]
							}),
							homeworkHelp && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HomeworkConditionsNote, {}),
							rehoming && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-warning/40 bg-warning/10 p-4 space-y-1",
								role: "note",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-semibold text-foreground",
									children: "La cession et l'adoption d'animaux passent par les associations"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground",
									children: "Guardiens publie des coups de main et des gardes. Si vous publiez, notre équipe relira votre besoin."
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								id: "mission-field-description",
								className: "space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "mission-description-input",
										className: "text-sm font-medium",
										children: tp("desc_label_need")
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
										id: "mission-description-input",
										value: description,
										onChange: (e) => setDescription(e.target.value),
										onBlur: handleDescBlur,
										placeholder: categoryDescHelp(category, missionType),
										rows: 5,
										className: "text-base resize-none"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between text-xs",
										children: [description.trim().length >= MIN_DESC_LEN ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: cn("m-0 flex items-center gap-1 font-semibold text-primary", lookPhone ? "text-[15px]" : "text-xs"),
											"data-testid": "need-desc-ok",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
												className: "h-4 w-4 shrink-0",
												"aria-hidden": "true"
											}), "C'est assez pour publier"]
										}) : descTouched ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-destructive flex items-center gap-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "h-3 w-3 shrink-0" }), "Encore quelques mots : ce qu'il y a à faire, et quand."]
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-muted-foreground",
											children: [MIN_DESC_LEN, " caractères suffisent."]
										}), description.length > 0 && description.trim().length < MIN_DESC_LEN && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: cn("tabular-nums", descTouched && description.trim().length < MIN_DESC_LEN ? "text-destructive" : "text-muted-foreground"),
											children: [
												description.trim().length,
												"/",
												MIN_DESC_LEN
											]
										})]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
								id: "mission-field-exchange",
								className: "space-y-3",
								"data-testid": "exchange-offer-field",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("legend", {
										className: "text-sm font-medium text-foreground",
										children: ["En retour, je propose ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-normal text-muted-foreground",
											children: "(si vous voulez)"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex flex-wrap gap-2",
										children: EXCHANGE_SUGGESTIONS.map((label) => {
											const pressed = exchangeChips.includes(label);
											return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												"aria-pressed": pressed,
												onClick: () => toggleExchangeChip(label),
												className: cn("min-h-11 rounded-field border px-3 text-sm font-medium transition-colors", pressed ? "border-primary bg-primary/10 text-foreground" : "border-field bg-card text-foreground hover:border-primary/60"),
												children: label
											}, label);
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											htmlFor: "mission-exchange-free",
											className: "text-sm font-normal text-foreground",
											children: "Ou en vos mots"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											id: "mission-exchange-free",
											value: exchangeFree,
											maxLength: 200,
											onChange: (e) => setExchangeFree(e.target.value),
											placeholder: "Par exemple : une part de tarte aux pommes",
											className: "h-11 rounded-field border-field text-base"
										})]
									}),
									exchangeOffer && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-sm text-foreground",
										"data-testid": "exchange-offer-preview",
										children: [
											"Sur votre besoin : En retour, ",
											exchangeOffer.charAt(0).toLowerCase() + exchangeOffer.slice(1),
											"."
										]
									}),
									exchangeMoney && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-foreground",
										role: "note",
										children: "Ici, on s'échange des services et des attentions : proposez plutôt un coup de main, un repas ou des légumes."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-sm text-muted-foreground",
										children: [
											"L'entraide se vit en temps, en savoir-faire et en petites attentions. Ligne vide : votre besoin reprend ce que vous proposez volontiers sur votre profil, ou la phrase « ",
											"En retour : un merci, un café, ou un coup de main quand ce sera votre tour. Vous voyez ça ensemble.".replace(/^En retour : /, "").replace(/\.$/, ""),
											" »."
										]
									})
								]
							})
						] }),
						step === 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: lookPhone ? "m-0 font-heading text-[28px] font-semibold leading-tight" : "font-heading font-semibold text-lg",
								children: "Où et quand\xA0?"
							}),
							askSitMode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-primary/30 bg-primary/5 p-4 space-y-3",
								role: "group",
								"aria-labelledby": "sit-mode-question",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										id: "sit-mode-question",
										className: "text-sm font-semibold text-foreground",
										children: "Comment ça se passe ?"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "space-y-2",
										role: "radiogroup",
										"aria-label": "Comment ça se passe ?",
										children: SIT_MODE_OPTIONS.map((option) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: cn("flex items-start gap-3 rounded-lg border p-3 text-sm cursor-pointer transition-colors", sitMode === option.value ? "border-primary bg-primary/10 text-foreground" : "border-border bg-card text-foreground/80 hover:border-primary/40"),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "radio",
												name: "sit-mode",
												className: "mt-0.5 accent-[hsl(var(--primary))]",
												checked: sitMode === option.value,
												onChange: () => {
													setSitMode(option.value);
													setSitHomeStayConfirmed(false);
												}
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: option.label })]
										}, option.value))
									}),
									sitMode === "at_helper" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										children: "Un coup de main entre gens du coin, en échange d'un service ou d'une attention."
									}),
									sitMode === "at_home" && !sitHomeStayConfirmed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-lg border border-border bg-card p-3 space-y-2",
										role: "note",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm font-semibold text-foreground",
												children: "Quelqu'un s'installe chez vous : c'est une garde, publiez-la comme annonce."
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-xs text-muted-foreground",
												children: [
													"Les gardiens de votre secteur la reçoivent et vous choisissez la personne qui vous convient.",
													" ",
													sitPrefillNote(!!dateNeeded)
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-wrap items-center gap-3",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													type: "button",
													size: "sm",
													onClick: () => {
														writeSitPrefill({
															title,
															description
														});
														try {
															trackEvent("mission_multi_day_sit_redirect", { metadata: {
																city: city.trim(),
																category,
																multi_day: multiDaySit
															} });
														} catch {}
														navigate(sitCreateUrl(dateNeeded, endDate));
													},
													children: "Publier une annonce de garde"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													className: "text-xs text-muted-foreground underline",
													onClick: () => setSitHomeStayConfirmed(true),
													children: "Publier quand même un besoin"
												})]
											})
										]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								id: "mission-field-place",
								className: "space-y-2",
								children: placeFromProfileUsed && !placeEditing && city.trim() && postalCode.trim() ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									"data-testid": "need-place-summary",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: cn("m-0 font-semibold text-foreground", lookPhone ? "text-[16px]" : "text-sm"),
											children: "Le lieu"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex min-h-[56px] items-center justify-between gap-3 rounded-xl border border-border bg-card pl-4 pr-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "flex items-center gap-2 text-[17px] text-foreground",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, {
														className: "h-5 w-5 shrink-0 text-primary",
														"aria-hidden": "true"
													}),
													city,
													" · ",
													postalCode
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setPlaceEditing(true),
												className: "min-h-[44px] px-3 text-[16px] font-semibold text-primary",
												"data-testid": "need-place-edit",
												children: "Modifier"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: cn("m-0 text-muted-foreground", lookPhone ? "text-[14px]" : "text-xs"),
											children: "Repris de votre profil."
										})
									]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PostalCodeCityFields, {
									city,
									postalCode,
									onChange: (partial) => {
										if (partial.city !== void 0) setCity(partial.city);
										if (partial.postal_code !== void 0) setPostalCode(partial.postal_code);
										if (typeof partial.latitude === "number" && typeof partial.longitude === "number") setPlaceCoords({
											lat: partial.latitude,
											lng: partial.longitude
										});
										else if (partial.city !== void 0 && partial.city !== city || partial.postal_code !== void 0) setPlaceCoords(null);
									},
									showAbroadToggle: false,
									required: true,
									showRequiredMark: false,
									inputClassName: "h-12 text-base"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
									className: "text-sm font-medium",
									children: ["Le jour ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-normal text-muted-foreground",
										children: "(si vous le savez)"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Drawer$1, {
									open: calendarOpen,
									onOpenChange: setCalendarOpen,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DrawerTrigger, {
										asChild: true,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											className: cn("w-full h-12 flex items-center gap-3 px-4 rounded-xl border border-border bg-background text-left text-base transition-colors hover:border-primary/40", !dateNeeded && "text-muted-foreground"),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "h-4 w-4 shrink-0 text-muted-foreground" }), dateNeeded ? format(parseISO(dateNeeded), "EEEE d MMMM yyyy", { locale: fr }) : tp("date_placeholder")]
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DrawerContent, {
										className: "max-h-[85vh]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DrawerHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DrawerTitle, { children: tp("date_label") }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-col items-center pb-6 px-4 gap-4",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar$1, {
													mode: "single",
													locale: fr,
													selected: dateNeeded ? parseISO(dateNeeded) : void 0,
													onSelect: (d) => {
														setDateNeeded(d ? format(d, "yyyy-MM-dd") : "");
														setCalendarOpen(false);
													},
													disabled: (d) => d < startOfDay(/* @__PURE__ */ new Date()),
													initialFocus: true,
													className: "pointer-events-auto"
												}),
												dateNeeded && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													type: "button",
													variant: "ghost",
													size: "sm",
													className: "w-full",
													onClick: () => {
														setDateNeeded("");
														setCalendarOpen(false);
													},
													children: tp("date_clear")
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DrawerClose, {
													asChild: true,
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
														variant: "outline",
														className: "w-full h-12",
														children: "Fermer"
													})
												})
											]
										})]
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
									className: "text-sm font-medium",
									children: ["Jusqu'à quand ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-normal text-muted-foreground",
										children: "(si besoin)"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Drawer$1, {
									open: endCalendarOpen,
									onOpenChange: setEndCalendarOpen,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DrawerTrigger, {
										asChild: true,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											className: cn("w-full h-12 flex items-center gap-3 px-4 rounded-xl border border-border bg-background text-left text-base transition-colors hover:border-primary/40", !endDate && "text-muted-foreground"),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "h-4 w-4 shrink-0 text-muted-foreground" }), endDate ? format(parseISO(endDate), "EEEE d MMMM yyyy", { locale: fr }) : "Jusqu'à quelle date ?"]
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DrawerContent, {
										className: "max-h-[85vh]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DrawerHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DrawerTitle, { children: "Date de fin" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-col items-center pb-6 px-4 gap-4",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar$1, {
													mode: "single",
													locale: fr,
													selected: endDate ? parseISO(endDate) : void 0,
													onSelect: (d) => {
														setEndDate(d ? format(d, "yyyy-MM-dd") : "");
														setEndCalendarOpen(false);
													},
													disabled: (d) => d < startOfDay(dateNeeded ? parseISO(dateNeeded) : /* @__PURE__ */ new Date()),
													initialFocus: true,
													className: "pointer-events-auto"
												}),
												endDate && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													type: "button",
													variant: "ghost",
													size: "sm",
													className: "w-full",
													onClick: () => {
														setEndDate("");
														setEndCalendarOpen(false);
													},
													children: "Effacer"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DrawerClose, {
													asChild: true,
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
														variant: "outline",
														className: "w-full h-12",
														children: "Fermer"
													})
												})
											]
										})]
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								id: "mission-field-duration",
								className: "space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: cn("m-0 font-medium text-foreground", lookPhone ? "text-[16px] font-semibold" : "text-sm"),
										id: "mission-duration-label",
										children: ["Le temps que ça prend ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-normal text-muted-foreground",
											children: "(si vous voulez)"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex flex-wrap gap-2",
										role: "group",
										"aria-labelledby": "mission-duration-label",
										children: DURATIONS.map((d) => {
											const on = duration === d.value;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												"aria-pressed": on,
												onClick: () => setDuration(on ? "" : d.value),
												className: cn("inline-flex min-h-[44px] items-center rounded-full border px-4 font-medium", lookPhone ? "text-[16px]" : "text-sm", on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground"),
												children: d.label
											}, d.value);
										})
									}),
									durationIssue && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-warning/40 bg-warning/10 p-3 space-y-2",
										role: "note",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground",
											children: durationIssue.message
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											type: "button",
											size: "sm",
											variant: "outline",
											onClick: () => setDuration(durationIssue.suggested),
											children: [
												"Utiliser « ",
												DURATION_LABEL[durationIssue.suggested],
												" »"
											]
										})]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								id: "mission-field-photo",
								className: "space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										className: "text-sm font-medium",
										children: tp("photo_label_optional")
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										children: tp("photo_help_optional")
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MissionPhotoUpload, {
										userId: user.id,
										photos,
										onChange: setPhotos,
										onUploadingChange: setPhotoUploading,
										onUploadError: () => setPhotoFailed(true)
									}),
									photoUploading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										children: tp("photo_uploading")
									}),
									!photoUploading && photoTouched && photoRequired,
									!photoUploading && photoFailed && photoRequiredByRule
								]
							}),
							audienceCount !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								className: "rounded-2xl bg-[hsl(var(--pastel-sage))] p-5 text-[hsl(var(--pastel-sage-ink))]",
								"data-testid": "need-audience",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "m-0 font-heading text-[24px] font-bold leading-tight",
									children: needAudienceTitle(audienceCount)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "m-0 mt-1 text-[16px] leading-relaxed",
									children: waveAudienceMessage(audienceCount)
								})]
							}),
							!lookPhone && title.trim() && description.trim() && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								"data-testid": "need-preview",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "m-0 text-xs font-bold uppercase tracking-[0.1em] text-muted-foreground",
									children: "Ce que vos voisins verront"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
									className: "rounded-2xl border border-border bg-card p-4 space-y-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "m-0 font-heading text-lg font-semibold leading-snug text-foreground",
											children: title.trim()
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "m-0 text-sm leading-relaxed text-foreground/80 line-clamp-3",
											children: description.trim()
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "m-0 text-xs text-muted-foreground",
											children: [
												city.trim(),
												duration ? DURATION_LABEL[duration] : null,
												exchangeOffer ? `En retour : ${exchangeOffer.charAt(0).toLowerCase()}${exchangeOffer.slice(1)}` : null
											].filter(Boolean).join(" · ")
										})
									]
								})]
							}),
							placeTouched && (!city.trim() || !postalCode.trim()) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-destructive flex items-center gap-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "h-3 w-3 shrink-0" }),
									"À compléter : ",
									[!city.trim() ? "Ville" : null, !postalCode.trim() ? "Code postal" : null].filter(Boolean).join(", "),
									"."
								]
							})
						] })
					]
				})
			]
		}),
		(accessLoading || canPublish) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			ref: actionBarRef,
			className: "fixed bottom-[calc(var(--bottom-nav-h,0px)+var(--cookie-banner-h,0px))] inset-x-0 bg-card/95 backdrop-blur border-t border-border px-4 py-3 z-40 pb-[max(0.75rem,env(safe-area-inset-bottom))]",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "max-w-2xl mx-auto space-y-2",
				children: [
					selfOffer && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1 pb-1",
						role: "note",
						"data-testid": "need-self-offer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: lookPhone ? "m-0 text-[17px] font-semibold text-foreground" : "m-0 text-sm font-semibold text-foreground",
							children: "Vous proposez de garder des animaux ? Votre profil de gardien suffit."
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: lookPhone ? "m-0 text-[16px] text-muted-foreground" : "m-0 text-xs text-muted-foreground",
							children: "Les propriétaires près de chez vous le voient et vous écrivent. Un besoin sert à demander un coup de main pour vous."
						})]
					}),
					step === 3 && identityRecommended && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IdentityRecommendedHint, { compact: true }),
					selfOffer ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						onClick: goSitterProfile,
						className: "w-full h-12 text-base font-semibold",
						"data-testid": "need-self-offer-cta",
						...lookPhone ? pinceauProps("Compléter mon profil de gardien") : {},
						children: "Compléter mon profil de gardien"
					}) : step < 3 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						onClick: handleNextStep,
						disabled: photoUploading,
						className: "w-full h-12 text-base font-semibold",
						...lookPhone ? pinceauProps("Continuer") : {},
						children: photoUploading ? tp("photo_uploading") : "Continuer"
					}) }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						form: "",
						onClick: handleSubmit,
						disabled: submitting,
						className: "w-full h-12 text-base font-semibold",
						...lookPhone ? pinceauProps(tp("submit_need")) : {},
						children: submitting ? tp("submit_publishing") : tp("submit_need")
					})
				]
			})
		})
	] });
};
//#endregion
export { LOOK_NEED_ALMA, LOOK_NEED_CHIPS, LOOK_NEED_LEAD, LOOK_NEED_TITLE, CreateSmallMission as default };
