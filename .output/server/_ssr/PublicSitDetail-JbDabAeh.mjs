import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { a as useLocation$1, o as useNavigate$1, s as useParams$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { o as pinceauProps, r as isLookOn } from "./lookPreview-BVTqDLEb.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { i as i18n, o as useTranslation } from "./react-DN1aXhBb.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as lazyWithRetry } from "./lazyWithRetry-B5uZHtWX.mjs";
import { t as ArrowLeft } from "../_libs/lucide-react5.mjs";
import { t as CircleCheck } from "../_libs/lucide-react38.mjs";
import { t as ExternalLink } from "../_libs/lucide-react61.mjs";
import { t as Share2 } from "../_libs/lucide-react137.mjs";
import { t as Star } from "../_libs/lucide-react146.mjs";
import { r as PublicHeader } from "./PublicHeader-LdIbaFps.mjs";
import { t as PublicFooter } from "./PublicFooter-D6iW-Xt0.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
import { t as PageBreadcrumb } from "./PageBreadcrumb-C5YFlIe1.mjs";
import { a as DialogHeader, n as DialogContent, o as DialogTitle, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { t as DEPT_NAMES } from "./departments-DVbRxmXx.mjs";
import { c as petWalkLabel, i as petAloneLabel, n as petActivityLabel, o as petSpeciesLabel, s as petSpeciesLabelLower } from "./petLabels-DCdS3d38.mjs";
import { r as storageImageUrl, t as avatarImageUrl } from "./storageImage-nyidlxFN.mjs";
import { i as daysFromToday, o as isPastDay, r as daysBetween, t as calendarDate } from "./calendarDate-DnA-j8WG.mjs";
import { t as useIsMobile } from "./use-mobile-BHjt32rF.mjs";
import { n as logger } from "./logger-Yp1Jdho3.mjs";
import { a as homeListingArea } from "./homeListingPlace-Bnl3GsTD.mjs";
import { n as markMilestone } from "./perfMarks-BphGZgYC.mjs";
import { t as LookFold } from "./LookFold-CeoG7Uzf.mjs";
import { t as useSubscriptionAccess } from "./useSubscriptionAccess-D-ZuhXI-.mjs";
import { n as publicFirstName } from "./displayName-Cn8PBXP8.mjs";
import { t as VerifiedBadge } from "./VerifiedBadge-BqKK3-W1.mjs";
import { i as sortReviewsNewestFirst } from "./reviewDates-PbEaHzIk.mjs";
import { t as useAccessLevel } from "./useAccessLevel-Y5kMRPHt.mjs";
import { r as queElide, t as captureDigestAttribution } from "./elision-przZUBRj.mjs";
import { a as hasFiche1KeepParam, c as sitAsks, i as fiche1UsesPublicSheet, n as clipOwnerTexts, o as petsShown, r as fiche1Active } from "./fiche1-CUnFDSUc.mjs";
import { n as applicationAvailability } from "./applicationCap-CWJHsmab.mjs";
import { t as sanitizeUserTitle } from "./sanitizeTitle-CiYUc7Aw.mjs";
import { t as LegacyProjetRedirect } from "./LegacyProjetRedirect-C9dC0kyx.mjs";
import { a as buildSitTitle } from "./seoTitle-BrQnaD8L.mjs";
import { i as getRegionCode, r as getDeptsInRegion } from "./regions-BuYAf9np.mjs";
import { n as envLabel } from "./environments-DF4QaIEu.mjs";
import "../_i18n-ns_application_cap-ToPiA1Of.mjs";
import { t as deptCodeFromPostal } from "./sitLocation-BDwEzkWq.mjs";
import { n as sitLocationLabelLocal, t as loadSitLocationLabel } from "./sitLocationLoad-GpSKYINk.mjs";
import { t as BreedEditorialLink } from "./BreedEditorialLink-PRcaQTDI.mjs";
import { t as useViewerSitterForAffinity } from "./useViewerSitterForAffinity-Bd7T3a9K.mjs";
import { a as publicPeriodLabel, i as applyOpenPublicSitFilter, n as PUBLIC_OPEN_SITS } from "./publicOpenSits-BpSNlKH4.mjs";
import { c as isFranceSit } from "./sitSearchRules-BzOMCrBJ.mjs";
import { n as isStartedOpenSit } from "./sitStarted-RXJsl3HM.mjs";
import { t as ReviewDatesText } from "./ReviewDatesText-VOp72J4E.mjs";
import { n as sanitizeBioForPublic } from "./bio-text-DRVmcJDu.mjs";
import { i as TYPE_LABELS, n as ENV_LABELS, r as SitHero, t as DogWalkBlock } from "./DogWalkBlock-DAWWFpy5.mjs";
import { t as PushMomentOffer } from "./PushMomentOffer-BMZpaptY.mjs";
import { t as LazyApproximateLocationMap } from "./LazyApproximateLocationMap-DnLLpXmA.mjs";
import { n as isSitRichEnough, r as parisTodayForIndex, t as isSitEndDatePast } from "./sitIndexability-Xu2k9yXl.mjs";
import { r as fetchMySitInvitation } from "./sitInvitation-CoUGxNYP.mjs";
import { t as viewFromState } from "./sitViewSource-C_DVP_Lh.mjs";
import { t as AffinitySection } from "./AffinitySection-DqvXm-gC.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/PublicSitDetail-JbDabAeh.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
i18n.addResourceBundle("fr", "common", JSON.parse("{\"sit_detail\":{\"loading\":\"Chargement de l'annonce…\",\"not_found_title\":\"Annonce introuvable\",\"not_found_body\":\"Cette annonce a peut-être été retirée par son auteur, ou le lien est incorrect.\",\"back_home\":\"Retour à l'accueil\",\"error_title\":\"Une erreur est survenue\",\"error_body\":\"Impossible de charger cette annonce pour le moment. Veuillez réessayer dans un instant.\",\"reload\":\"Recharger la page\",\"unavailable\":\"Cette annonce n'est plus disponible.\",\"closed_past_prefix\":\"Cette garde est terminée, vous pouvez la consulter librement et \",\"closed_open_prefix\":\"Cette annonce n'est plus ouverte aux candidatures, vous pouvez la consulter librement et \",\"discover_open\":\"découvrir les annonces ouvertes\",\"owner_preview\":\"Aperçu public\",\"owner_preview_desc\":\"ce que voient les visiteurs partageant le lien.\",\"dashboard\":\"Tableau de bord\",\"manage_listing\":\"Gérer mon annonce\",\"viewing_as_owner_prefix\":\"Vous consultez cette annonce \",\"viewing_as_owner_strong\":\"comme propriétaire\",\"view_as_sitter\":\"Voir comme gardien\",\"copied\":\"Lien copié dans le presse-papiers\",\"copied_short\":\"Lien copié\",\"copy_failed\":\"Impossible de copier le lien\",\"breadcrumb_listings\":\"Annonces\",\"badge_stay\":\"Garde · Hébergement inclus\",\"share\":\"Partager\",\"share_aria\":\"Partager cette annonce\",\"fallback_title\":\"Une mission de garde à {{city}}\",\"host\":\"Hôte\",\"a_member\":\"un membre\",\"proposed_by\":\"Proposé par {{name}}\",\"sits_done_one\":\"{{count}} garde accomplie\",\"sits_done_other\":\"{{count}} gardes accomplies\",\"reviews_count_one\":\"{{count}} avis\",\"reviews_count_other\":\"{{count}} avis\",\"word_from\":\"Un mot de {{name}}\",\"word_from_host\":\"Un mot de l'hôte\",\"housing_h2\":\"Le logement\",\"rooms_one\":\"{{count}} pièce\",\"rooms_other\":\"{{count}} pièces\",\"bedrooms_one\":\"{{count}} chambre\",\"bedrooms_other\":\"{{count}} chambres\",\"environment\":\"Environnement\",\"equipments\":\"Équipements et accessibilité\",\"accessible\":\"Accès PMR\",\"car_required\":\"Voiture recommandée\",\"pets_h2_one\":\"L'animal à garder\",\"pets_h2_other\":\"Les animaux à garder\",\"view\":\"Voir\",\"pet_sheet_aria\":\"Voir la fiche de {{name}}\",\"years_one\":\"{{count}} an\",\"years_other\":\"{{count}} ans\",\"pet_character\":\"Caractère\",\"pet_activity\":\"Niveau d'activité\",\"pet_walks\":\"Promenades\",\"pet_alone\":\"Tolérance à la solitude\",\"pet_food\":\"Alimentation\",\"pet_medication\":\"Traitements et soins\",\"pet_special_needs\":\"Besoins particuliers\",\"pet_owner_note\":\"Note du propriétaire\",\"routine_h2\":\"La routine quotidienne\",\"ideal_sitter\":\"Le gardien idéal\",\"reviews_h2\":\"Ce que disent les gardiens précédents\",\"status\":\"Statut\",\"status_finished\":\"Garde terminée\",\"status_closed\":\"Annonce close\",\"status_open\":\"Annonce ouverte\",\"dates\":\"Dates\",\"flexible_dates\":\"Dates flexibles\",\"accommodation\":\"Hébergement\",\"accommodation_value\":\"Logement inclus\",\"applications_closed\":\"Candidatures fermées\",\"apply\":\"Postuler à cette garde\",\"signup_2min\":\"Inscription avec un email et un mot de passe.\",\"already_member\":\"Déjà membre ?\",\"login\":\"Se connecter\",\"applied\":\"Candidature envoyée\",\"subscribe_to_apply\":\"Activer mon espace gardien\",\"this_listing\":\"cette annonce\",\"location_title\":\"Localisation approximative\",\"location_body\":\"L'adresse exacte est partagée uniquement après mise en relation, par respect de la vie privée.\",\"house_guide\":\"Guide de la maison\",\"house_guide_body\":\"Préparé par {{name}} : wifi, contacts, vétérinaire, consignes. Partagé en intégralité après acceptation.\",\"why_guardiens\":\"Pourquoi Guardiens\",\"why_1\":\"Écusson « Identité vérifiée »\",\"why_2\":\"Avis croisés\",\"why_3\":\"Gardien d'urgence en relais (à venir)\",\"cta_title\":\"Partir l'esprit léger, c'est confier à quelqu'un de confiance.\",\"cta_body\":\"Rejoignez la communauté Guardiens : des gardiens à proximité, un cadre clair, et la liberté de partir sans inquiétude.\",\"cta_see_open\":\"Voir les annonces ouvertes\",\"cta_signup\":\"S'inscrire et postuler\",\"no_card\":\"Inscription par email\",\"no_commitment\":\"Guardiens est gratuit\",\"two_minutes\":\"Entre gens du coin\",\"cadre_title\":\"Le cadre proposé par {{name}}\",\"cadre_presence\":\"Présence prévue\",\"cadre_handover\":\"Accueil et passation\",\"cadre_welcome\":\"Mot d'accueil\",\"cadre_meeting\":\"Rencontre préalable\",\"cadre_visits\":\"Visites pendant la garde\",\"cadre_overnight\":\"Invités à dormir\",\"cadre_smoker\":\"Tabac\",\"cadre_rules\":\"Règles de la maison\",\"cadre_space\":\"Espaces accessibles\",\"cadre_expectations\":\"Attentes spécifiques\",\"cadre_news_freq\":\"Fréquence des nouvelles\",\"cadre_news_format\":\"Format des nouvelles\",\"cadre_comm\":\"Précisions de communication\"}}"), true, true);
/**
* Lot HOME7 (13 novembre 2026). Une adresse d'annonce se termine par un
* identifiant court de six caractères (« …-saint-vulbas-f5e13d »). Quand un
* membre colle son lien dans un message sans espace après lui, le premier mot
* de la phrase suivante entre dans l'adresse (« …-f5e13dPartagez ») et la
* page répond « annonce introuvable ». Une adresse d'annonce est toujours en
* minuscules : tout ce qui suit l'identifiant à partir d'une majuscule est
* du texte collé.
*/
var GLUED = /^(.*-[0-9a-f]{6})[A-ZÀ-Ý].*$/;
function stripGluedText(param) {
	const m = GLUED.exec(param);
	return m ? m[1] : param;
}
var TIER_ORDER = [
	"city",
	"dept",
	"region",
	"france"
];
var NEARBY_TITLES = {
	city: "Des annonces à proximité",
	dept: "Des annonces à proximité",
	region: "Des annonces dans la région",
	france: "D'autres annonces ouvertes en France"
};
var WANTED = 3;
/**
* Retient au plus trois annonces, palier par palier, sans doublon ni l'annonce
* courante. Le palier rendu est le plus large dont une annonce a été retenue.
*/
function pickNearby(groups, excludeId) {
	const seen = /* @__PURE__ */ new Set();
	const sits = [];
	let tier = null;
	for (const t of TIER_ORDER) {
		for (const s of groups[t] || []) {
			if (sits.length >= WANTED) break;
			if (s.id === excludeId || seen.has(s.id)) continue;
			seen.add(s.id);
			sits.push(s);
			tier = t;
		}
		if (sits.length >= WANTED) break;
	}
	return {
		sits,
		tier
	};
}
var NearbySitsModule = ({ city, departementCode, excludeId }) => {
	const [sits, setSits] = (0, import_react.useState)([]);
	const [tier, setTier] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		const load = async () => {
			try {
				const base = () => applyOpenPublicSitFilter(supabase.from(PUBLIC_OPEN_SITS).select("id, slug, title, city, country, cover_photo_url, departement_code, user_id")).order("created_at", { ascending: false }).limit(6);
				const dept = (departementCode || "").trim() || null;
				const regionCode = getRegionCode(dept);
				const groups = {};
				const enough = () => pickNearby(groups, excludeId).sits.length >= WANTED;
				if (city) {
					const q = base().eq("city", city);
					const { data } = dept ? await q.eq("departement_code", dept) : await q;
					groups.city = data || [];
				}
				if (!enough() && dept) {
					const { data } = await base().eq("departement_code", dept);
					groups.dept = data || [];
				}
				if (!enough() && regionCode) {
					const { data } = await base().in("departement_code", getDeptsInRegion(regionCode));
					groups.region = data || [];
				}
				if (!enough()) {
					const { data } = await base().limit(12);
					groups.france = (data || []).filter((s) => isFranceSit(s));
				}
				const picked = pickNearby(groups, excludeId);
				const top = picked.sits;
				const ownerIds = Array.from(new Set(top.filter((s) => !(s.city || "").trim() && s.user_id).map((s) => s.user_id)));
				const owners = /* @__PURE__ */ new Map();
				if (ownerIds.length > 0) {
					const { data } = await supabase.from("public_profiles").select("id, city, postal_code").in("id", ownerIds);
					for (const o of data || []) owners.set(o.id, o);
				}
				const labelled = top.map((s) => ({
					...s,
					location_label: sitLocationLabelLocal(s, s.user_id ? owners.get(s.user_id) : null)
				}));
				if (!cancelled) {
					setSits(labelled);
					setTier(picked.tier);
				}
			} catch (e) {
				logger.warn("[NearbySitsModule] load failed", { error: e?.message });
			}
		};
		load();
		return () => {
			cancelled = true;
		};
	}, [
		city,
		departementCode,
		excludeId
	]);
	if (sits.length === 0 || !tier) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "max-w-6xl mx-auto px-4 md:px-6 py-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-heading text-lg md:text-xl font-semibold mb-4",
				children: NEARBY_TITLES[tier]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-1 sm:grid-cols-3 gap-4",
				children: sits.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: `/annonces/${s.slug || s.id}`,
					className: "group rounded-2xl border border-border overflow-hidden bg-card hover:border-primary/40 transition-colors",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "aspect-[4/3] bg-muted overflow-hidden",
						children: s.cover_photo_url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: s.cover_photo_url,
							alt: s.title || "Annonce de garde",
							loading: "lazy",
							className: "w-full h-full object-cover group-hover:scale-[1.02] transition-transform"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium line-clamp-2",
							children: s.title || "Annonce de garde"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground mt-1",
							children: s.location_label
						})]
					})]
				}, s.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/recherche",
				className: "inline-flex mt-4 text-sm font-medium text-primary hover:underline",
				children: "Voir toutes les annonces"
			})
		]
	});
};
/**
* Image OG par défaut utilisée sur toutes les pages sans image dédiée.
* Référence unique : doit rester synchronisée avec index.html et PageMeta.tsx.
* Copie légère dans siteConstants.ts (parité testée, lot P2).
*/
var DEFAULT_OG_IMAGE = `https://guardiens.fr/og-default.jpg`;
/**
* Lot SLUG1 (20/12/2026) : une annonce dont le titre change reçoit une nouvelle adresse,
* mais ses 6 derniers signes restent ceux du début de son identifiant (159 annonces sur 159
* au 20/12/2026). Une ancienne adresse connue de Google retrouve ainsi l'annonce et
* redirige en 301 vers l'adresse actuelle, au lieu d'une page introuvable.
*/
var SUFFIX_RE = /-([0-9a-f]{6})$/i;
/** Les 6 signes de fin d'une adresse d'annonce, en minuscules, ou null. */
function sitSlugSuffix(param) {
	const m = SUFFIX_RE.exec(param.trim());
	return m ? m[1].toLowerCase() : null;
}
/** Bornes d'identifiant pour un début de 6 signes (premier groupe de 8 de l'UUID). */
function sitIdRange(prefix) {
	return [`${prefix}00-0000-0000-0000-000000000000`, `${prefix}ff-ffff-ffff-ffff-ffffffffffff`];
}
/** Nouvelle adresse quand une seule annonce porte ce début d'identifiant et que son adresse a changé. */
function movedSlug(param, rows) {
	if (!rows || rows.length !== 1) return null;
	const slug = rows[0].slug?.trim();
	if (!slug || slug === param) return null;
	return sitSlugSuffix(slug) === sitSlugSuffix(param) ? slug : null;
}
/**
* Teaser d'affinité pour les visiteurs NON connectés.
*
* N'affiche AUCUN score. C'est une accroche de valeur qui incite à
* l'inscription pour découvrir son affinité réelle avec la personne ou
* l'annonce consultée.
*
* Aucun emoji, aucune icône Lucide décorative, aucun tiret cadratin,
* tokens de couleur uniquement.
*/
var AffinityTeaser = ({ role, targetLabel, redirectTo, className }) => {
	const redirect = redirectTo ?? (typeof window !== "undefined" ? window.location.pathname + window.location.search : "/");
	const href = `/inscription?role=${role}&redirect=${encodeURIComponent(redirect)}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "w-full min-w-0 rounded-2xl border border-border bg-muted/40 p-4 " + (className ?? ""),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-start gap-3 min-w-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				"aria-hidden": true,
				className: "shrink-0 h-10 w-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-semibold text-sm",
				children: "✦"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm font-semibold text-foreground leading-snug break-words",
					children: ["Découvrez votre affinité avec ", targetLabel]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground mt-0.5 leading-snug break-words",
					children: "Créez votre compte pour voir votre score de compatibilité."
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: href,
			className: "mt-3 w-full inline-flex items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-semibold px-3 py-2 hover:opacity-90 transition-opacity",
			children: "Créer un compte"
		})]
	});
};
var PublicSitView = ({ sit, owner, property, pets, ownerProfile, hasHouseGuide, avgRating, reviewCount, latestReviews, naturalDateLabel, urgencyLabel, typeLabel, envLabel: envLabel$1, onShare, isAuthenticated = false, hasAccess = false, hasApplied = false, onApply, isClosed = false, isPast = false, applicationsFull = false }) => {
	const [openPet, setOpenPet] = (0, import_react.useState)(null);
	const [expectationsOpen, setExpectationsOpen] = (0, import_react.useState)(false);
	const [allPetsOpen, setAllPetsOpen] = (0, import_react.useState)(false);
	const { t } = useTranslation();
	const { sitter: viewerSitter } = useViewerSitterForAffinity();
	const allPhotos = (property?.photos || []).filter(Boolean);
	const photos = !isAuthenticated && !!sit.dates_members_only ? allPhotos.slice(0, 1) : allPhotos;
	const hiddenPhotosCount = allPhotos.length - photos.length;
	const petPhotos = pets.filter((p) => !!p.photo_url).map((p) => ({
		url: p.photo_url,
		name: p.name,
		species: petSpeciesLabel(p.species) ?? "Animal"
	}));
	const cityLabel = sit.city || owner?.city || owner?.location_label || "France";
	const placeCity = (sit.city || owner?.city || "").trim();
	const placeArea = placeCity ? homeListingArea({
		departementCode: sit.departement_code ?? owner?.departement_code ?? null,
		postalCode: owner?.postal_code ?? null,
		country: sit.country || owner?.country || null
	}) : null;
	const placeAreaShown = placeArea && !placeCity.toLocaleLowerCase("fr").includes(placeArea.toLocaleLowerCase("fr")) ? placeArea : null;
	const redirect = `/annonces/${sit.slug || sit.id}`;
	const title = sit.title ? sanitizeUserTitle(sit.title) : t("sit_detail.fallback_title", { city: cityLabel });
	const description = property?.description || "";
	const accepting = sit.accepting_applications !== false;
	const capReached = accepting && applicationsFull && !hasApplied && !!sit.max_applications;
	const lookPhone = useIsMobile() && isLookOn();
	const lookStickyCta = lookPhone && accepting && !isClosed && !capReached && (!isAuthenticated || !hasApplied && hasAccess && !!onApply);
	const ownerName = publicFirstName(owner?.first_name) || t("sit_detail.host");
	const firstLine = (x) => (x ?? "").trim().split(/\n+/)[0] ?? "";
	const lookQuote = firstLine(sit.owner_message) || firstLine(sit.specific_expectations);
	const lookExpectationsFold = !!sit.specific_expectations && (sit.specific_expectations.trim() !== firstLine(sit.specific_expectations) || !!firstLine(sit.owner_message));
	const lookIdeal = (sit.open_to ?? []).filter((x) => ![
		"any",
		"no_preference",
		"Sans préférence"
	].includes(x)).map((x) => x.toLocaleLowerCase("fr")).join(", ");
	const memberFull = isAuthenticated;
	const ownerText = (sit.owner_message ?? "").trim();
	const expectationsText = (sit.specific_expectations ?? "").trim();
	const asks = isAuthenticated && accepting && !isClosed && !capReached && !hasApplied && hasAccess && !!onApply ? sitAsks({
		petSpecies: pets.map((p) => p.species),
		hasRoutine: !!(sit.daily_routine ?? "").trim(),
		hasHouseDescription: !!description.trim(),
		houseWord: typeLabel
	}) : [];
	const fold = (id, title, sub, node) => lookPhone ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookFold, {
		id,
		title,
		sub,
		children: node
	}) : node;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "min-h-screen bg-background text-foreground",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 md:py-12",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: lookPhone ? "hidden" : "mb-4 md:mb-8",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageBreadcrumb, { items: [{
							label: t("sit_detail.breadcrumb_listings"),
							href: "/annonces"
						}, { label: title }] })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: lookPhone ? "grid grid-cols-1 gap-0 pb-6" : "grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
							className: "lg:col-span-8 min-w-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
									className: "mb-6 md:mb-10",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-start gap-3 mb-6 flex-nowrap",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-wrap items-center gap-2 min-w-0",
												children: [!lookPhone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "inline-block px-4 py-1.5 bg-primary/10 text-primary rounded-full text-[10px] font-bold tracking-widest uppercase",
													children: t("sit_detail.badge_stay")
												}), urgencyLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "inline-block px-4 py-1.5 bg-secondary/20 text-secondary-foreground border border-secondary/30 rounded-full text-[10px] font-bold tracking-widest uppercase",
													children: urgencyLabel
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												variant: "outline",
												size: "sm",
												onClick: onShare,
												className: "gap-1.5 rounded-full ml-auto shrink-0",
												"aria-label": t("sit_detail.share_aria"),
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "h-3.5 w-3.5" }),
													" ",
													t("sit_detail.share")
												]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
											className: lookPhone ? "font-heading text-[28px] font-semibold leading-tight mb-2 text-foreground" : "font-heading text-3xl md:text-5xl lg:text-6xl font-bold leading-[1.1] mb-5 md:mb-6 text-foreground",
											children: title
										}),
										lookPhone ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-col gap-1",
											"data-testid": "sit-look-facts",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-[18px] text-foreground",
													children: [cityLabel, placeAreaShown ? `, ${placeAreaShown}` : ""]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[18px] font-semibold text-primary",
													children: naturalDateLabel
												}),
												!isAuthenticated && sit.dates_members_only && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[16px] text-muted-foreground",
													children: "Dates exactes une fois connecté."
												})
											]
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap items-center gap-x-5 gap-y-2 text-base text-muted-foreground",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-1.5 h-1.5 rounded-full bg-foreground/30" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [cityLabel, placeAreaShown ? ` · ${placeAreaShown}` : ""] })]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-1.5 h-1.5 rounded-full bg-foreground/30" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: naturalDateLabel })]
												}),
												typeLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-1.5 h-1.5 rounded-full bg-foreground/30" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: typeLabel })]
												})
											]
										})
									]
								}),
								(photos.length > 0 || petPhotos.length > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mb-7 md:mb-12",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitHero, {
										photos,
										petPhotos,
										cityName: owner?.city || void 0,
										department: owner?.city ? placeAreaShown ?? void 0 : void 0
									}), hiddenPhotosCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-2 text-sm text-muted-foreground",
										children: [
											hiddenPhotosCount === 1 ? "1 autre photo du logement" : `${hiddenPhotosCount} autres photos du logement`,
											" ",
											"visible",
											hiddenPhotosCount > 1 ? "s" : "",
											" par les membres connectés.",
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
												to: `/login?redirect=${encodeURIComponent(redirect)}`,
												className: "text-primary hover:underline",
												children: "Se connecter"
											})
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: lookPhone ? "flex max-w-2xl flex-col gap-6 [&>[data-testid^=look-fold-]+[data-testid^=look-fold-]]:-mt-6" : "max-w-2xl space-y-8 md:space-y-12",
									children: [
										lookPhone && owner && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card p-4",
											"data-testid": "sit-look-owner",
											children: [
												owner.avatar_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
													src: avatarImageUrl(owner.avatar_url, 96),
													alt: "",
													className: "h-12 w-12 shrink-0 rounded-full object-cover"
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													"aria-hidden": "true",
													className: "flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-muted font-heading text-lg font-semibold text-foreground",
													children: ownerName.charAt(0)
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex min-w-0 flex-col gap-0.5",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "m-0 flex items-center gap-2 text-[17px] font-semibold text-foreground",
														children: [ownerName, owner.identity_verified && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerifiedBadge, {})]
													}), memberFull && (ownerText || expectationsText) ? null : lookQuote ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "m-0 font-heading text-[18px] italic leading-snug text-foreground",
														children: [
															"«",
															"\xA0",
															lookQuote,
															"\xA0",
															"»"
														]
													}) : owner.bio ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "m-0 line-clamp-2 text-[16px] text-foreground/85",
														children: sanitizeBioForPublic(owner.bio)
													}) : null]
												}),
												memberFull && (ownerText || expectationsText) && (() => {
													const clip = clipOwnerTexts(ownerText ?? "", expectationsText ?? "");
													const open = expectationsOpen || !clip.hasMore;
													const dots = (t) => /[.!?…]\s*$/.test(t) ? t : `${t.replace(/[,;]\s*$/, "")}\u00a0…`;
													const ownerShown = open ? ownerText : clip.ownerCut ? dots(clip.owner) : clip.owner;
													const expShown = open ? expectationsText : clip.expectationsCut && clip.expectations ? dots(clip.expectations) : clip.expectations;
													return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex basis-full flex-col gap-2",
														"data-testid": "fiche1-owner-text",
														children: [
															ownerShown && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
																className: "m-0 whitespace-pre-line text-[17px] leading-relaxed text-foreground",
																children: [
																	"«",
																	"\xA0",
																	ownerShown,
																	"\xA0",
																	"»"
																]
															}),
															expShown && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																className: "m-0 mt-1 text-[13px] font-bold uppercase tracking-[0.12em] text-[#8A5D3B]",
																children: `Ce ${queElide(ownerName)} attend`
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																className: "m-0 whitespace-pre-line text-[17px] leading-relaxed text-foreground",
																"data-testid": "fiche1d-expectations",
																children: expShown
															})] }),
															clip.hasMore && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																type: "button",
																onClick: () => setExpectationsOpen((o) => !o),
																"aria-expanded": expectationsOpen,
																className: "inline-flex min-h-[44px] items-center self-start text-[17px] font-semibold text-primary underline-offset-4 hover:underline",
																"data-testid": "fiche1d-read-more",
																children: expectationsOpen ? "Réduire" : "Lire la suite"
															})
														]
													});
												})()
											]
										}),
										!lookPhone && (owner || sit.specific_expectations || sit.owner_message) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
											className: "pb-10 border-b border-border",
											children: [owner && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "md:grid md:grid-cols-[auto,1fr] md:gap-6 flex flex-col gap-5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "shrink-0",
													children: owner.avatar_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
														src: avatarImageUrl(owner.avatar_url, 128),
														alt: publicFirstName(owner.first_name) || t("sit_detail.host"),
														className: "w-16 h-16 rounded-full object-cover border-2 border-background shadow-sm"
													}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "w-16 h-16 rounded-full bg-muted flex items-center justify-center font-heading text-xl font-bold text-foreground",
														children: publicFirstName(owner.first_name).charAt(0) || "?"
													})
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "min-w-0",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
															className: "text-lg font-semibold text-foreground flex items-center gap-2 flex-wrap",
															children: [t("sit_detail.proposed_by", { name: publicFirstName(owner.first_name) || t("sit_detail.a_member") }), owner.identity_verified && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerifiedBadge, {})]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "text-sm text-muted-foreground",
															children: [
																owner.city,
																typeof owner.completed_sits_count === "number" && owner.completed_sits_count > 0 ? t("sit_detail.sits_done", { count: owner.completed_sits_count }) : null,
																avgRating ? `★ ${avgRating} (${t("sit_detail.reviews_count", { count: reviewCount })})` : null
															].filter(Boolean).join(" · ")
														}),
														owner.bio && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "text-sm text-foreground/80 mt-3 leading-relaxed line-clamp-3",
															children: sanitizeBioForPublic(owner.bio)
														}),
														sit.specific_expectations && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
															className: "mt-4 space-y-3 text-base leading-relaxed text-foreground/85 whitespace-pre-line",
															children: sit.specific_expectations
														}),
														sit.owner_message && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "mt-5 border-l-2 border-primary/40 pl-4 py-1 italic text-base leading-relaxed text-foreground/85 whitespace-pre-line",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																className: "not-italic text-[10px] font-bold tracking-[0.18em] uppercase text-muted-foreground mb-1.5",
																children: publicFirstName(owner.first_name) ? t("sit_detail.word_from", { name: publicFirstName(owner.first_name) }) : t("sit_detail.word_from_host")
															}), sit.owner_message]
														})
													]
												})]
											}), !owner && (sit.specific_expectations || sit.owner_message) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-5",
												children: [sit.specific_expectations && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-base leading-relaxed text-foreground/85 whitespace-pre-line",
													children: sit.specific_expectations
												}), sit.owner_message && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "border-l-2 border-primary/40 pl-4 py-1 italic text-base leading-relaxed text-foreground/85 whitespace-pre-line",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "not-italic text-[10px] font-bold tracking-[0.18em] uppercase text-muted-foreground mb-1.5",
														children: t("sit_detail.word_from_host")
													}), sit.owner_message]
												})]
											})]
										}),
										lookPhone && pets.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-col gap-2.5",
											"data-testid": "sit-look-pets",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "m-0 text-[14px] font-bold uppercase tracking-[0.12em] text-[#8A5D3B]",
												children: pets.length === 1 ? "L'animal" : "Les animaux"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-wrap gap-3",
												children: [petsShown(pets, allPetsOpen).shown.map((pet) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => setOpenPet(pet),
													className: "flex w-[84px] flex-col items-center gap-1.5",
													"aria-label": t("sit_detail.pet_sheet_aria", { name: pet.name }),
													children: [
														pet.photo_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
															src: avatarImageUrl(pet.photo_url, 144),
															alt: "",
															loading: "lazy",
															className: "h-[72px] w-[72px] rounded-full object-cover"
														}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "flex h-[72px] w-[72px] items-center justify-center rounded-full bg-primary/10 font-heading text-2xl font-semibold text-primary",
															children: pet.name.charAt(0).toUpperCase()
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[17px] font-semibold text-foreground",
															children: pet.name
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[14px] text-muted-foreground",
															children: petSpeciesLabel(pet.species) ?? ""
														})
													]
												}, pet.id)), petsShown(pets, allPetsOpen).hidden > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => setAllPetsOpen(true),
													className: "flex w-[84px] flex-col items-center gap-1.5",
													"aria-label": `Voir les ${pets.length} animaux`,
													"data-testid": "fiche1d-more-pets",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "flex h-[72px] w-[72px] items-center justify-center rounded-full border-2 border-primary/30 bg-primary/10 font-heading text-[22px] font-semibold text-primary",
														children: ["+", petsShown(pets, allPetsOpen).hidden]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[15px] font-semibold text-primary",
														children: "Voir tous"
													})]
												})]
											})]
										}),
										lookPhone && (typeLabel || lookIdeal) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-col gap-1",
											"data-testid": "sit-look-house",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "m-0 text-[14px] font-bold uppercase tracking-[0.12em] text-[#8A5D3B]",
													children: "La maison"
												}),
												typeLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "m-0 text-[18px] text-foreground",
													children: [typeLabel, envLabel$1].filter(Boolean).join(", ")
												}),
												lookIdeal && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "m-0 text-[17px] text-muted-foreground",
													children: [
														ownerName,
														" pense à : ",
														lookIdeal,
														"."
													]
												})
											]
										}),
										lookPhone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex flex-col",
											"data-testid": "sit-look-folds",
											children: lookExpectationsFold && !memberFull && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookFold, {
												id: "attentes",
												title: `Ce ${queElide(ownerName)} attend`,
												sub: "Ses consignes pour la garde",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "m-0 whitespace-pre-line text-[17px] leading-relaxed text-foreground/85",
													children: sit.specific_expectations
												})
											})
										}),
										asks.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
											className: "flex flex-col gap-3 rounded-2xl bg-primary/5 p-5",
											"data-testid": "fiche1-asks",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
													className: lookPhone ? "m-0 font-heading text-[20px] font-semibold text-foreground" : "m-0 font-heading text-2xl font-bold text-foreground",
													children: `À voir avec ${ownerName}`
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "m-0 text-[16px] text-foreground/85",
													children: "Posez-lui ces questions dans votre candidature :"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
													className: "m-0 flex list-none flex-col gap-2 p-0 text-[17px] leading-snug text-foreground",
													children: asks.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
														className: "flex gap-2.5",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															"aria-hidden": "true",
															className: "font-bold text-primary",
															children: "·"
														}), a.label]
													}, a.label))
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => onApply?.({ questions: asks.map((a) => a.phrase) }),
													className: "self-start min-h-[44px] text-[17px] font-semibold text-primary underline-offset-4 hover:underline",
													"data-testid": "fiche1-asks-add",
													children: "Postuler avec ces questions"
												})
											]
										}),
										property && fold("maison", "La maison en détail", "Description, environnement, équipements", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
												className: lookPhone ? "sr-only" : "font-heading text-2xl md:text-3xl font-bold mb-5 text-foreground",
												children: t("sit_detail.housing_h2")
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-sm font-medium text-foreground mb-4",
												children: [
													typeLabel,
													envLabel$1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "text-muted-foreground font-normal",
														children: [" · ", envLabel$1]
													}),
													typeof property.rooms_count === "number" && property.rooms_count > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "text-muted-foreground font-normal",
														children: [" · ", t("sit_detail.rooms", { count: property.rooms_count })]
													}),
													typeof property.bedrooms_count === "number" && property.bedrooms_count > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "text-muted-foreground font-normal",
														children: [" · ", t("sit_detail.bedrooms", { count: property.bedrooms_count })]
													})
												]
											}),
											property.description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "space-y-5 text-base leading-relaxed text-foreground/85 whitespace-pre-line mb-6",
												children: property.description
											}),
											Array.isArray(sit.environments) && sit.environments.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mb-6",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
													className: "text-xs font-bold tracking-[0.2em] uppercase mb-3 text-muted-foreground",
													children: t("sit_detail.environment")
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "flex flex-wrap gap-2",
													children: sit.environments.map((env) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "px-3 py-1.5 rounded-full bg-muted text-foreground border border-border text-sm",
														children: envLabel(env)
													}, env))
												})]
											}),
											(Array.isArray(property.equipments) && property.equipments.length > 0 || property.accessible || property.car_required) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mt-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
													className: "text-xs font-bold tracking-[0.2em] uppercase mb-3 text-muted-foreground",
													children: t("sit_detail.equipments")
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex flex-wrap gap-2",
													children: [
														Array.isArray(property.equipments) && property.equipments.map((eq) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "px-3 py-1.5 rounded-full bg-muted text-foreground border border-border text-sm",
															children: eq
														}, eq)),
														(property.accessible || property.car_required) && Array.isArray(property.equipments) && property.equipments.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "w-px h-6 bg-border self-center",
															"aria-hidden": "true"
														}),
														property.accessible && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm",
															children: t("sit_detail.accessible")
														}),
														property.car_required && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "px-3 py-1.5 rounded-full bg-secondary/20 text-secondary-foreground text-sm",
															children: t("sit_detail.car_required")
														})
													]
												})]
											})
										] })),
										pets.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
											className: lookPhone ? "hidden" : void 0,
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
													className: lookPhone ? "sr-only" : "font-heading text-2xl md:text-3xl font-bold mb-5 text-foreground",
													children: pets.length === 1 ? t("sit_detail.pets_h2_one") : t("sit_detail.pets_h2_other")
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: lookPhone ? "hidden" : "grid grid-cols-1 sm:grid-cols-2 gap-4",
													children: pets.map((pet) => {
														const cardLine = [
															petSpeciesLabel(pet.species),
															pet.breed || null,
															typeof pet.age === "number" && pet.age > 0 ? t("sit_detail.years", { count: pet.age }) : null
														].filter(Boolean).join(" · ");
														return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "bg-card border border-border rounded-2xl px-5 py-4 hover:border-primary/40 hover:shadow-sm transition-all",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
																type: "button",
																onClick: () => setOpenPet(pet),
																className: "flex items-center gap-4 w-full text-left rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30",
																"aria-label": t("sit_detail.pet_sheet_aria", { name: pet.name }),
																children: [
																	pet.photo_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
																		src: avatarImageUrl(pet.photo_url, 112),
																		alt: pet.name,
																		loading: "lazy",
																		className: "w-14 h-14 rounded-full object-cover shrink-0"
																	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																		className: "w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center font-heading text-lg font-bold text-primary shrink-0",
																		children: pet.name.charAt(0).toUpperCase()
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																		className: "min-w-0 flex-1",
																		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																			className: "font-semibold text-base truncate",
																			children: pet.name
																		}), cardLine && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																			className: "text-sm text-muted-foreground truncate",
																			children: cardLine
																		})]
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																		className: "text-xs text-primary font-medium shrink-0",
																		children: t("sit_detail.view")
																	})
																]
															}), pet.breed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BreedEditorialLink, {
																species: pet.species,
																breed: pet.breed,
																className: "mt-2 ml-[72px]"
															})]
														}, pet.id);
													})
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
													open: !!openPet,
													onOpenChange: (o) => !o && setOpenPet(null),
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogContent, {
														className: "max-w-lg max-h-[90vh] overflow-y-auto",
														children: openPet && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
																className: "font-heading text-2xl",
																children: openPet.name
															}) }),
															openPet.photo_url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
																src: storageImageUrl(openPet.photo_url, {
																	width: 896,
																	height: 512
																}),
																alt: openPet.name,
																className: "w-full h-64 object-cover rounded-2xl"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "space-y-3 text-sm",
																children: [
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																		className: "text-muted-foreground",
																		children: [
																			petSpeciesLabel(openPet.species),
																			openPet.breed || null,
																			typeof openPet.age === "number" && openPet.age > 0 ? t("sit_detail.years", { count: openPet.age }) : null
																		].filter(Boolean).join(" · ")
																	}),
																	openPet.breed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BreedEditorialLink, {
																		species: openPet.species,
																		breed: openPet.breed
																	}),
																	openPet.character && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																		className: "font-semibold text-foreground mb-1",
																		children: t("sit_detail.pet_character")
																	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																		className: "text-foreground/85 whitespace-pre-line",
																		children: openPet.character
																	})] }),
																	petActivityLabel(openPet.activity_level) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																		className: "font-semibold text-foreground mb-1",
																		children: t("sit_detail.pet_activity")
																	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																		className: "text-foreground/85",
																		children: petActivityLabel(openPet.activity_level)
																	})] }),
																	petWalkLabel(openPet.walk_duration) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																		className: "font-semibold text-foreground mb-1",
																		children: t("sit_detail.pet_walks")
																	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																		className: "text-foreground/85",
																		children: petWalkLabel(openPet.walk_duration)
																	})] }),
																	petAloneLabel(openPet.alone_duration) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																		className: "font-semibold text-foreground mb-1",
																		children: t("sit_detail.pet_alone")
																	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																		className: "text-foreground/85",
																		children: petAloneLabel(openPet.alone_duration)
																	})] }),
																	openPet.food && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																		className: "font-semibold text-foreground mb-1",
																		children: t("sit_detail.pet_food")
																	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																		className: "text-foreground/85 whitespace-pre-line",
																		children: openPet.food
																	})] }),
																	openPet.medication && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																		className: "font-semibold text-foreground mb-1",
																		children: t("sit_detail.pet_medication")
																	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																		className: "text-foreground/85 whitespace-pre-line",
																		children: openPet.medication
																	})] }),
																	openPet.special_needs && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																		className: "font-semibold text-foreground mb-1",
																		children: t("sit_detail.pet_special_needs")
																	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																		className: "text-foreground/85 whitespace-pre-line",
																		children: openPet.special_needs
																	})] }),
																	openPet.owner_breed_note && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																		className: "font-semibold text-foreground mb-1",
																		children: t("sit_detail.pet_owner_note")
																	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																		className: "text-foreground/85 whitespace-pre-line",
																		children: openPet.owner_breed_note
																	})] })
																]
															})
														] })
													})
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DogWalkBlock, {
											propertyId: sit.property_id ?? null,
											dogName: pets.find((p) => p.species === "dog" && p.name)?.name
										}),
										sit.daily_routine && fold("quotidien", t("sit_detail.routine_h2"), "Repas, sorties, habitudes", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
											className: lookPhone ? "sr-only" : "font-heading text-2xl md:text-3xl font-bold mb-5 text-foreground",
											children: t("sit_detail.routine_h2")
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "space-y-5 text-base leading-relaxed text-foreground/85 whitespace-pre-line",
											children: sit.daily_routine
										})] })),
										ownerProfile && fold("cadre", "La vie sur place", `Le cadre décrit par ${ownerName}`, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CadreSection, {
											ownerProfile,
											ownerName: publicFirstName(owner?.first_name) || t("sit_detail.host")
										})),
										!lookPhone && sit.open_to && sit.open_to.length > 0 && !sit.open_to.every((t) => [
											"any",
											"no_preference",
											"Sans préférence"
										].includes(t)) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
											className: "bg-muted/60 p-8 md:p-10 rounded-[2rem] border border-border relative overflow-hidden",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "absolute -top-6 -right-6 w-32 h-32 bg-primary/5 rounded-full blur-2xl",
													"aria-hidden": true
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
													className: "text-xs font-bold tracking-[0.2em] uppercase mb-4 text-muted-foreground",
													children: t("sit_detail.ideal_sitter")
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "flex flex-wrap gap-2",
													children: sit.open_to.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "px-4 py-2 rounded-full bg-card text-foreground border border-border text-sm font-medium",
														children: t
													}, t))
												})
											]
										}),
										latestReviews.length > 0 && fold("avis", t("sit_detail.reviews_h2"), `${latestReviews.length} avis sur ${ownerName}`, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
											className: lookPhone ? "sr-only" : "font-heading text-2xl md:text-3xl font-bold mb-5 text-foreground",
											children: t("sit_detail.reviews_h2")
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "space-y-4",
											children: latestReviews.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
												className: "border-l-2 border-primary/40 pl-5 py-1",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "flex items-center gap-1 mb-2",
														children: Array.from({ length: 5 }).map((_, k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: `h-3.5 w-3.5 ${k < Math.round(r.overall_rating) ? "text-secondary fill-secondary" : "text-muted-foreground/30"}` }, k))
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "font-heading text-lg italic leading-snug text-foreground/90",
														children: [
															"« ",
															r.comment,
															" »"
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReviewDatesText, {
														review: r,
														className: "block mt-2 text-xs text-muted-foreground"
													})
												]
											}, i))
										})] }))
									]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
							className: "lg:col-span-4 lg:sticky lg:top-8 space-y-6",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: lookStickyCta ? "hidden" : "bg-card p-8 rounded-[2rem] shadow-xl shadow-foreground/5 border border-border",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mb-8 space-y-4",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1",
													children: t("sit_detail.status")
												}), isClosed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "inline-flex items-center gap-2 text-sm font-medium text-muted-foreground",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2 h-2 rounded-full bg-muted-foreground/60" }), isPast ? t("sit_detail.status_finished") : t("sit_detail.status_closed")]
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "inline-flex items-center gap-2 text-sm font-medium text-success",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2 h-2 rounded-full bg-success" }), t("sit_detail.status_open")]
												})] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1",
														children: t("sit_detail.dates")
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-base font-semibold text-foreground",
														children: naturalDateLabel
													}),
													!isAuthenticated && sit.dates_members_only && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-xs text-muted-foreground mt-1",
														children: [
															"Dates exactes visibles une fois connecté.",
															" ",
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
																to: `/login?redirect=${encodeURIComponent(redirect)}`,
																className: "text-primary hover:underline",
																children: "Se connecter"
															})
														]
													}),
													sit.flexible_dates && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-xs text-muted-foreground mt-1",
														children: t("sit_detail.flexible_dates")
													})
												] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1",
													children: t("sit_detail.accommodation")
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-base font-semibold text-foreground",
													children: t("sit_detail.accommodation_value")
												})] })
											]
										}),
										isClosed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "rounded-2xl border border-border bg-muted/40 p-4 text-center",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-sm text-foreground leading-relaxed",
												children: [
													isPast ? t("sit_detail.closed_past_prefix") : t("sit_detail.closed_open_prefix"),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
														to: "/annonces",
														className: "text-primary font-medium hover:underline",
														children: t("sit_detail.discover_open")
													}),
													"."
												]
											})
										}) : capReached ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-2xl border border-border bg-muted/40 p-4 text-center",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs font-semibold uppercase tracking-widest text-muted-foreground",
												children: t("application_cap.badge")
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-2 text-sm text-foreground leading-relaxed",
												children: t("application_cap.sitter_message", { max: sit.max_applications })
											})]
										}) : !accepting ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											className: "w-full py-6 rounded-full font-bold text-base",
											disabled: true,
											children: t("sit_detail.applications_closed")
										}) : !isAuthenticated ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
												to: `/inscription?role=sitter&redirect=${encodeURIComponent(redirect)}`,
												className: "block",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													className: "w-full py-6 rounded-full font-bold text-base shadow-lg shadow-primary/20",
													children: t("sit_detail.apply")
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-5 text-xs text-center text-muted-foreground px-2 leading-relaxed",
												children: t("sit_detail.signup_2min")
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mt-6 pt-6 border-t border-border space-y-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs text-center text-muted-foreground",
													children: t("sit_detail.already_member")
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
													to: `/login?redirect=${encodeURIComponent(redirect)}`,
													className: "block",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
														variant: "outline",
														className: "w-full rounded-full",
														children: t("sit_detail.login")
													})
												})]
											})
										] }) : hasApplied ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												className: "w-full py-6 rounded-full font-bold text-base",
												disabled: true,
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-5 w-5 mr-2" }),
													" ",
													t("sit_detail.applied")
												]
											}), onApply && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PushMomentOffer, {
												moment: "application_sent",
												className: "text-left"
											})]
										}) : !hasAccess ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: "/mon-abonnement",
											className: "block",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												className: "w-full py-6 rounded-full font-bold text-base shadow-lg shadow-primary/20",
												children: t("sit_detail.subscribe_to_apply")
											})
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											onClick: () => onApply?.(),
											className: "w-full py-6 rounded-full font-bold text-base shadow-lg shadow-primary/20",
											children: t("sit_detail.apply")
										}),
										isAuthenticated && viewerSitter && ownerProfile && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AffinitySection, {
											sitterProfile: viewerSitter,
											ownerProfile: {
												...ownerProfile,
												accepts_sitter_pets: sit.accepts_sitter_pets ?? null,
												accepts_sitter_children: sit.accepts_sitter_children ?? null,
												car_required: property?.car_required ?? null
											},
											pets,
											context: "public_sit_detail",
											targetId: sit.id,
											showCtaForSitter: false
										}),
										!isAuthenticated && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "mt-5",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AffinityTeaser, {
												role: "sitter",
												targetLabel: t("sit_detail.this_listing"),
												redirectTo: redirect
											})
										})
									]
								}),
								fold("lieu", "Où c'est", `${cityLabel}, adresse donnée après la mise en relation`, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: lookPhone ? "overflow-hidden rounded-2xl border border-border bg-card" : "bg-card rounded-[2rem] overflow-hidden shadow-sm border border-border",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LazyApproximateLocationMap, {
										city: owner?.city,
										postalCode: owner?.postal_code,
										country: sit?.country || owner?.country,
										lat: sit.latitude,
										lng: sit.longitude,
										className: "h-64"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-semibold text-sm text-foreground mb-1",
											children: t("sit_detail.location_title")
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground leading-relaxed",
											children: t("sit_detail.location_body")
										})]
									})]
								})),
								hasHouseGuide && !lookPhone && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-card rounded-[2rem] p-6 border border-border",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2",
										children: t("sit_detail.house_guide")
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-start gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4 text-primary shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm text-foreground/85 leading-relaxed",
											children: t("sit_detail.house_guide_body", { name: publicFirstName(owner?.first_name) || t("sit_detail.host") })
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: lookPhone || isAuthenticated ? "hidden" : "bg-card rounded-[2rem] p-6 border border-border space-y-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10px] font-bold uppercase tracking-widest text-muted-foreground",
										children: t("sit_detail.why_guardiens")
									}), [
										t("sit_detail.why_1"),
										t("sit_detail.why_2"),
										t("sit_detail.why_3")
									].map((label) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-3 text-sm text-foreground/85",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4 text-primary shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label })]
									}, label))]
								})
							]
						})]
					}),
					!isAuthenticated && !lookPhone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
						className: "mt-12 md:mt-28 bg-primary text-primary-foreground rounded-[2.5rem] p-7 md:p-14 shadow-2xl shadow-primary/20",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "max-w-3xl mx-auto text-center space-y-6",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-heading text-3xl md:text-4xl font-bold",
									children: t("sit_detail.cta_title")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-lg opacity-90 leading-relaxed",
									children: t("sit_detail.cta_body")
								}),
								isClosed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex flex-wrap gap-3 justify-center pt-2",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/recherche",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "lg",
											variant: "secondary",
											className: "rounded-full font-bold",
											children: t("sit_detail.cta_see_open")
										})
									})
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap gap-3 justify-center pt-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: `/inscription?role=sitter&redirect=${encodeURIComponent(redirect)}`,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "lg",
											variant: "secondary",
											className: "rounded-full font-bold",
											children: t("sit_detail.cta_signup")
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: `/login?redirect=${encodeURIComponent(redirect)}`,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "lg",
											variant: "outline",
											className: "rounded-full font-bold bg-transparent border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10",
											children: t("sit_detail.login")
										})
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center justify-center gap-5 pt-4 text-sm opacity-80",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "inline-flex items-center gap-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4" }),
												" ",
												t("sit_detail.no_card")
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "inline-flex items-center gap-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4" }),
												" ",
												t("sit_detail.no_commitment")
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "inline-flex items-center gap-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4" }),
												" ",
												t("sit_detail.two_minutes")
											]
										})
									]
								})] })
							]
						})
					})
				]
			})
		}),
		accepting && !isClosed && !isAuthenticated && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "lg:hidden fixed bottom-[calc(var(--bottom-nav-h,0px)+var(--cookie-banner-h,0px))] left-0 right-0 z-40 bg-background/95 backdrop-blur border-t border-border px-4 py-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] shadow-[0_-8px_24px_-12px_hsl(var(--foreground)/0.15)]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: `/inscription?role=sitter&redirect=${encodeURIComponent(redirect)}`,
				className: "block",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					className: "w-full rounded-full font-bold text-base shadow-lg shadow-primary/20",
					size: "lg",
					...lookPhone ? pinceauProps(t("sit_detail.cta_signup")) : {},
					children: t("sit_detail.cta_signup")
				})
			}), lookPhone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: `/login?redirect=${encodeURIComponent(redirect)}`,
				className: "mt-1 flex min-h-[44px] items-center justify-center text-[16px] text-muted-foreground underline underline-offset-4",
				"data-testid": "sit-look-login",
				children: "Déjà membre ? Se connecter"
			})]
		}),
		accepting && !isClosed && isAuthenticated && !hasApplied && hasAccess && onApply && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "lg:hidden fixed bottom-[calc(var(--bottom-nav-h,0px)+var(--cookie-banner-h,0px))] left-0 right-0 z-40 bg-background/95 backdrop-blur border-t border-border px-4 py-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] shadow-[0_-8px_24px_-12px_hsl(var(--foreground)/0.15)]",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				onClick: () => onApply?.(),
				className: "w-full rounded-full font-bold text-base shadow-lg shadow-primary/20",
				size: "lg",
				...lookPhone ? pinceauProps(t("sit_detail.apply")) : {},
				children: t("sit_detail.apply")
			})
		})
	] });
};
var CadreSection = ({ ownerProfile, ownerName }) => {
	const { t } = useTranslation();
	const filled = [
		{
			title: t("sit_detail.cadre_presence"),
			value: ownerProfile.presence_expected
		},
		{
			title: t("sit_detail.cadre_handover"),
			value: ownerProfile.handover_preference
		},
		{
			title: t("sit_detail.cadre_welcome"),
			value: ownerProfile.welcome_notes
		},
		{
			title: t("sit_detail.cadre_meeting"),
			value: ownerProfile.meeting_preference
		},
		{
			title: t("sit_detail.cadre_visits"),
			value: ownerProfile.visits_allowed
		},
		{
			title: t("sit_detail.cadre_overnight"),
			value: ownerProfile.overnight_guest
		},
		{
			title: t("sit_detail.cadre_smoker"),
			value: ownerProfile.smoker_accepted
		},
		{
			title: t("sit_detail.cadre_rules"),
			value: ownerProfile.rules_notes
		},
		{
			title: t("sit_detail.cadre_space"),
			value: ownerProfile.space_usage
		},
		{
			title: t("sit_detail.cadre_expectations"),
			value: ownerProfile.specific_expectations
		},
		{
			title: t("sit_detail.cadre_news_freq"),
			value: ownerProfile.news_frequency
		},
		{
			title: t("sit_detail.cadre_news_format"),
			value: ownerProfile.news_format
		},
		{
			title: t("sit_detail.cadre_comm"),
			value: ownerProfile.communication_notes
		}
	].filter((b) => {
		if (Array.isArray(b.value)) return b.value.filter(Boolean).length > 0;
		return typeof b.value === "string" && b.value.trim().length > 0;
	});
	if (filled.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
		className: "font-heading text-2xl md:text-3xl font-bold mb-5 text-foreground",
		children: t("sit_detail.cadre_title", { name: ownerName })
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5",
		children: filled.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-[10px] font-bold tracking-[0.18em] uppercase text-muted-foreground mb-1.5",
			children: b.title
		}), Array.isArray(b.value) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex flex-wrap gap-1.5",
			children: b.value.filter(Boolean).map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "px-2.5 py-1 rounded-full bg-muted text-foreground border border-border text-xs",
				children: v
			}, v))
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-foreground/85 leading-relaxed whitespace-pre-line",
			children: b.value
		})] }, b.title))
	})] });
};
var GLOBAL = "__GUARDIENS_SIT__";
var WAVE = [
	"owner",
	"property",
	"reviews",
	"badges",
	"gallery",
	"pets",
	"ownerProfile",
	"houseGuide"
];
function isSitPrefetch(v) {
	if (!v || typeof v !== "object" || !Array.isArray(v.sit)) return false;
	if (v.sit.length === 0) return true;
	return WAVE.every((k) => Array.isArray(v[k]));
}
async function takeSitPrefetch(param, eligible) {
	if (typeof window === "undefined" || !param) return null;
	const w = window;
	const slot = w[GLOBAL];
	if (!slot) return null;
	w[GLOBAL] = null;
	if (!eligible || slot.param !== param || typeof slot.at !== "number" || Date.now() - slot.at > 6e4) return null;
	try {
		const v = await slot.p;
		return isSitPrefetch(v) ? v : null;
	} catch {
		return null;
	}
}
var ApplicationModal = lazyWithRetry(() => import("./ApplicationModal-DelGIgUv.mjs"), "ApplicationModal");
var emptySitBundle = (param) => ({
	param,
	sit: null,
	redirectSlug: null,
	owner: null,
	property: null,
	pets: [],
	ownerProfile: null,
	hasHouseGuide: false,
	badges: [],
	avgRating: null,
	reviewCount: 0,
	latestReviews: [],
	applied: false,
	accepted: false,
	liveAppCount: null,
	isAdmin: false
});
async function loadSitBundle(param, user, stillWanted = () => true) {
	const bundle = emptySitBundle(param);
	const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(param);
	const pre = typeof window === "undefined" ? null : await takeSitPrefetch(param, !user);
	const { data: sitRows, error: sitErr } = pre ? {
		data: pre.sit,
		error: null
	} : await supabase.rpc("get_public_sit", { p_param: param });
	if (!stillWanted()) return bundle;
	if (sitErr) throw sitErr;
	const sitData = sitRows?.[0];
	if (!sitData) {
		const suffix = isUuid ? null : sitSlugSuffix(param);
		if (suffix) {
			const [lo, hi] = sitIdRange(suffix);
			const { data: moved } = await supabase.from("sits").select("slug").gte("id", lo).lte("id", hi).limit(2);
			if (!stillWanted()) return bundle;
			bundle.redirectSlug = movedSlug(param, moved);
		}
		return bundle;
	}
	bundle.sit = sitData;
	if (isUuid && sitData.slug && sitData.slug !== param) {
		bundle.redirectSlug = sitData.slug;
		return bundle;
	}
	const id = sitData.id;
	const propertyId = sitData.property_id ?? null;
	const single = (rows) => rows && rows.length === 1 ? rows[0] : null;
	const ownerProfileLoad = async () => {
		if (!propertyId) return null;
		if (pre) return single(pre.ownerProfile);
		try {
			if (!user) {
				const { data: publicRow } = await supabase.from("public_owner_profiles").select("presence_expected, welcome_notes, environments, preferred_sitter_types, home_ambiance, languages, interests, life_pace").eq("user_id", sitData.user_id).maybeSingle();
				return publicRow || null;
			}
			const { data: opRow } = await supabase.from("owner_profiles").select("presence_expected, visits_allowed, overnight_guest, space_usage, smoker_accepted, rules_notes, meeting_preference, handover_preference, welcome_notes, news_frequency, news_format, communication_notes, competences, competences_disponible, specific_expectations, experience_required, environments, preferred_sitter_types, home_ambiance, languages, interests, life_pace").eq("user_id", sitData.user_id).maybeSingle();
			const { data: memberRow } = opRow ? { data: null } : await supabase.from("member_owner_profiles").select("presence_expected, visits_allowed, overnight_guest, space_usage, smoker_accepted, rules_notes, meeting_preference, handover_preference, welcome_notes, news_frequency, news_format, environments, preferred_sitter_types, home_ambiance, languages, interests, life_pace").eq("user_id", sitData.user_id).maybeSingle();
			if (opRow || memberRow) return opRow || memberRow;
			const { data: publicRow } = await supabase.from("public_owner_profiles").select("presence_expected, welcome_notes, environments, preferred_sitter_types, home_ambiance, languages, interests, life_pace").eq("user_id", sitData.user_id).maybeSingle();
			return publicRow || null;
		} catch (e) {
			logger.warn("[PublicSitDetail] owner_profile load failed", { error: e?.message });
			return null;
		}
	};
	const petsLoad = async () => {
		if (!propertyId) return null;
		if (pre) return pre.pets ?? [];
		try {
			const { data: petsData } = await supabase.from("public_pets").select("*").eq("property_id", propertyId);
			return petsData || [];
		} catch (e) {
			logger.warn("[PublicSitDetail] pets load failed", { error: e?.message });
			return null;
		}
	};
	const houseGuideLoad = async () => {
		if (!propertyId) return null;
		if (pre) return !!single(pre.houseGuide);
		try {
			const { data: hgRow } = await supabase.from("house_guides").select("id").eq("property_id", propertyId).maybeSingle();
			return !!hgRow;
		} catch (e) {
			logger.warn("[PublicSitDetail] house_guide load failed", { error: e?.message });
			return null;
		}
	};
	const applicationLoad = async () => {
		if (!user) return {
			applied: false,
			accepted: false
		};
		try {
			const { data: appRows } = await supabase.from("applications").select("id, status").eq("sit_id", id).eq("sitter_id", user.id).limit(1);
			return {
				applied: !!appRows?.[0],
				accepted: appRows?.[0]?.status === "accepted"
			};
		} catch (e) {
			logger.warn("[PublicSitDetail] applications check failed", { error: e?.message });
			return {
				applied: false,
				accepted: false
			};
		}
	};
	const appCountLoad = async () => {
		if (!user || !(sitData.max_applications && sitData.status === "published" && sitData.accepting_applications !== false)) return null;
		try {
			const { data: countRows } = await supabase.rpc("get_sit_application_counts", { p_sit_id: sitData.id });
			return countRows?.[0]?.app_count ?? 0;
		} catch (e) {
			logger.warn("[PublicSitDetail] application counts failed", { error: e?.message });
			return null;
		}
	};
	const adminLoad = async () => {
		if (!user || sitData.user_id === user.id) return false;
		try {
			const { data: roleRows } = await supabase.from("user_roles").select("role").eq("user_id", user.id).eq("role", "admin").limit(1);
			return !!roleRows?.[0];
		} catch {
			return false;
		}
	};
	const asRes = (data) => Promise.resolve({
		data: data ?? [],
		error: null
	});
	const [ownerRes, propRes, reviewsRes, badgeRes, galleryRes, petsData, ownerProfileRow, hasGuide, appState, liveCount, isAdmin] = await Promise.all([
		...pre ? [
			asRes(pre.owner),
			asRes(pre.property),
			asRes(pre.reviews),
			asRes(pre.badges),
			asRes(pre.gallery)
		] : [
			supabase.from("public_profiles").select("id, first_name, city, postal_code, avatar_url, identity_verified, bio, completed_sits_count, is_founder").eq("id", sitData.user_id).limit(1),
			supabase.from("properties").select("*").eq("id", sitData.property_id).limit(1),
			supabase.rpc("public_profile_reviews", { p_user_id: sitData.user_id }),
			supabase.from("public_badge_attributions").select("badge_id").eq("user_id", sitData.user_id),
			supabase.from("owner_gallery").select("photo_url, position, width, height").eq("user_id", sitData.user_id).order("position", { ascending: true })
		],
		petsLoad(),
		ownerProfileLoad(),
		houseGuideLoad(),
		applicationLoad(),
		appCountLoad(),
		adminLoad()
	]);
	if (!stillWanted()) return bundle;
	const ownerData = ownerRes.data?.[0] ?? null;
	const propertyData = propRes.data?.[0] ?? null;
	const galleryRows = galleryRes.data || [];
	const galleryUrls = galleryRows.map((g) => g.photo_url).filter(Boolean);
	const galleryHiQualityCount = galleryRows.filter((g) => (g.width || 0) >= 800 && (g.height || 0) >= 600).length;
	const enrichedProperty = propertyData ? {
		...propertyData,
		photos: galleryUrls.length > 0 ? galleryUrls : propertyData.photos,
		_hiQualityCount: galleryHiQualityCount
	} : propertyData;
	if (!ownerData) logger.warn("[PublicSitDetail] public_profiles vide", {
		sit_id: sitData.id,
		user_id: sitData.user_id,
		error: ownerRes.error?.message
	});
	if (galleryUrls.length === 0) logger.warn("[PublicSitDetail] owner_gallery vide", {
		sit_id: sitData.id,
		user_id: sitData.user_id,
		property_id: sitData.property_id,
		property_photos_count: Array.isArray(propertyData?.photos) ? propertyData.photos.length : 0,
		error: galleryRes.error?.message
	});
	let enrichedOwner = ownerData;
	const sitCity = sitData.city?.trim();
	const sitCountry = sitData.country?.trim();
	if (enrichedOwner && (sitCity || sitCountry && sitCountry !== "FR")) enrichedOwner = {
		...enrichedOwner,
		city: sitCity || enrichedOwner.city,
		country: sitCountry || enrichedOwner.country || "FR"
	};
	const locationLabel = await loadSitLocationLabel(sitData, ownerData);
	if (!stillWanted()) return bundle;
	if (enrichedOwner) enrichedOwner = {
		...enrichedOwner,
		location_label: locationLabel
	};
	bundle.owner = enrichedOwner;
	bundle.property = enrichedProperty;
	const reviewsRaw = sortReviewsNewestFirst(reviewsRes.data || []);
	const seenIds = /* @__PURE__ */ new Set();
	const reviews = reviewsRaw.filter((r) => {
		if (!r?.id || seenIds.has(r.id)) return false;
		seenIds.add(r.id);
		return true;
	});
	bundle.reviewCount = reviews.length;
	if (reviews.length > 0) bundle.avgRating = (reviews.reduce((s, r) => s + r.overall_rating, 0) / reviews.length).toFixed(1);
	bundle.latestReviews = reviews.filter((r) => typeof r.comment === "string" && r.comment.trim().length > 0).slice(0, 2);
	const badgeMap = /* @__PURE__ */ new Map();
	(badgeRes.data || []).forEach((b) => badgeMap.set(b.badge_id, (badgeMap.get(b.badge_id) || 0) + 1));
	bundle.badges = Array.from(badgeMap.entries()).map(([badge_key, count]) => ({
		badge_key,
		count
	})).sort((a, b) => b.count - a.count);
	if (propertyData) {
		if (petsData) bundle.pets = petsData;
		bundle.ownerProfile = ownerProfileRow;
		if (hasGuide !== null) bundle.hasHouseGuide = hasGuide;
	}
	bundle.applied = appState.applied;
	bundle.accepted = appState.accepted;
	bundle.liveAppCount = liveCount;
	bundle.isAdmin = isAdmin;
	return bundle;
}
var PublicSitDetail = () => {
	const { id: rawParam } = useParams$1();
	const param = rawParam?.replace(/[\s\u00A0\u200B-\u200D\uFEFF]+/g, "") || void 0;
	const navigate = useNavigate$1();
	const location = useLocation$1();
	const { user, hasSession, activeRole } = useAuth();
	const { t } = useTranslation();
	const { hasAccess } = useSubscriptionAccess();
	const access = useAccessLevel();
	const [fiche1Gate, setFiche1Gate] = (0, import_react.useState)(null);
	const [applyQuestions, setApplyQuestions] = (0, import_react.useState)([]);
	const { data: serverBundle } = useQuery({
		queryKey: ["public-sit-ssr", param],
		enabled: typeof window === "undefined" && !!param && stripGluedText(param) === param,
		staleTime: Infinity,
		queryFn: () => loadSitBundle(param, null)
	});
	const serverBundleUsed = (0, import_react.useRef)(false);
	const initial = serverBundle && serverBundle.param === param ? serverBundle : null;
	const initialShown = initial && initial.sit && !initial.redirectSlug ? initial : null;
	const [sit, setSit] = (0, import_react.useState)(initial?.sit ?? null);
	const [owner, setOwner] = (0, import_react.useState)(initialShown?.owner ?? null);
	const [property, setProperty] = (0, import_react.useState)(initialShown?.property ?? null);
	const [pets, setPets] = (0, import_react.useState)(initialShown?.pets ?? []);
	const [ownerProfile, setOwnerProfile] = (0, import_react.useState)(initialShown?.ownerProfile ?? null);
	const [hasHouseGuide, setHasHouseGuide] = (0, import_react.useState)(initialShown?.hasHouseGuide ?? false);
	const [badges, setBadges] = (0, import_react.useState)(initialShown?.badges ?? []);
	const [avgRating, setAvgRating] = (0, import_react.useState)(initialShown?.avgRating ?? null);
	const [reviewCount, setReviewCount] = (0, import_react.useState)(initialShown?.reviewCount ?? 0);
	const [latestReviews, setLatestReviews] = (0, import_react.useState)(initialShown?.latestReviews ?? []);
	const [loading, setLoading] = (0, import_react.useState)(!initial);
	const [loadError, setLoadError] = (0, import_react.useState)(initial && !initial.sit ? "not_found" : null);
	const [canonicalRedirect, setCanonicalRedirect] = (0, import_react.useState)(initial?.redirectSlug ? `/annonces/${initial.redirectSlug}` : null);
	const [applyOpen, setApplyOpen] = (0, import_react.useState)(false);
	const [hasApplied, setHasApplied] = (0, import_react.useState)(false);
	const [isAcceptedSitter, setIsAcceptedSitter] = (0, import_react.useState)(false);
	/** Lot Y1 : candidatures vivantes, lues pour un membre connecté seulement. */
	const [liveAppCount, setLiveAppCount] = (0, import_react.useState)(null);
	const [viewerType, setViewerType] = (0, import_react.useState)("anonymous");
	const sitViewFired = (0, import_react.useRef)(false);
	(0, import_react.useLayoutEffect)(() => {
		if (loading) return;
		const done = window.__guardiensBootSitDone;
		if (typeof done === "function") done();
	}, [loading]);
	(0, import_react.useEffect)(() => {
		if (!loading && sit) markMilestone("SIT_HERO");
	}, [loading, sit]);
	(0, import_react.useEffect)(() => {
		if (!loading && (loadError || !sit)) window.prerenderReady = true;
	}, [
		loading,
		loadError,
		sit
	]);
	const fireSitView = (id, resolvedViewer) => {
		if (!sitViewFired.current) {
			sitViewFired.current = true;
			const attr = captureDigestAttribution(id);
			try {
				trackEvent("sit_view", {
					source: "/annonces/:id",
					metadata: {
						sit_id: id,
						viewer_type: resolvedViewer,
						from: viewFromState(location.state),
						from_digest: !!attr,
						digest_email_id: attr?.email_id ?? null
					}
				});
			} catch {}
			if (attr) try {
				trackEvent("sitter_digest_cta_clicked", {
					source: "/annonces/:id",
					metadata: {
						sit_id: id,
						email_id: attr.email_id ?? null
					}
				});
			} catch {}
		}
	};
	const applySitBundle = (b) => {
		setSit(b.sit);
		if (b.redirectSlug) return;
		setOwner(b.owner);
		setProperty(b.property);
		setReviewCount(b.reviewCount);
		setAvgRating(b.avgRating);
		setLatestReviews(b.latestReviews);
		setBadges(b.badges);
		setPets(b.pets);
		setOwnerProfile(b.ownerProfile);
		setHasHouseGuide(b.hasHouseGuide);
		if (b.applied) setHasApplied(true);
		if (b.accepted) setIsAcceptedSitter(true);
		if (b.liveAppCount !== null) setLiveAppCount(b.liveAppCount);
	};
	(0, import_react.useLayoutEffect)(() => {
		let active = true;
		const commit = (update) => {
			if (active) update();
		};
		if (!serverBundleUsed.current && serverBundle && serverBundle.param === param && !user) {
			serverBundleUsed.current = true;
			if (serverBundle.sit && !serverBundle.redirectSlug) fireSitView(serverBundle.sit.id, "anonymous");
			return;
		}
		serverBundleUsed.current = true;
		setLoading(true);
		setLoadError(null);
		setCanonicalRedirect(null);
		setSit(null);
		setOwner(null);
		setProperty(null);
		setPets([]);
		setOwnerProfile(null);
		setHasHouseGuide(false);
		setBadges([]);
		setAvgRating(null);
		setReviewCount(0);
		setLatestReviews([]);
		setHasApplied(false);
		setIsAcceptedSitter(false);
		setLiveAppCount(null);
		setViewerType("anonymous");
		sitViewFired.current = false;
		if (!param) {
			setLoadError("not_found");
			setLoading(false);
			return;
		}
		const cleaned = stripGluedText(param);
		if (cleaned !== param) {
			setCanonicalRedirect(`/annonces/${cleaned}${window.location.search}${window.location.hash}`);
			setLoading(false);
			return;
		}
		const load = async () => {
			try {
				const bundle = await loadSitBundle(param, user ? { id: user.id } : null, () => active);
				if (!active) return;
				if (!bundle.sit && bundle.redirectSlug) {
					commit(() => setCanonicalRedirect(`/annonces/${bundle.redirectSlug}${window.location.search}${window.location.hash}`));
					return;
				}
				if (!bundle.sit) {
					commit(() => setLoadError("not_found"));
					return;
				}
				const sitData = bundle.sit;
				commit(() => applySitBundle(bundle));
				if (bundle.redirectSlug) {
					commit(() => setCanonicalRedirect(`/annonces/${bundle.redirectSlug}${window.location.search}${window.location.hash}`));
					return;
				}
				const id = sitData.id;
				const appState = {
					applied: bundle.applied,
					accepted: bundle.accepted
				};
				const isAdmin = bundle.isAdmin;
				let resolvedViewer = "anonymous";
				if (user) if (sitData.user_id === user.id) resolvedViewer = "owner_of_sit";
				else if (isAdmin) resolvedViewer = "admin";
				else {
					const role = user.role;
					if (activeRole === "sitter") resolvedViewer = "gardien";
					else if (role === "owner") resolvedViewer = "proprio";
					else if (role === "both") resolvedViewer = "proprio";
					else resolvedViewer = "gardien";
				}
				if (!active) return;
				commit(() => setViewerType(resolvedViewer));
				if (resolvedViewer === "gardien") {
					if (fiche1Active(isAdmin) && sitData.status === "published" && !hasFiche1KeepParam(location.search)) {
						const invited = await fetchMySitInvitation(id, user.id).then((inv) => !!inv).catch(() => true);
						if (!active) return;
						commit(() => setFiche1Gate({
							applied: appState.applied,
							invited,
							sitId: id
						}));
						return;
					}
					navigate(`/sits/${id}?from=share`, {
						replace: true,
						state: location.state
					});
					return;
				}
				fireSitView(id, resolvedViewer);
			} catch (e) {
				logger.warn("[PublicSitDetail] load failed", {
					sit_param: param,
					error: e?.message
				});
				commit(() => setLoadError("error"));
			} finally {
				commit(() => setLoading(false));
			}
		};
		load();
		return () => {
			active = false;
		};
	}, [
		param,
		user,
		navigate
	]);
	(0, import_react.useEffect)(() => {
		if (!fiche1Gate || access.loading) return;
		if (!fiche1UsesPublicSheet({
			active: true,
			isOwner: false,
			sitStatus: "published",
			hasApplication: fiche1Gate.applied,
			hasInvitation: fiche1Gate.invited,
			canApply: access.canApplyGuards,
			keepParam: false
		})) {
			navigate(`/sits/${fiche1Gate.sitId}?from=share`, {
				replace: true,
				state: location.state
			});
			return;
		}
		if (sitViewFired.current) return;
		sitViewFired.current = true;
		try {
			trackEvent("sit_view", {
				source: "/annonces/:id",
				metadata: {
					sit_id: fiche1Gate.sitId,
					viewer_type: "gardien",
					fiche: "fiche1",
					from: viewFromState(location.state)
				}
			});
		} catch {}
	}, [
		fiche1Gate,
		access.loading,
		access.canApplyGuards
	]);
	if (canonicalRedirect) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LegacyProjetRedirect, {
		target: canonicalRedirect,
		title: "Annonce déplacée",
		description: "Cette annonce est disponible à son adresse actuelle."
	});
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-6xl mx-auto px-4 md:px-6 py-6 md:py-10 space-y-6 animate-pulse",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
				title: "Chargement de l’annonce",
				description: "Chargement de l’annonce Guardiens.",
				noindex: true,
				noCanonical: true,
				ready: false
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-[280px] md:h-[420px] rounded-3xl bg-muted" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 md:grid-cols-4 gap-3",
				children: Array.from({ length: 4 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-24 rounded-2xl bg-muted" }, i))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 lg:grid-cols-3 gap-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-2 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-10 rounded-xl bg-muted" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-40 rounded-2xl bg-muted" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-64 rounded-2xl bg-muted" })
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-48 rounded-2xl bg-muted" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-32 rounded-2xl bg-muted" })]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sr-only",
				children: t("sit_detail.loading")
			})
		]
	});
	if (loadError === "not_found" || !loading && !sit && loadError !== "error") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-2xl mx-auto p-6 md:p-10 text-center space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
				title: "Annonce indisponible",
				description: "Cette annonce n’est plus disponible sur Guardiens.",
				noindex: true,
				noCanonical: true,
				statusCode: 404
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-heading text-2xl font-semibold",
				children: t("sit_detail.not_found_title")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-muted-foreground text-sm",
				children: t("sit_detail.not_found_body")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/",
				className: "inline-flex text-primary text-sm font-medium hover:underline",
				children: t("sit_detail.back_home")
			})
		]
	});
	if (loadError === "error") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-2xl mx-auto p-6 md:p-10 text-center space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
				title: "Annonce momentanément indisponible",
				description: "Cette annonce n’a pas pu être chargée. Vous pouvez réessayer dans un instant.",
				noindex: true,
				noCanonical: true,
				statusCode: 503
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-heading text-2xl font-semibold",
				children: t("sit_detail.error_title")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-muted-foreground text-sm",
				children: t("sit_detail.error_body")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				onClick: () => window.location.reload(),
				className: "inline-flex text-primary text-sm font-medium hover:underline",
				children: t("sit_detail.reload")
			})
		]
	});
	if (!sit) return null;
	const isClosedSit = [
		"confirmed",
		"in_progress",
		"completed",
		"archived"
	].includes(String(sit.status));
	const isPastSit = (() => {
		if (!sit.end_date) return false;
		return isPastDay(sit.end_date);
	})();
	if (sit.status !== "published" && !isClosedSit) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-2xl mx-auto p-6 md:p-10 text-center",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
			title: "Annonce indisponible",
			description: "Cette annonce n’est plus disponible sur Guardiens.",
			noindex: true,
			noCanonical: true,
			statusCode: 404
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-muted-foreground",
			children: t("sit_detail.unavailable")
		})]
	});
	const hideDates = sit.dates_hidden === true;
	const membersOnlyDates = sit.dates_members_only === true;
	const visitorPeriod = membersOnlyDates ? publicPeriodLabel(sit.period_label, sit.duration_days) : null;
	property?.photos;
	const formatDate = (d) => d ? format(calendarDate(d), "d MMMM yyyy", { locale: fr }) : "";
	(sit.environments || []).length > 0 ? sit.environments : property?.environment && property.environment;
	const durationDays = (() => {
		if (!sit.start_date || !sit.end_date) return null;
		const span = daysBetween(sit.start_date, sit.end_date);
		if (span === null || span < 0) return null;
		return Math.max(1, span + 1);
	})();
	const daysUntilStart = (() => {
		if (!sit.start_date) return null;
		return daysFromToday(sit.start_date);
	})();
	const urgencyLabel = (() => {
		if (isClosedSit || isPastSit) return null;
		if (hideDates) return null;
		if (daysUntilStart == null || daysUntilStart < 0) return null;
		if (daysUntilStart === 0) return "Commence aujourd'hui";
		if (daysUntilStart === 1) return "Commence demain";
		if (daysUntilStart <= 14) return `Dans ${daysUntilStart} jours`;
		return null;
	})();
	const naturalDateLabel = (() => {
		if (hideDates) return isPastSit ? "Garde passée" : "Dates non communiquées";
		if (membersOnlyDates) return visitorPeriod ?? "Période communiquée aux membres";
		if (!sit.start_date || !sit.end_date) return "Dates flexibles";
		const base = `Du ${format(calendarDate(sit.start_date), "d MMMM", { locale: fr })} au ${format(calendarDate(sit.end_date), "d MMMM yyyy", { locale: fr })}`;
		return durationDays ? `${base} · ${durationDays} jour${durationDays > 1 ? "s" : ""}` : base;
	})();
	const capitalize = (s) => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
	const petsPitchSummary = (() => {
		if (pets.length === 0) return "leurs animaux";
		if (pets.length === 1) {
			const p = pets[0];
			return `${capitalize(p.name)} (${petSpeciesLabelLower(p.species) ?? "animal"})`;
		}
		const byKind = {};
		pets.forEach((p) => {
			const k = petSpeciesLabelLower(p.species) ?? "animal";
			byKind[k] = (byKind[k] || 0) + 1;
		});
		return Object.entries(byKind).map(([kind, n]) => `${n} ${kind}${n > 1 ? "s" : ""}`).join(" et ");
	})();
	const ownerCountry = (owner?.country)?.trim() || sit?.country?.trim() || "FR";
	const sitCity = (sit?.city)?.trim() || owner?.city?.trim() || owner?.location_label || "";
	const sitDeptCode = ownerCountry === "FR" ? (sit?.departement_code)?.trim() || deptCodeFromPostal(owner?.postal_code) : null;
	const sitRegion = sitDeptCode ? DEPT_NAMES[sitDeptCode] ?? DEPT_NAMES[sitDeptCode.padStart(2, "0")] ?? null : null;
	const cityForTitle = sitCity && ownerCountry && ownerCountry !== "FR" ? `${sitCity} (${ownerCountry})` : sitCity || "France";
	const startFmt = hideDates || !sit.start_date ? "" : format(calendarDate(sit.start_date), "d MMMM", { locale: fr });
	const endFmt = hideDates || !sit.end_date ? "" : format(calendarDate(sit.end_date), "d MMMM yyyy", { locale: fr });
	const datesShort = startFmt && endFmt ? `du ${startFmt} au ${endFmt}` : hideDates ? isPastSit ? "garde passée" : "annonce close" : membersOnlyDates && sit.period_label ? String(sit.period_label) : "dates flexibles";
	const petsSummary = pets.length > 0 ? pets.map((p) => `${p.name} (${petSpeciesLabelLower(p.species) ?? "animal"})`).join(", ") : "animaux à confier";
	const ownerCity = sitCity;
	const truncatedTitle = buildSitTitle(sit.title, ownerCity);
	const propertyDescShort = property?.description ? property.description.length > 80 ? property.description.slice(0, 77) + "…" : property.description : "";
	const datesPart = startFmt && endFmt ? `Du ${startFmt} au ${endFmt}.` : hideDates ? isPastSit ? "Garde terminée." : "Annonce close." : visitorPeriod ? `${visitorPeriod}.` : "Dates flexibles.";
	const cityPart = ownerCity ? `${ownerCity}. ` : "";
	const ogDescription = propertyDescShort ? `${cityPart}${datesPart} ${propertyDescShort} Partagez la confiance entre gens du coin avec Guardiens.` : "Partez l'esprit tranquille avec un gardien à proximité. Guardiens, c'est la confiance entre gens du coin.";
	const truncatedDesc = ogDescription.length > 200 ? ogDescription.slice(0, 197) + "…" : ogDescription;
	const ownerFirstName = publicFirstName(owner?.first_name);
	const seoDescription = `Garde à ${cityForTitle} ${datesShort}. ${petsSummary}. ${ownerFirstName || "Un membre"} cherche un gardien à proximité sur Guardiens. Guardiens est gratuit.`;
	const truncatedSeoDesc = seoDescription.length > 160 ? seoDescription.slice(0, 157) + "…" : seoDescription;
	const sitSeg = sit.slug && sit.slug.trim().length > 0 ? sit.slug : sit.id;
	const canonicalUrl = `https://guardiens.fr/annonces/${sitSeg}`;
	const ogImageUrl = hideDates ? DEFAULT_OG_IMAGE : `https://erhccyqevdyevpyctsjj.supabase.co/functions/v1/og-sit?id=${sit.id}&v=cover-only-20260522`;
	const ogImageAlt = `${sit.title || "Annonce de garde"}, ${cityForTitle}, ${datesShort}`;
	const jsonLd = {
		"@context": "https://schema.org",
		"@type": "Service",
		name: sit.title || `Garde d'animaux, de maison et de jardin à ${cityForTitle}`,
		description: truncatedSeoDesc,
		serviceType: ["House Sitting", "Pet Sitting"],
		provider: {
			"@type": "Person",
			name: ownerFirstName || "Membre Guardiens",
			...owner?.identity_verified && { hasCredential: {
				"@type": "EducationalOccupationalCredential",
				credentialCategory: "Identity Verified",
				recognizedBy: {
					"@type": "Organization",
					name: "Guardiens"
				}
			} }
		},
		...ogImageUrl && { image: ogImageUrl },
		areaServed: {
			"@type": "City",
			name: cityForTitle,
			address: {
				"@type": "PostalAddress",
				addressLocality: sitCity || cityForTitle,
				...sitRegion && { addressRegion: sitRegion },
				addressCountry: ownerCountry || "FR"
			}
		},
		offers: {
			"@type": "Offer",
			price: "0",
			priceCurrency: "EUR",
			description: "Guardiens est gratuit.",
			availability: hideDates ? "https://schema.org/SoldOut" : "https://schema.org/InStock",
			...!hideDates && sit.start_date && { validFrom: sit.start_date },
			...!hideDates && sit.end_date && { validThrough: sit.end_date }
		},
		...owner?.completed_sits_count && owner.completed_sits_count > 0 && { interactionStatistic: {
			"@type": "InteractionCounter",
			interactionType: "https://schema.org/PerformAction",
			userInteractionCount: owner.completed_sits_count,
			name: "Gardes réalisées comme gardien par ce membre"
		} }
	};
	const isIndexable = !isClosedSit && !isSitEndDatePast(sit, parisTodayForIndex()) && isSitRichEnough(sit);
	const handleShare = async () => {
		if (typeof navigator !== "undefined" && typeof navigator.share === "function" && window.top === window.self) try {
			await navigator.share({
				title: truncatedTitle,
				url: canonicalUrl
			});
			return;
		} catch (err) {
			if (err?.name === "AbortError") return;
		}
		try {
			await navigator.clipboard.writeText(canonicalUrl);
			toast.success(t("sit_detail.copied"));
			return;
		} catch {
			try {
				const ta = document.createElement("textarea");
				ta.value = canonicalUrl;
				ta.setAttribute("readonly", "");
				ta.style.position = "fixed";
				ta.style.opacity = "0";
				document.body.appendChild(ta);
				ta.select();
				document.execCommand("copy");
				document.body.removeChild(ta);
				toast.success(t("sit_detail.copied_short"));
			} catch {
				toast.error(t("sit_detail.copy_failed"));
			}
		}
	};
	const handleApply = (opts) => {
		const questions = opts?.questions ?? [];
		try {
			trackEvent("sit_apply_clicked", {
				source: "public_sit_detail",
				metadata: {
					sit_id: sit.id,
					viewer_type: viewerType,
					fiche: fiche1Gate ? "fiche1" : null,
					questions: questions.length
				}
			});
		} catch {}
		setApplyQuestions(questions);
		setApplyOpen(true);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "bg-background",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
				title: truncatedTitle,
				description: truncatedDesc,
				path: `/annonces/${sitSeg}`,
				image: ogImageUrl,
				type: "article",
				canonical: canonicalUrl,
				noindex: !isIndexable,
				extraMeta: [
					{
						attr: "property",
						key: "og:image:alt",
						content: ogImageAlt
					},
					{
						attr: "property",
						key: "og:image:width",
						content: "1200"
					},
					{
						attr: "property",
						key: "og:image:height",
						content: "630"
					},
					{
						attr: "property",
						key: "og:image:type",
						content: "image/png"
					},
					{
						attr: "name",
						key: "twitter:image:alt",
						content: ogImageAlt
					}
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", {
				type: "application/ld+json",
				dangerouslySetInnerHTML: { __html: JSON.stringify(jsonLd) }
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicHeader, { authedVariant: hasSession }),
			isClosedSit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "bg-muted/60 border-b border-border",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "max-w-6xl mx-auto px-4 py-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-foreground",
						children: [
							isPastSit ? t("sit_detail.closed_past_prefix") : t("sit_detail.closed_open_prefix"),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/annonces",
								className: "text-primary font-medium hover:underline",
								children: t("sit_detail.discover_open")
							}),
							"."
						]
					})
				})
			}),
			!hideDates && isStartedOpenSit(sit) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "bg-primary/5 border-b border-primary/15",
				"data-testid": "started-sit-notice",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "max-w-6xl mx-auto px-4 py-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-medium text-foreground",
						children: "Garde déjà commencée, arrivée possible en cours de séjour"
					})
				})
			}),
			viewerType === "owner_of_sit" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "bg-primary/5 border-b border-primary/15",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "max-w-6xl mx-auto px-4 py-2 flex flex-wrap items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs md:text-sm text-foreground/80",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-medium text-foreground",
								children: t("sit_detail.owner_preview")
							}),
							" · ",
							t("sit_detail.owner_preview_desc")
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							variant: "ghost",
							size: "sm",
							className: "h-8 text-xs",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/dashboard",
								className: "inline-flex items-center gap-1.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-3.5 w-3.5" }),
									" ",
									t("sit_detail.dashboard")
								]
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							size: "sm",
							className: "h-8 text-xs",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: `/sits/${sit.id}`,
								className: "inline-flex items-center gap-1.5",
								children: [
									t("sit_detail.manage_listing"),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-3.5 w-3.5" })
								]
							})
						})]
					})]
				})
			}),
			viewerType === "proprio" && user && user.role === "both" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "bg-secondary/30 border-b border-border",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "max-w-6xl mx-auto px-4 py-2 flex flex-wrap items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs md:text-sm text-foreground/80",
						children: [
							t("sit_detail.viewing_as_owner_prefix"),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-medium text-foreground",
								children: t("sit_detail.viewing_as_owner_strong")
							}),
							"."
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						size: "sm",
						variant: "outline",
						className: "h-8 text-xs",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: `/sits/${sit.id}?from=share&view=sitter`,
							className: "inline-flex items-center gap-1.5",
							children: [
								t("sit_detail.view_as_sitter"),
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-3.5 w-3.5" })
							]
						})
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicSitView, {
				sit,
				owner,
				property,
				pets,
				ownerProfile,
				hasHouseGuide,
				avgRating,
				reviewCount,
				latestReviews,
				naturalDateLabel,
				urgencyLabel,
				petsPitchSummary,
				typeLabel: property ? TYPE_LABELS[property.type] ?? null : null,
				envLabel: property?.environment ? ENV_LABELS[property.environment] ?? null : null,
				onShare: handleShare,
				isAuthenticated: !!user,
				hasAccess,
				hasApplied,
				onApply: handleApply,
				isClosed: isClosedSit,
				isPast: isPastSit,
				applicationsFull: liveAppCount !== null && applicationAvailability({
					status: sit.status,
					acceptingApplications: sit.accepting_applications,
					maxApplications: sit.max_applications,
					liveApplications: liveAppCount
				}) === "full"
			}),
			isClosedSit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NearbySitsModule, {
				city: sitCity,
				departementCode: ownerCountry === "FR" ? deptCodeFromPostal(owner?.postal_code) : null,
				excludeId: sit.id
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicFooter, {}),
			!!user && sit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
				fallback: null,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ApplicationModal, {
					open: applyOpen,
					onOpenChange: setApplyOpen,
					sitId: sit.id,
					ownerId: sit.user_id,
					ownerFirstName,
					petNames: pets.map((p) => p.name),
					city: sitCity,
					startDate: formatDate(sit.start_date),
					endDate: formatDate(sit.end_date),
					onSuccess: () => setHasApplied(true),
					questions: applyQuestions,
					returnToStory: !!fiche1Gate
				})
			})
		]
	});
};
//#endregion
export { PublicSitDetail as default };
