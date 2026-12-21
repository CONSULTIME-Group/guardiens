import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { c as useSearchParams, o as useNavigate$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as SECTION_OG_IMAGES, r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { r as isLookOn } from "./lookPreview-BVTqDLEb.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as lazyWithRetry } from "./lazyWithRetry-B5uZHtWX.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { t as PageBreadcrumb } from "./PageBreadcrumb-C5YFlIe1.mjs";
import { i as AccordionTrigger, n as AccordionContent, r as AccordionItem, t as Accordion } from "./accordion-CgKXgs2i.mjs";
import { t as useIsMobile } from "./use-mobile-BHjt32rF.mjs";
import { t as LookFold } from "./LookFold-CeoG7Uzf.mjs";
import { t as capitalizeFirstName } from "./displayName-Cn8PBXP8.mjs";
import { t as useAccessLevel } from "./useAccessLevel-Y5kMRPHt.mjs";
import { n as spot_chien_160_default } from "./spot-chien-160-CRWTvp9E.mjs";
import { n as spot_bricolage_160_default, r as spot_jardin_160_default } from "./spot-bienetre-160-Da7fTQfJ.mjs";
import { t as spot_verger_160_default } from "./spot-verger-160-Dr1y6s5a.mjs";
import { t as spot_courses_160_default } from "./spot-courses-160-BInAOgeP.mjs";
import { i as spot_trajet_160_default } from "./missionSpotImages-DHsaz7MO.mjs";
import { r as haversineDistance, t as geocodeCity } from "./geocode--nw7k58q.mjs";
import { i as AIDE_HREF } from "./depEntraide-_P37Jl5k.mjs";
import { n as useMutualAidRadiusKm } from "./MutualAidRadiusLine-BcyiN8WD.mjs";
import { t as needExcerpt } from "./needExcerpt-Dfemzo-8.mjs";
import { a as openHelperConversation, i as needMetaLine, o as sortHelpers, r as NeedRow, t as HelperCard } from "./EntraideCards-BpgWJ5e_.mjs";
import { t as HUB_ARTICLES } from "./hubArticles-BswAN4tt.mjs";
import { n as MISSIONS_CITIES, r as MISSIONS_CITY_SLUGS, t as EntraideProofs } from "./missionsCityContent-RYC0ssMF.mjs";
import { a as HubBody, c as HubSettingsLine, i as HubArticles, l as HubStat, n as HUB_SHELL, o as HubHeader, s as HubIdeas, t as EntraideSortiesTabs, u as HubWhy } from "./EntraideSortiesTabs-BPf1jKjr.mjs";
import { n as respondToMission, t as CanHelpDialog } from "./CanHelpDialog-bTLAkR0c.mjs";
import { t as useOutingsEnabled } from "./useOutingsEnabled-DEeBun9T.mjs";
import { n as visibleToPublic } from "./missionSensitivity-DFgm-foJ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/EntraideHub-B95S8zxb.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Logique pure de la page Entraide : distance depuis l'origine, tri des
* besoins et des personnes, seuil du secteur, sélection paginée.
* Aucune dépendance React, aucune requête : tout est testable directement.
*/
var distanceFrom = (origin, lat, lng) => origin && lat !== null && lng !== null ? haversineDistance(origin[0], origin[1], lat, lng) : null;
var byDistance = (items, distance) => [...items].sort((a, b) => {
	const aDistance = distance(a);
	const bDistance = distance(b);
	if (aDistance === null) return bDistance === null ? 0 : 1;
	if (bDistance === null) return -1;
	return aDistance - bDistance;
});
var sortByDistance = byDistance;
/**
* Lot E4 (11/10/2026) : idées de la page Entraide et adresses qu'elles ouvrent.
* Lot E18 (25/10/2026, décision de Jérémie) : « Un trajet » remplace
* « Nourrir le chat ». Logique pure, testable sans rendu.
*/
/** label : texte de la tuile ; title : titre écrit dans le formulaire (10 caractères au moins). */
var ENTRAIDE_IDEAS = [
	{
		key: "potager",
		label: "Arroser le potager",
		title: "Arroser le potager"
	},
	{
		key: "courses",
		label: "Faire les courses",
		title: "Faire les courses"
	},
	{
		key: "meuble",
		label: "Monter un meuble",
		title: "Monter un meuble"
	},
	{
		key: "chien",
		label: "Promener le chien",
		title: "Promener le chien"
	},
	{
		key: "trajet",
		label: "Un trajet",
		title: "Un trajet en voiture"
	},
	{
		key: "fruits",
		label: "Ramasser les fruits",
		title: "Ramasser les fruits du jardin"
	}
];
/** Formulaire de besoin, titre prérempli ; un visiteur passe par l'inscription. */
function needFormPath(isAuthenticated, title) {
	const form = title ? `/petites-missions/creer?titre=${encodeURIComponent(title)}` : "/petites-missions/creer";
	return isAuthenticated ? form : `/inscription?redirect=${encodeURIComponent(form)}`;
}
/** Lot ES1 : libellé du chiffre de l'en-tête, le lieu se lit dans la ligne de réglage. */
function activeHelpersLabel(count) {
	return count === 1 ? "personne active ce mois-ci" : "personnes actives ce mois-ci";
}
/** Titre de la section des personnes. */
function helpersSectionTitle(count, city) {
	if (!city) return "Prêts à aider sur Guardiens";
	if (count <= 0) return `Prêts à aider autour de ${city}`;
	const place = city === "vous" ? "chez vous" : city;
	return count === 1 ? `1 personne prête à aider à moins de 30 km de ${place}` : `${count} personnes prêtes à aider à moins de 30 km de ${place}`;
}
/** Les besoins plus loin s'affichent-ils d'emblée ? */
function farNeedsOpenByDefault(hasPlace, nearCount) {
	return hasPlace && nearCount < 3;
}
/** Titre de la section quand les besoins plus loin sont affichés d'emblée. */
function farNeedsHeading(count) {
	return count === 1 ? "Ailleurs en France, 1 besoin ouvert" : `Ailleurs en France, ${count} besoins ouverts`;
}
/** Libellé du bouton qui déplie les besoins lointains (ou les autres besoins, sans lieu). */
function farNeedsLabel(count, hasPlace) {
	if (hasPlace) return `Plus loin : ${count === 1 ? "1 besoin ouvert" : `${count} besoins ouverts`} ailleurs en France`;
	return count === 1 ? "Voir 1 autre besoin ouvert en France" : `Voir les ${count} autres besoins ouverts en France`;
}
function helpersMore(shown, nearCount, allCount, pageSize) {
	if (shown >= allCount) return null;
	if (shown === 4 && nearCount > shown && nearCount <= 100) return {
		label: `Voir les ${nearCount} personnes`,
		next: nearCount
	};
	return {
		label: `Voir ${Math.min(pageSize, allCount - shown)} de plus`,
		next: shown + pageSize
	};
}
/**
* Lot E4 (11/10/2026) : « Une idée pour commencer ».
* Six tuiles illustrées (gouaches de la banque missions) qui ouvrent le
* formulaire de besoin avec le titre déjà écrit (?titre=). Chaque clic est
* mesuré (entraide_idea_tile_clicked).
*/
var IMAGES = {
	potager: spot_jardin_160_default,
	courses: spot_courses_160_default,
	meuble: spot_bricolage_160_default,
	chien: spot_chien_160_default,
	trajet: spot_trajet_160_default,
	fruits: spot_verger_160_default
};
var EntraideIdeas = ({ onPick }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubIdeas, {
	id: "entraide-ideas-title",
	ideas: ENTRAIDE_IDEAS.map((idea) => ({
		key: idea.key,
		label: idea.label,
		image: IMAGES[idea.key]
	})),
	onPick: (picked) => {
		const idea = ENTRAIDE_IDEAS.find((row) => row.key === picked.key);
		if (idea) onPick(idea.key, idea.title);
	}
});
var EntraideMap = lazyWithRetry(() => import("./EntraideMap-TFsOkCeE.mjs"), "EntraideMap");
/** Lot LIS9 : au téléphone, besoins proches cinq par cinq. */
var LOOK_NEEDS_PAGE = 5;
var FAQ = [
	{
		question: "Comment trouver un coup de main près de chez vous ?",
		answer: "Indiquez votre ville : les besoins et les personnes disponibles sont classés par proximité."
	},
	{
		question: "Que faire quand le fil est calme ?",
		answer: "Décrivez votre besoin. Il part vers les membres disponibles les plus proches et reste visible dans le fil."
	},
	{
		question: "Faut-il payer pour utiliser l'Entraide ?",
		answer: "Guardiens est gratuit. Entre membres, l'échange se fait en services ou en attentions, convenus ensemble."
	},
	{
		question: "Quelle différence avec une garde de maison ?",
		answer: "L'Entraide répond à un besoin court et ponctuel. Une garde de maison couvre un séjour de plusieurs jours sur place."
	},
	{
		question: "Quels coups de main peut-on demander ?",
		answer: "Le potager à arroser, les courses, un trajet, un meuble à monter, des fruits à ramasser, un chien à promener. La garde d'enfants reste en dehors de l'entraide."
	},
	{
		question: "Faut-il se rencontrer ?",
		answer: "La rencontre se décide entre vous, après un échange par la messagerie de Guardiens. Un coup de main peut aussi se résumer à un panier déposé ou à un trajet partagé."
	},
	{
		question: "Comment savoir à qui l'on s'adresse ?",
		answer: "Chaque membre a un profil avec sa présentation et les avis reçus après un échange. Vous lisez le profil, vous échangez par message, puis vous choisissez avec qui avancer."
	},
	{
		question: "Où proposer une belote ou une balade ?",
		answer: "Dans l'onglet Sorties : vous choisissez l'activité, le jour, le lieu et le nombre de places, et les membres proches s'inscrivent."
	}
];
var faqSchema = {
	"@context": "https://schema.org",
	"@type": "FAQPage",
	mainEntity: FAQ.map((item) => ({
		"@type": "Question",
		name: item.question,
		acceptedAnswer: {
			"@type": "Answer",
			text: item.answer
		}
	}))
};
var HOW_STEPS = [
	"Vous décrivez le coup de main et le moment qui vous convient.",
	"Votre demande part vers les personnes disponibles les plus proches, dix à la fois.",
	"Quelqu'un répond « Je peux », vous convenez ensemble du moment et d'un service ou d'une attention en retour."
];
/**
* Lot E4 : en-tête unique, visiteur et membre. Un seul bouton plein
* (« Demander un coup de main ») ; « Proposer mon aide » en second plan.
* Lot SORT11 : même squelette que les onglets Sorties et Chantiers
* (HubHeader), le chiffre en une ligne courte sous le bouton.
*/
var EntraideHubIntro = ({ activeCount, showHelp, onNeed, onHelp, children, statHref = "#entraide-helpers-title" }) => {
	const helpLink = showHelp ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		onClick: onHelp,
		className: "inline-flex min-h-11 shrink-0 items-center text-sm font-semibold text-primary underline-offset-4 hover:underline md:text-base",
		"data-testid": "entraide-help-link",
		children: "Proposer mon aide"
	}) : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubHeader, {
		title: "Entraide près de chez vous",
		phrase: "Des coups de main entre gens du coin, gratuits entre membres : un potager, des courses, un trajet. Vous dites ce qu'il vous faut, les personnes proches répondent.",
		phraseShort: "Un potager, des courses, un trajet : dites ce qu'il vous faut.",
		actions: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			size: "lg",
			className: "h-[52px] rounded-2xl text-base sm:h-12",
			onClick: onNeed,
			children: "Demander un coup de main"
		}),
		stat: activeCount !== null && activeCount > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubStat, {
			value: activeCount,
			label: activeHelpersLabel(activeCount),
			href: statHref || void 0,
			aside: helpLink
		}) : helpLink ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex justify-end md:justify-start",
			children: helpLink
		}) : null,
		children
	});
};
var EntraideHowItWorks = () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
	className: "rounded-2xl border border-border bg-card p-4 sm:p-5",
	"aria-labelledby": "entraide-how-title",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
		id: "entraide-how-title",
		className: "font-heading text-xl font-semibold text-foreground lg:text-lg",
		children: "Comment ça se passe"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
		className: "mt-4 grid gap-3 sm:grid-cols-3 lg:grid-cols-1",
		children: HOW_STEPS.map((step, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
			className: "flex gap-3 text-sm leading-relaxed text-muted-foreground",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				"aria-hidden": "true",
				className: "flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-secondary font-heading text-sm font-semibold text-secondary-foreground",
				children: index + 1
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: step })]
		}, step))
	})]
});
var EntraideFaq = () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
	className: "mt-12 border-t border-border pt-8",
	"aria-labelledby": "entraide-faq-title",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
		id: "entraide-faq-title",
		className: "font-heading text-2xl font-semibold text-foreground",
		children: "Questions fréquentes"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Accordion, {
		type: "single",
		collapsible: true,
		className: "mt-5 space-y-2",
		children: FAQ.map((item, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AccordionItem, {
			value: `faq-${index}`,
			className: "rounded-lg border border-border bg-card px-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordionTrigger, {
				className: "text-left font-semibold",
				children: item.question
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordionContent, {
				className: "leading-relaxed text-muted-foreground",
				children: item.answer
			})]
		}, item.question))
	})]
});
var EMPTY_NEEDS = [];
var EMPTY_HELPERS = [];
var EntraideHub = () => {
	const { isAuthenticated, user } = useAuth();
	const { enabled: outingsOn } = useOutingsEnabled();
	const { canApplyMissions } = useAccessLevel();
	const navigate = useNavigate$1();
	const [city, setCity] = (0, import_react.useState)("");
	const [searchedOrigin, setSearchedOrigin] = (0, import_react.useState)(null);
	const [searchedCity, setSearchedCity] = (0, import_react.useState)(null);
	const [locating, setLocating] = (0, import_react.useState)(false);
	const [mapOpen, setMapOpen] = (0, import_react.useState)(false);
	const [profile, setProfile] = (0, import_react.useState)(null);
	const [profileLoaded, setProfileLoaded] = (0, import_react.useState)(false);
	const [myResponses, setMyResponses] = (0, import_react.useState)(/* @__PURE__ */ new Set());
	const [responding, setResponding] = (0, import_react.useState)(null);
	const [confirmNeed, setConfirmNeed] = (0, import_react.useState)(null);
	const [confirmFirstName, setConfirmFirstName] = (0, import_react.useState)(null);
	const [helpersShown, setHelpersShown] = (0, import_react.useState)(4);
	const [farOpen, setFarOpen] = (0, import_react.useState)(null);
	const lookPhone = useIsMobile() && isLookOn();
	const [lookNearShown, setLookNearShown] = (0, import_react.useState)(LOOK_NEEDS_PAGE);
	const [searchParams, setSearchParams] = useSearchParams();
	const [placeOpen, setPlaceOpen] = (0, import_react.useState)(false);
	const radiusKm = useMutualAidRadiusKm(!isAuthenticated ? false : profileLoaded ? profile?.available_for_help === true : null);
	const { data: hubData, isPending: loading } = useQuery({
		queryKey: ["entraide-hub"],
		queryFn: async () => {
			const [needsResult, helpersResult, countsResult] = await Promise.all([
				supabase.from("public_small_missions").select("id, user_id, slug, title, description, city, category, date_needed, end_date, latitude, longitude, photos, sit_mode").eq("status", "open").eq("mission_type", "besoin").order("created_at", { ascending: false }),
				supabase.from("public_helpers").select("id, first_name, avatar_url, city, latitude_approx, longitude_approx, helps_with, competences, last_active_on"),
				supabase.from("public_mission_response_counts").select("mission_id, response_count")
			]);
			const responseCounts = new Map((countsResult.data || []).map((row) => [row.mission_id, row.response_count || 0]));
			const today = /* @__PURE__ */ new Date();
			today.setHours(0, 0, 0, 0);
			const openNeeds = (needsResult.data || []).filter((row) => {
				if (row.category === "projet") return false;
				const date = row.end_date || row.date_needed;
				return !date || new Date(date) >= today;
			});
			const authorIds = [...new Set(openNeeds.filter((row) => !row.photos?.[0] && row.user_id).map((row) => row.user_id))];
			const authors = /* @__PURE__ */ new Map();
			if (authorIds.length > 0) {
				const { data: authorRows } = await supabase.from("public_profiles").select("id, first_name, avatar_url").in("id", authorIds);
				for (const row of authorRows || []) if (row.id) authors.set(row.id, {
					avatar_url: row.avatar_url,
					first_name: row.first_name
				});
			}
			return {
				needs: openNeeds.map((row) => {
					const author = row.user_id ? authors.get(row.user_id) : void 0;
					return {
						...row,
						response_count: responseCounts.get(row.id) || 0,
						author_avatar_url: author?.avatar_url ?? null,
						author_first_name: author?.first_name ?? null
					};
				}),
				helpers: (helpersResult.data || []).flatMap((row) => row.id && row.first_name ? [{
					...row,
					id: row.id,
					first_name: row.first_name
				}] : [])
			};
		}
	});
	const needs = hubData?.needs ?? EMPTY_NEEDS;
	const helpers = hubData?.helpers ?? EMPTY_HELPERS;
	(0, import_react.useEffect)(() => {
		if (!user?.id) return;
		let cancelled = false;
		const load = async () => {
			const [profileResult, responsesResult] = await Promise.all([supabase.from("profiles").select("city, latitude, longitude, available_for_help").eq("id", user.id).maybeSingle(), supabase.from("small_mission_responses").select("mission_id").eq("responder_id", user.id).in("status", ["pending", "accepted"])]);
			if (cancelled) return;
			if (profileResult.data) setProfile(profileResult.data);
			setProfileLoaded(true);
			setMyResponses(new Set((responsesResult.data || []).map((row) => row.mission_id)));
		};
		load();
		return () => {
			cancelled = true;
		};
	}, [user?.id]);
	const origin = (0, import_react.useMemo)(() => {
		if (searchedOrigin) return searchedOrigin;
		if (profile?.latitude !== null && profile?.latitude !== void 0 && profile?.longitude !== null && profile?.longitude !== void 0) return [profile.latitude, profile.longitude];
		return null;
	}, [
		searchedOrigin,
		profile?.latitude,
		profile?.longitude
	]);
	const originCity = capitalizeFirstName(searchedCity || profile?.city) || null;
	const needDistance = (0, import_react.useCallback)((need) => distanceFrom(origin, need.latitude, need.longitude), [origin]);
	const helperDistance = (0, import_react.useCallback)((helper) => distanceFrom(origin, helper.latitude_approx, helper.longitude_approx), [origin]);
	const sortedNeeds = (0, import_react.useMemo)(() => {
		const shown = needs.filter((need) => visibleToPublic(need, isAuthenticated));
		return origin ? sortByDistance(shown, needDistance) : shown;
	}, [
		needs,
		origin,
		needDistance,
		isAuthenticated
	]);
	const sortedHelpers = (0, import_react.useMemo)(() => {
		const otherHelpers = user?.id ? helpers.filter((helper) => helper.id !== user.id) : helpers;
		return sortHelpers(otherHelpers, origin ? helperDistance : null);
	}, [
		helpers,
		origin,
		helperDistance,
		user?.id
	]);
	const visibleHelpers = (0, import_react.useMemo)(() => sortedHelpers.slice(0, helpersShown), [sortedHelpers, helpersShown]);
	const visibleHelperIds = (0, import_react.useMemo)(() => visibleHelpers.map((helper) => helper.id).join(","), [visibleHelpers]);
	const { data: helperExtras } = useQuery({
		queryKey: ["entraide-hub-helper-extras", visibleHelperIds],
		enabled: visibleHelperIds.length > 0,
		queryFn: async () => {
			const ids = visibleHelperIds.split(",");
			const [countsResult, badgesResult] = await Promise.all([supabase.from("public_help_counts").select("user_id, given_count, received_count").in("user_id", ids), supabase.from("profile_mission_badges").select("user_id, badge_key, earned_count, last_earned_at").in("user_id", ids)]);
			return {
				counts: (countsResult.data || []).map((row) => ({
					user_id: row.user_id,
					given_count: row.given_count,
					received_count: row.received_count
				})),
				badges: badgesResult.data || []
			};
		}
	});
	const counts = (0, import_react.useMemo)(() => new Map((helperExtras?.counts ?? []).map((row) => [row.user_id, {
		given_count: row.given_count,
		received_count: row.received_count
	}])), [helperExtras]);
	const badges = (0, import_react.useMemo)(() => {
		const grouped = /* @__PURE__ */ new Map();
		for (const row of helperExtras?.badges ?? []) grouped.set(row.user_id, [...grouped.get(row.user_id) || [], row]);
		return grouped;
	}, [helperExtras]);
	const nearNeeds = (0, import_react.useMemo)(() => origin ? sortedNeeds.filter((need) => {
		const d = needDistance(need);
		return d !== null && d <= 30;
	}) : sortedNeeds.slice(0, 3), [
		sortedNeeds,
		origin,
		needDistance
	]);
	const farNeeds = (0, import_react.useMemo)(() => sortedNeeds.filter((need) => !nearNeeds.includes(need)), [sortedNeeds, nearNeeds]);
	const farDefaultOpen = farNeedsOpenByDefault(origin !== null, nearNeeds.length);
	const farShown = farDefaultOpen || farOpen === true;
	const originPending = isAuthenticated && !profileLoaded;
	const pageLoading = loading || originPending;
	const sectorQuiet = origin !== null && !pageLoading && nearNeeds.length === 0;
	const nearHelpersCount = (0, import_react.useMemo)(() => origin ? sortedHelpers.filter((helper) => {
		const d = helperDistance(helper);
		return d !== null && d <= 30;
	}).length : sortedHelpers.length, [
		sortedHelpers,
		origin,
		helperDistance
	]);
	const activeHelpersCount = (0, import_react.useMemo)(() => {
		const since = Date.now() - 2592e6;
		return (origin ? sortedHelpers.filter((helper) => {
			const d = helperDistance(helper);
			return d !== null && d <= 30;
		}) : sortedHelpers).filter((helper) => helper.last_active_on && Date.parse(`${helper.last_active_on.slice(0, 10)}T00:00:00Z`) >= since).length;
	}, [
		sortedHelpers,
		origin,
		helperDistance
	]);
	const placeCity = origin ? originCity || "vous" : null;
	const helpersMoreAction = helpersMore(helpersShown, nearHelpersCount, sortedHelpers.length, 12);
	(0, import_react.useEffect)(() => {
		const contactId = searchParams.get("contact");
		if (!contactId || !isAuthenticated || loading) return;
		const next = new URLSearchParams(searchParams);
		next.delete("contact");
		setSearchParams(next, { replace: true });
		const helper = helpers.find((row) => row.id === contactId);
		if (helper && helper.id !== user?.id) openHelperConversation(helper, navigate);
	}, [
		searchParams,
		isAuthenticated,
		loading,
		helpers
	]);
	const locate = async () => {
		if (city.trim().length < 2 || locating) return;
		setLocating(true);
		const result = await geocodeCity(city, "FR");
		setLocating(false);
		if (result) {
			setSearchedOrigin([result.lat, result.lng]);
			setSearchedCity(city.trim());
			setHelpersShown(4);
			setFarOpen(null);
		}
	};
	const goNeed = () => navigate(needFormPath(isAuthenticated));
	const pickIdea = (key, label) => {
		trackEvent("entraide_idea_tile_clicked", { metadata: {
			tile_id: key,
			source: typeof window !== "undefined" ? window.location.pathname : null,
			idea: key,
			authenticated: isAuthenticated
		} });
		navigate(needFormPath(isAuthenticated, label));
	};
	const goHelp = () => {
		trackEvent("mission_can_help", { metadata: {
			source: "hub",
			action: "helper_card_opened"
		} });
		if (!isAuthenticated || !user?.id) {
			navigate(`/inscription?redirect=${encodeURIComponent(AIDE_HREF)}`);
			return;
		}
		navigate(AIDE_HREF);
	};
	const needState = (need) => {
		if (user?.id && need.user_id === user.id) return "own";
		if (myResponses.has(need.id)) return "responded";
		return "default";
	};
	const detailPath = (need) => `/petites-missions/${need.slug || need.id}`;
	const canHelp = async (need) => {
		if (!isAuthenticated || !user?.id) {
			navigate(`/inscription?redirect=${encodeURIComponent(detailPath(need))}`);
			return;
		}
		if (!canApplyMissions) {
			navigate(detailPath(need));
			return;
		}
		setConfirmFirstName(null);
		setConfirmNeed(need);
		if (need.user_id) {
			const { data } = await supabase.from("public_profiles").select("first_name").eq("id", need.user_id).maybeSingle();
			setConfirmFirstName(capitalizeFirstName(data?.first_name) || null);
		}
	};
	const sendCanHelp = async (need, message, exchangeDate = null) => {
		if (!user?.id || responding) return;
		setResponding(need.id);
		trackEvent("mission_can_help", { metadata: {
			mission_id: need.id,
			source: "hub_list"
		} });
		const outcome = await respondToMission({
			missionId: need.id,
			userId: user.id,
			message,
			exchangeDate
		});
		setResponding(null);
		setConfirmNeed(null);
		switch (outcome.kind) {
			case "sent":
				setMyResponses((prev) => new Set(prev).add(need.id));
				toast.success("Réponse envoyée. La personne qui demande va être prévenue.");
				break;
			case "duplicate":
				setMyResponses((prev) => new Set(prev).add(need.id));
				toast.info("Vous avez déjà proposé votre aide pour ce besoin.");
				break;
			case "closed":
				toast.error("Ce besoin est clôturé. Il accepte de nouvelles réponses plus tard.");
				break;
			case "own_mission":
				toast.info("Ce besoin est le vôtre.");
				break;
			case "account_not_active":
				toast.error("Contactez le support pour rétablir l'accès à l'entraide.");
				break;
			case "cap_reached":
				toast.info("5 personnes ont déjà proposé leur aide. Une place se libérera si l'auteur en décline une.");
				break;
			case "missing":
				toast.error("Ce besoin est introuvable.");
				break;
			default: toast.error("Réessayez dans un instant.");
		}
	};
	const locationField = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex max-w-md gap-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
			value: city,
			onChange: (event) => setCity(event.target.value),
			onKeyDown: (event) => {
				if (event.key === "Enter") locate();
			},
			placeholder: "Votre ville",
			"aria-label": "Votre ville",
			className: "min-w-0"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			type: "button",
			variant: "outline",
			onClick: locate,
			disabled: locating,
			children: locating ? "Recherche..." : "Afficher"
		})]
	});
	const lookRow = (need) => isAuthenticated && canApplyMissions && needState(need) === "default" ? "help" : "detail";
	const renderNeed = (need) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NeedRow, {
		need,
		distance: needDistance(need),
		state: needState(need),
		pending: responding === need.id,
		onCanHelp: () => void canHelp(need),
		look: lookPhone ? lookRow(need) : null
	}, need.id);
	const lookNear = lookPhone ? nearNeeds.slice(0, lookNearShown) : nearNeeds;
	const lookNearRest = lookPhone ? nearNeeds.length - lookNear.length : 0;
	const viewToggle = lookPhone ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		onClick: () => setMapOpen(!mapOpen),
		className: "inline-flex min-h-11 shrink-0 items-center text-[17px] font-semibold text-primary",
		"data-testid": "entraide-look-map",
		children: mapOpen ? "Voir la liste" : "Voir la carte"
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex justify-end",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "inline-grid grid-cols-2 rounded-lg border border-border bg-muted p-1",
			role: "group",
			"aria-label": "Affichage des résultats",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "button",
				variant: !mapOpen ? "default" : "ghost",
				size: "sm",
				onClick: () => setMapOpen(false),
				children: "Liste"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "button",
				variant: mapOpen ? "default" : "ghost",
				size: "sm",
				onClick: () => setMapOpen(true),
				children: "Carte"
			})]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
		title: "Entraide et sorties près de chez vous | Guardiens",
		description: "Coups de main entre gens du coin (potager, courses, trajets) et sorties à plusieurs (belote, balade, randonnée) près de chez vous. Guardiens est gratuit.",
		path: "/petites-missions",
		ready: !pageLoading,
		jsonLd: [faqSchema],
		image: SECTION_OG_IMAGES.entraide.url,
		imageAlt: SECTION_OG_IMAGES.entraide.alt
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-w-0 bg-background pb-24",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: HUB_SHELL,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "hidden md:block",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageBreadcrumb, { items: [{ label: "Entraide & sorties" }] })
				}),
				outingsOn && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3 w-full max-w-lg",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EntraideSortiesTabs, { active: "entraide" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EntraideHubIntro, {
					activeCount: pageLoading ? null : activeHelpersCount,
					showHelp: !isAuthenticated || profileLoaded && profile?.available_for_help !== true,
					onNeed: goNeed,
					onHelp: goHelp,
					statHref: lookPhone ? "" : void 0,
					children: originPending ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubSettingsLine, {
							summary: origin ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								"Autour de ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
									className: "font-semibold",
									children: originCity || "votre position"
								}),
								radiusKm !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [", ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", {
									className: "font-semibold",
									children: [radiusKm, " km"]
								})] })
							] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: ["Autour de ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
								className: "font-semibold",
								children: "votre ville"
							})] }),
							action: placeOpen ? "Fermer" : origin ? "Changer" : "Choisir",
							onClick: () => setPlaceOpen((open) => !open),
							expanded: placeOpen
						}),
						placeOpen && locationField,
						placeOpen && origin && radiusKm !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/settings?section=alerts",
							className: "inline-flex min-h-11 items-center text-sm font-semibold text-primary underline-offset-4 hover:underline",
							children: [
								"Changer le rayon des besoins reçus (",
								radiusKm,
								" km)"
							]
						})
					] })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubBody, {
					before: !isAuthenticated && !lookPhone ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EntraideHowItWorks, {}) : void 0,
					after: lookPhone ? void 0 : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EntraideIdeas, { onPick: pickIdea }),
					list: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						"aria-labelledby": "entraide-needs-title",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-3 sm:items-end",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										id: "entraide-needs-title",
										className: "font-heading text-xl font-semibold text-foreground sm:text-2xl",
										children: "Besoins ouverts"
									}), placeCity && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "hidden text-sm text-muted-foreground sm:block",
										children: ["Autour de ", placeCity]
									})]
								}), viewToggle]
							}),
							mapOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
									fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-[360px] animate-pulse rounded-lg bg-muted" }),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EntraideMap, {
										needs: sortedNeeds,
										helpers: sortedHelpers,
										focus: origin
									})
								})
							}),
							pageLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-5 space-y-3",
								"aria-busy": "true",
								children: [
									0,
									1,
									2,
									3
								].map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-[96px] animate-pulse rounded-lg bg-muted" }, item))
							}) : mapOpen ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [sectorQuiet ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-5 rounded-lg border border-border bg-card p-5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-heading text-lg font-semibold text-foreground",
										children: placeCity ? `Le fil est calme autour de ${placeCity} aujourd'hui` : "Le fil est calme dans votre secteur aujourd'hui"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-sm text-muted-foreground",
										children: "Votre demande sera la première du secteur. Elle part vers les personnes disponibles les plus proches, dix à la fois."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "outline",
										className: "mt-3",
										onClick: goNeed,
										children: "Écrire ma demande"
									})
								]
							}) : nearNeeds.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: lookPhone ? "mt-1" : "mt-5 space-y-3",
								children: lookNear.map(renderNeed)
							}), lookNearRest > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setLookNearShown((n) => n + LOOK_NEEDS_PAGE),
								className: "flex min-h-[54px] w-full items-center border-b border-border text-left text-[17px] font-semibold text-primary",
								"data-testid": "entraide-look-more",
								children: lookNearRest === 1 ? "Voir le besoin suivant" : `Voir les ${Math.min(lookNearRest, LOOK_NEEDS_PAGE)} suivants`
							})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-5 rounded-lg border border-border p-5 text-sm text-muted-foreground",
								children: "Le prochain besoin apparaîtra ici. Les personnes disponibles restent visibles plus bas."
							}), farNeeds.length > 0 && lookPhone && !(nearNeeds.length === 0 && origin !== null) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookFold, {
								id: "ailleurs",
								title: origin ? "Ailleurs en France" : "Les autres besoins",
								sub: origin ? `${farNeeds.length === 1 ? "1 besoin" : `${farNeeds.length} besoins`}, pour qui passe par là` : farNeeds.length === 1 ? "1 besoin ouvert en France" : `${farNeeds.length} besoins ouverts en France`,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: farNeeds.map(renderNeed) })
							}) : farNeeds.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-8",
								children: [farDefaultOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-heading text-lg font-semibold text-foreground",
									children: farNeedsHeading(farNeeds.length)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground",
									children: "Pour celles et ceux qui passent par là."
								})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "button",
									variant: "outline",
									"aria-expanded": farShown,
									"aria-controls": "entraide-far-needs",
									onClick: () => setFarOpen(!farShown),
									className: "h-auto whitespace-normal py-2 text-left",
									children: farNeedsLabel(farNeeds.length, origin !== null)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									id: "entraide-far-needs",
									hidden: !farShown,
									className: lookPhone ? "mt-1" : "mt-3 space-y-3",
									children: farNeeds.map(renderNeed)
								})]
							})] })
						]
					})
				}),
				lookPhone ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-2",
					"data-testid": "entraide-look-folds",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookFold, {
							id: "personnes",
							title: nearHelpersCount === 1 ? "1 personne prête à aider" : `${nearHelpersCount} personnes prêtes à aider`,
							sub: placeCity && placeCity !== "vous" ? `À moins de 30 km de ${placeCity}` : "Ce qu'elles savent faire",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								"aria-labelledby": "entraide-helpers-title",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-semibold uppercase tracking-wide text-primary",
										children: "Le pouls de la communauté"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										id: "entraide-helpers-title",
										className: "mt-1 font-heading text-2xl font-semibold text-foreground",
										children: helpersSectionTitle(nearHelpersCount, placeCity)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-2 text-sm text-muted-foreground",
										children: ["Aider, c'est aussi se faire du bien.", profile?.available_for_help === true && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
											" ",
											"Vous en faites partie :",
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
												to: "/profile?section=savoir-faire",
												className: "font-semibold text-primary underline underline-offset-4",
												children: "mettre à jour mes savoir-faire"
											}),
											"."
										] })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-5 grid gap-4 md:grid-cols-2",
										children: visibleHelpers.map((helper) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HelperCard, {
											helper,
											distance: helperDistance(helper),
											showDistance: origin !== null,
											counts: counts.get(helper.id) ?? null,
											badgeRows: badges.get(helper.id) ?? []
										}, helper.id))
									}),
									helpersMoreAction && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "outline",
										className: "mt-5",
										onClick: () => setHelpersShown(helpersMoreAction.next),
										children: helpersMoreAction.label
									})
								]
							})
						}),
						!isAuthenticated && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookFold, {
							id: "comment",
							title: "Comment ça se passe",
							sub: "Vous demandez, quelqu'un répond",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EntraideHowItWorks, {})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookFold, {
							id: "idees",
							title: "Une idée pour commencer",
							sub: "Arroser le potager, faire les courses, un trajet",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EntraideIdeas, { onPick: pickIdea })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EntraideProofs, {
							origin,
							look: true
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(LookFold, {
							id: "loin",
							title: "Pour aller plus loin",
							sub: `${HUB_ARTICLES.entraide.length} articles`,
							last: isAuthenticated,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubWhy, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubArticles, { articles: HUB_ARTICLES.entraide })]
						}),
						!isAuthenticated && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookFold, {
							id: "villes",
							title: "Dans votre ville",
							sub: `${MISSIONS_CITY_SLUGS.slice(0, 3).map((slug) => MISSIONS_CITIES[slug].cityName).join(", ")} et ${MISSIONS_CITY_SLUGS.length - 3} autres villes`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
								"aria-label": "Entraide dans votre ville",
								className: "text-[17px] leading-relaxed",
								children: MISSIONS_CITY_SLUGS.map((slug, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [index > 0 && ", ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: `/petites-missions/${slug}`,
									className: "font-semibold text-primary underline-offset-4 hover:underline",
									children: MISSIONS_CITIES[slug].cityName
								})] }, slug))
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookFold, {
							id: "faq",
							title: "Questions fréquentes",
							sub: `${FAQ.length} questions`,
							last: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EntraideFaq, {})
						})] })
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "mt-14",
						"aria-labelledby": "entraide-helpers-title",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold uppercase tracking-wide text-primary",
								children: "Le pouls de la communauté"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								id: "entraide-helpers-title",
								className: "mt-1 font-heading text-2xl font-semibold text-foreground",
								children: helpersSectionTitle(nearHelpersCount, placeCity)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-2 text-sm text-muted-foreground",
								children: ["Aider, c'est aussi se faire du bien.", profile?.available_for_help === true && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
									" ",
									"Vous en faites partie :",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/profile?section=savoir-faire",
										className: "font-semibold text-primary underline underline-offset-4",
										children: "mettre à jour mes savoir-faire"
									}),
									"."
								] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-5 grid gap-4 md:grid-cols-2",
								children: visibleHelpers.map((helper) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HelperCard, {
									helper,
									distance: helperDistance(helper),
									showDistance: origin !== null,
									counts: counts.get(helper.id) ?? null,
									badgeRows: badges.get(helper.id) ?? []
								}, helper.id))
							}),
							helpersMoreAction && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "outline",
								className: "mt-5",
								onClick: () => setHelpersShown(helpersMoreAction.next),
								children: helpersMoreAction.label
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EntraideProofs, { origin }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubWhy, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubArticles, { articles: HUB_ARTICLES.entraide }),
					!isAuthenticated && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
						className: "mt-10 border-y border-border py-4 text-sm text-muted-foreground",
						"aria-label": "Entraide dans votre ville",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Dans votre ville : " }), MISSIONS_CITY_SLUGS.map((slug, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [index > 0 && ", ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: `/petites-missions/${slug}`,
							className: "font-semibold text-primary underline-offset-4 hover:underline",
							children: MISSIONS_CITIES[slug].cityName
						})] }, slug))]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EntraideFaq, {})] })
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CanHelpDialog, {
					open: confirmNeed !== null,
					firstName: confirmFirstName,
					needTitle: confirmNeed?.title || "",
					needMeta: confirmNeed ? needMetaLine(confirmNeed, needDistance(confirmNeed)) : null,
					needDescription: confirmNeed ? needExcerpt(confirmNeed.description, confirmNeed.title) : null,
					detailPath: confirmNeed ? detailPath(confirmNeed) : null,
					sending: responding !== null,
					onCancel: () => setConfirmNeed(null),
					needDateNeeded: confirmNeed?.date_needed ?? null,
					needEndDate: confirmNeed?.end_date ?? null,
					onSend: (message, exchangeDate) => {
						if (confirmNeed) sendCanHelp(confirmNeed, message, exchangeDate);
					}
				})
			]
		})
	})] });
};
//#endregion
export { EntraideFaq, EntraideHowItWorks, EntraideHubIntro, EntraideHub as default };
