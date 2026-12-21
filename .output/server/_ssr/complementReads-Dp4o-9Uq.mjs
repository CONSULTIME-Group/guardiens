import { i as i18n } from "./react-DN1aXhBb.mjs";
import { n as getCountryName } from "./countries-C8eZLPvL.mjs";
import { r as reportError } from "./errorLogger-Da5MGSie.mjs";
import { t as normalizeAnimalTypes } from "./sitterDistinctLine-Bk0sLwyl.mjs";
import { c as travelZoneLabels } from "./travelZones-0zOOsyxn.mjs";
import { n as groupSitterSkills } from "./sitterSkillGroups-BwFHSpcL.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/complementReads-Dp4o-9Uq.js
i18n.addResourceBundle("fr", "common", JSON.parse("{\"search_results\":{\"searching\":\"Recherche…\",\"refreshing\":\"Recherche en cours\",\"count_available_near_one\":\"{{count}} annonce disponible près de vous\",\"count_available_near_other\":\"{{count}} annonces disponibles près de vous\",\"count_available_fr_one\":\"{{count}} annonce disponible en France\",\"count_available_fr_other\":\"{{count}} annonces disponibles en France\",\"count_france_nearest_one\":\"La plus proche à {{km}} km. {{count}} garde ouverte en France.\",\"count_france_nearest_other\":\"La plus proche à {{km}} km. {{count}} gardes ouvertes en France.\",\"band_near\":\"À moins de 30 km\",\"band_mid\":\"De 30 à 100 km\",\"band_far\":\"Au-delà de 100 km\",\"band_all_one\":\"Toutes ({{count}})\",\"band_all_other\":\"Toutes ({{count}})\",\"band_filter_label\":\"Filtrer par distance\",\"count_available_dept_one\":\"{{count}} annonce disponible dans le département\",\"count_available_dept_other\":\"{{count}} annonces disponibles dans le département\",\"count_available_region_one\":\"{{count}} annonce disponible dans la région\",\"count_available_region_other\":\"{{count}} annonces disponibles dans la région\",\"count_members_one\":\"{{count}} membre disponible\",\"count_members_other\":\"{{count}} membres disponibles\",\"count_demo_one\":\"{{count}} exemple ci-dessous, en attendant de vraies annonces\",\"count_demo_other\":\"{{count}} exemples ci-dessous, en attendant de vraies annonces\",\"count_none_city\":\"Aucune annonce ouverte près de {{city}}\",\"count_none\":\"Aucune annonce ouverte sur ce périmètre\",\"count_calm_radius\":\"Votre rayon de {{radius}} km est calme aujourd'hui. La plus proche à {{km}} km.\",\"sort_label\":\"Trier :\",\"sort_closest\":\"Plus proches\",\"sort_recent\":\"Plus récentes\",\"sort_rating\":\"Mieux notées\",\"sort_rating_sitters\":\"Mieux notés\",\"sort_experience\":\"Plus expérimentés\",\"sort_affinity\":\"Meilleure affinité\",\"view_grid\":\"Vue grille\",\"view_map\":\"Vue carte\",\"view_grid_label\":\"Grille\",\"view_split_label\":\"Liste et carte\",\"group_available\":\"Annonces disponibles\",\"group_past\":\"Annonces passées ou attribuées\",\"group_past_sub\":\"Signal d'activité dans la zone, non actionnables\",\"load_more_one\":\"Voir plus d'annonces ({{count}} restante)\",\"load_more_other\":\"Voir plus d'annonces ({{count}} restantes)\",\"intl_link_nocount\":\"Vous cherchez à l'étranger ? Voir les annonces hors France\",\"intl_link_one\":\"Vous cherchez à l'étranger ? Voir {{count}} annonce hors France\",\"intl_link_other\":\"Vous cherchez à l'étranger ? Voir les {{count}} annonces hors France\",\"intl_link_aria_one\":\"Voir {{count}} annonce hors France\",\"intl_link_aria_other\":\"Voir les {{count}} annonces hors France\",\"map_loading\":\"Chargement de la carte…\",\"sitters_searching\":\"Recherche en cours…\",\"sitters_found_one\":\"{{count}} gardien trouvé\",\"sitters_found_other\":\"{{count}} gardiens trouvés\",\"sitters_hint_affinity\":\"Classés par affinité avec votre foyer, les gardiens d'urgence d'abord.\",\"sitters_hint_rating\":\"Classés par note, les gardiens d'urgence d'abord.\",\"sitters_hint_experience\":\"Classés par expérience, les gardiens d'urgence d'abord.\",\"sitters_hint_closest\":\"Classés du plus proche au plus loin, les gardiens d'urgence d'abord.\",\"reset_short\":\"Réinit.\",\"expand_zone\":\"Élargir à {{zone}}\",\"expand_zone_count_one\":\"{{count}} gardien disponible.\",\"expand_zone_count_other\":\"{{count}} gardiens disponibles.\"}}"), true, true);
/**
* Faits affichés sur les cartes (lot L4). Logique pure, aucune donnée inventée :
* un fait absent est omis, jamais remplacé par une formulation générique.
*/
var fmt = (n) => n.toFixed(1).replace(".", ",");
/** Note /5 sur le nombre d'AVIS publiés, gardes réalisées à part. */
function ratingSummary(avg, reviewCount, sits) {
	const parts = [];
	if (avg != null && Number.isFinite(avg) && reviewCount > 0) parts.push(`${fmt(avg)}/5 sur ${reviewCount} avis`);
	if (sits > 0) parts.push(`${sits} garde${sits > 1 ? "s réalisées" : " réalisée"}`);
	return parts.length ? parts.join(" · ") : null;
}
/** Citation réelle de la bio, coupée proprement sur un mot. */
function cardQuote(bio, max = 120) {
	const t = (bio ?? "").replace(/\s+/g, " ").trim();
	if (!t) return null;
	const m = t.match(/^[^.!?…]+[.!?…]/);
	const first = (m ? m[0] : t).trim();
	if (first.length <= max) return first;
	const cut = first.slice(0, max + 1);
	const sp = cut.lastIndexOf(" ");
	return `${(sp > max * .5 ? cut.slice(0, sp) : first.slice(0, max)).replace(/[\s,;:.]+$/, "")}…`;
}
/** Animaux en libellés français, dédoublonnés. */
function cardAnimals(types) {
	return [...new Set(normalizeAnimalTypes(types))];
}
/** 1 ou 2 savoir-faire réels (gouaches existantes), jamais une offre d'entraide. */
function cardSkillGroups(input) {
	const { groups } = groupSitterSkills({
		animalTypes: input.animalTypes ?? [],
		competences: input.competences ?? [],
		specialSkills: input.specialSkills ?? []
	});
	return groups.filter((g) => !input.exclude?.has(g.label.toLowerCase())).slice(0, 2);
}
/** Mobilité déclarée, et pays affiché hors France. */
function cardPlaceFacts(country, zones) {
	const cc = (country ?? "").toUpperCase();
	const labels = travelZoneLabels(zones, cc || null);
	return {
		countryLabel: cc && cc !== "FR" ? getCountryName(cc) : null,
		mobility: labels.length ? `Se déplace : ${labels.slice(0, 2).join(", ")}` : null
	};
}
/** Une annonce a une photo publique : couverture de l'annonce, du logement ou galerie. */
function sitHasPhotos(s) {
	return !!(s?.cover_photo_url || s?.property?.cover_photo_url || Array.isArray(s?.property?.photos) && s.property.photos.length > 0 || s?.ownerGalleryFirstPhoto);
}
/**
* Lots BAS1 et BAS2 (16/11/2026) : lectures de complément d'une liste
* (photos, avis, animaux, écussons, fiches des auteurs) qui ne bloquent
* jamais la liste.
*
* Seule la lecture principale d'une liste peut afficher une erreur. Une
* source de complément en erreur est traitée comme vide (pas de photo, pas
* de note, etc.), la liste s'affiche, et l'erreur part une seule fois par
* chargement dans le journal des erreurs avec la source en contexte, sans
* message à l'écran.
*/
/**
* Rassemble chaque source, donnée en un résultat ou en lots ; une source
* dont un lot échoue reste vide en entier. L'ordre des sources en erreur
* suit l'ordre des clés.
*/
function settleComplements(results) {
	const rows = {};
	const failed = [];
	for (const source of Object.keys(results)) {
		const raw = results[source];
		const chunks = Array.isArray(raw) ? raw : raw ? [raw] : [];
		const broken = chunks.find((r) => r?.error);
		if (broken) {
			rows[source] = [];
			failed.push({
				source,
				error: broken.error
			});
		} else rows[source] = chunks.flatMap((r) => Array.isArray(r?.data) ? r.data : []);
	}
	return {
		rows,
		failed
	};
}
function complementErrorMessage(error) {
	if (error instanceof Error) return error.message;
	if (error && typeof error === "object" && "message" in error) return String(error.message);
	return String(error);
}
/** Une seule trace par chargement, avec les sources en erreur en contexte. */
function reportComplementFailures(component, failed, report = reportError) {
	if (failed.length === 0) return;
	const sources = failed.map((f) => f.source);
	const first = failed[0];
	report(/* @__PURE__ */ new Error(`Compléments indisponibles pour ${component} (${sources.join(", ")}) : ${complementErrorMessage(first.error)}`), {
		component,
		source: first.source,
		sources,
		messages: failed.map((f) => ({
			source: f.source,
			message: complementErrorMessage(f.error)
		}))
	}, { fingerprintKey: `${component}-complements:${sources.join(",")}` });
}
//#endregion
export { complementErrorMessage as a, settleComplements as c, cardSkillGroups as i, sitHasPhotos as l, cardPlaceFacts as n, ratingSummary as o, cardQuote as r, reportComplementFailures as s, cardAnimals as t };
