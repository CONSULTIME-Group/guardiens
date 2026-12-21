import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { a as useLocation$1, r as Navigate, s as useParams$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as ArrowRight } from "../_libs/lucide-react6.mjs";
import { t as BadgeCheck } from "../_libs/lucide-react10.mjs";
import { t as Building2 } from "../_libs/lucide-react20.mjs";
import { t as CircleCheck } from "../_libs/lucide-react38.mjs";
import { t as Compass } from "../_libs/lucide-react49.mjs";
import { t as Footprints } from "../_libs/lucide-react68.mjs";
import { t as Heart } from "../_libs/lucide-react81.mjs";
import { t as House } from "../_libs/lucide-react84.mjs";
import { t as MapPin } from "../_libs/lucide-react106.mjs";
import { t as MessageCircle } from "../_libs/lucide-react112.mjs";
import { t as Mountain } from "../_libs/lucide-react118.mjs";
import { t as Plus } from "../_libs/lucide-react124.mjs";
import { t as Scale } from "../_libs/lucide-react131.mjs";
import { t as Search } from "../_libs/lucide-react133.mjs";
import { t as ShieldCheck } from "../_libs/lucide-react139.mjs";
import { n as ShoppingBag, t as Siren } from "../_libs/lucide-react142.mjs";
import { t as Stethoscope } from "../_libs/lucide-react147.mjs";
import { t as Trees } from "../_libs/lucide-react154.mjs";
import { t as Users } from "../_libs/lucide-react161.mjs";
import { t as X } from "../_libs/lucide-react167.mjs";
import { n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { t as Skeleton } from "./skeleton-DiZLvPFt.mjs";
import { t as PageBreadcrumb } from "./PageBreadcrumb-C5YFlIe1.mjs";
import { t as Badge } from "./badge-BkDxt5Of.mjs";
import { i as AccordionTrigger, n as AccordionContent, r as AccordionItem, t as Accordion } from "./accordion-CgKXgs2i.mjs";
import { t as getNearbyCities } from "./geo-nnMrLDGW.mjs";
import { r as slugify } from "./normalize-CXBXcD-i.mjs";
import { t as avatarImageUrl } from "./storageImage-nyidlxFN.mjs";
import { n as cityOf, t as cityAt } from "./cityGrammar-DHrE2JMj.mjs";
import { n as publicFirstName } from "./displayName-Cn8PBXP8.mjs";
import { n as postalMatchesDepartment } from "./postalDepartment-FRyuJImT.mjs";
import { t as getOptimizedImageUrl } from "./imageOptim-C27gM3Ui.mjs";
import { t as PublicLoadError } from "./ErrorPage-D1Mhq6bh.mjs";
import { a as walksPending, i as useCityWalks, n as NearbyWalksBlock } from "./GuideWalksBlock-D2OW2kKm.mjs";
import { r as interpolatePlaceholders } from "./contentPlaceholders-CMeAO4IH.mjs";
import { t as g } from "../_libs/marked.mjs";
import { at as sanitizeHtml, k as LEGAL_HOME_OWNER_ARTICLE_SLUG } from "./ArticleRenderer-YlwGpx8z.mjs";
import NotFound from "./NotFound-aIkpHi4m.mjs";
import { t as useContentStats } from "./useContentStats-B4jCHT2o.mjs";
import { t as buildOgImageUrl } from "./ogImage-CQ_9zFpp.mjs";
import { t as MarkdownBody } from "./MarkdownBody-CvXTEDh9.mjs";
import { t as useAlmaCulturalFact } from "./useAlmaCulturalFact-BC0ygLhc.mjs";
import { i as ownerPublishHref } from "./almaVisitorSearch-CKx91u0X.mjs";
import { t as TrustHaloAvatar } from "./TrustHaloAvatar-omrtnQEd.mjs";
import { t as CITIES } from "./cities-Da6pwi49.mjs";
import { a as V2_REDUNDANT_SECTION, c as pilotIntro, d as trimCityEditorial, f as useDepartmentPageExists, i as HouseSittingGuideInsert, l as pilotProofLine, o as isCityV2Active, r as GUIDE_OVERRIDES, s as pilotFaq, u as resolveCityV2 } from "./useDepartmentPageExists-5ZxZwNbp.mjs";
import { t as departmentIn } from "./departmentGrammar-2pKaQZP9.mjs";
import { a as coinPending, o as useCoinStats, t as CoinCarnet } from "./useKeysCoin-BD8G4Yix.mjs";
import { t as DepartmentAssociations } from "./DepartmentAssociations-Dj0dMGiX.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/CityPage-DnT_R0u-.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot perf 14 (26/10/2026) : ligne seo_city_pages d'une page ville lue dès le
* HTML (scripts/vite-plugin-listings-prefetch.mjs, cityPrefetchScript),
* reprise une seule fois par CityPage. undefined = rien d'utilisable (absente,
* autre adresse, trop ancienne, erreur) : la page lit alors comme avant ;
* { row: null } = aucune page publiée pour ce slug, comme un maybeSingle vide.
*/
var GLOBAL = "__GUARDIENS_CITY__";
async function takeCityPrefetch(slug) {
	if (typeof window === "undefined" || !slug) return void 0;
	const w = window;
	const slot = w[GLOBAL];
	if (!slot) return void 0;
	w[GLOBAL] = null;
	if (slot.slug !== slug || typeof slot.at !== "number" || Date.now() - slot.at > 6e4) return void 0;
	try {
		const v = await slot.p;
		if (!v || typeof v !== "object" || !("row" in v)) return void 0;
		const row = v.row;
		if (row !== null && (typeof row !== "object" || Array.isArray(row))) return void 0;
		return { row };
	} catch {
		return;
	}
}
/**
* Lot perf 14 (26/10/2026) : les photos des pages ville viennent de Wikimedia
* Commons, en original (souvent plusieurs Mo) ou en vignette de 3 840 px. On
* sert la vignette standard de 960 px (palier admis par Wikimedia), assez pour
* un cadre de 1 024 px de large au plus. Toute autre adresse est rendue telle
* quelle ; une vignette déjà plus petite que 960 px n'est jamais agrandie.
*/
var UPLOAD$1 = /^https:\/\/upload\.wikimedia\.org\/wikipedia\/(commons|[a-z]{2,3})\//;
function wikimediaThumb(url, width = 960) {
	if (!url) return "";
	const m = url.match(UPLOAD$1);
	if (!m || url.includes("?")) return url;
	const base = m[0];
	const rest = url.slice(base.length);
	const thumb = rest.match(/^thumb\/([0-9a-f])\/([0-9a-f]{2})\/([^/]+)\/(lang[a-z-]+-)?(\d+)px-([^/]+)$/);
	if (thumb) {
		const [, a, ab, name, lang = "", px, tail] = thumb;
		if (Number(px) <= width) return url;
		return `${base}thumb/${a}/${ab}/${name}/${lang}${width}px-${tail}`;
	}
	const orig = rest.match(/^([0-9a-f])\/([0-9a-f]{2})\/([^/]+\.(?:jpe?g|png|webp))$/i);
	if (orig) {
		const [, a, ab, name] = orig;
		return `${base}thumb/${a}/${ab}/${name}/${width}px-${name}`;
	}
	return url;
}
/**
* Crédit des photos Wikimedia Commons des pages ville (20/12/2026). Les licences Creative
* Commons demandent de citer l'auteur et la licence : la fiche Commons de l'image les donne,
* le crédit y renvoie. Quand l'auteur et la licence sont connus ici, ils sont écrits en clair.
*/
var UPLOAD = /^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/(?:thumb\/)?[0-9a-f]\/[0-9a-f]{2}\/([^/?]+)/;
/** Auteur et licence connus, par nom de fichier Commons (décodé). */
var KNOWN_CREDITS = { "01._Panorama_de_Lyon_pris_depuis_le_toit_de_la_Basilique_de_Fourvière.jpg": "Otourly, CC BY-SA 3.0" };
function wikimediaCredit(url) {
	if (!url) return null;
	const m = url.match(UPLOAD);
	if (!m) return null;
	let name = m[1];
	try {
		name = decodeURIComponent(name);
	} catch {}
	const known = KNOWN_CREDITS[name];
	return {
		href: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(name)}`,
		label: known ? `${known}, Wikimedia Commons` : "Wikimedia Commons"
	};
}
/** Ligne de crédit sous la photo d'une page ville, quand elle vient de Wikimedia Commons. */
function CityPhotoCredit({ url, className = "" }) {
	const credit = wikimediaCredit(url);
	if (!credit) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: `mt-1.5 text-right text-xs text-muted-foreground ${className}`,
		children: [
			"Photo :",
			" ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: credit.href,
				target: "_blank",
				rel: "noopener noreferrer nofollow",
				className: "underline underline-offset-2",
				children: credit.label
			})
		]
	});
}
function useCityStats(departmentCode, cityName) {
	const [stats, setStats] = (0, import_react.useState)({
		guardiansCount: 0,
		activeListings: 0,
		loading: true
	});
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		async function fetchStats() {
			try {
				const { count: sitterCount } = await supabase.from("public_profiles").select("id", {
					count: "exact",
					head: true
				}).in("role", ["sitter", "both"]).ilike("city", `%${cityName}%`);
				const { count: sitCount } = await supabase.from("sits").select("id", {
					count: "exact",
					head: true
				}).eq("status", "published").ilike("city", `%${cityName}%`);
				if (!cancelled) setStats({
					guardiansCount: sitterCount || 0,
					activeListings: sitCount || 0,
					loading: false
				});
			} catch {
				if (!cancelled) setStats({
					guardiansCount: 0,
					activeListings: 0,
					loading: false
				});
			}
		}
		fetchStats();
		return () => {
			cancelled = true;
		};
	}, [departmentCode, cityName]);
	return stats;
}
/** Villes refondues le 01/10/2026 : rendu et FAQ propres, liste fermée. */
var REVISED_CITY_SLUGS = /* @__PURE__ */ new Set([
	"lyon",
	"annecy",
	"grenoble"
]);
var cityContent = {
	annecy: {
		heroAlt: "Le lac d'Annecy et les montagnes qui l'entourent",
		subtitle: "Un gardien séjourne chez vous pendant votre absence et veille sur votre logement, votre jardin et vos animaux. La garde n'est pas rémunérée sur Guardiens, et tout se convient avec lui avant le départ.",
		articleSections: [
			{
				id: "en-bref",
				title: "Organiser une garde à domicile à Annecy",
				content: `Faire garder sa maison à Annecy, c'est confier son logement à une personne qui y séjourne et s'occupe de ce qui compte pour vous : animaux, plantes, courrier, chauffage. Sur Guardiens, vous publiez une annonce, des gardiens postulent, vous échangez avec eux, vous pouvez les rencontrer, puis vous choisissez. Le gardien n'est pas payé pour la garde ; il est hébergé chez vous. Les frais éventuels (courses, nourriture des animaux, transport) se décident à part, par écrit.

Aucun délai de réponse n'est garanti : le nombre de candidatures dépend de vos dates, de la saison et de votre secteur. L'été, l'agglomération attire beaucoup de monde ; une annonce publiée tôt laisse le temps d'échanger sereinement. [Comprendre le house-sitting en détail](/actualites/c-est-quoi-le-house-sitting).`
			},
			{
				id: "a-convenir",
				title: "Ce qu'il faut convenir avant de partir",
				content: `- **Présence réelle** : combien de temps le gardien peut s'absenter dans la journée, et si votre animal supporte la solitude. Une garde n'est pas une présence 24h/24.
- **Expérience attendue** : chien qui tire en laisse, chat âgé, traitement à donner. Dites-le dans l'annonce, puis vérifiez en échangeant.
- **Remise des clés** : en main propre lors d'une rencontre, ou selon une solution que vous maîtrisez. Prévoyez un double chez une personne relais.
- **Frais** : qui paie la nourriture des animaux, une éventuelle consultation vétérinaire, le bois ou le chauffage. Mieux vaut l'écrire que le supposer.
- **Personne relais et vétérinaire** : un contact du coin joignable, et les coordonnées de votre vétérinaire habituel.
- **Hiver** : en altitude ou en zone exposée, consignes précises sur le chauffage, la mise hors gel et le déneigement des accès.`
			},
			{
				id: "sorties-chien",
				title: "Sorties avec un chien : les règles locales à transmettre",
				content: `Votre gardien découvre peut-être le secteur. Quelques repères à lui transmettre, à partir de sources officielles :

- L'Office de tourisme du lac rappelle qu'en ville, en balade comme en randonnée, **les chiens doivent être tenus en laisse**, et que **les plages autour du lac n'autorisent pas les chiens** ([Lac Annecy Tourisme](https://www.lac-annecy.com/idees-de-sejour/que-faire-au-lac-d-annecy-avec-un-chien/)).
- Un arrêté municipal de 2025 autorise la promenade sans laisse sur quelques sites précis (dont une portion de la promenade du Thiou), **sauf du 15 avril au 30 juin**, période où la laisse est obligatoire partout dans les espaces naturels ([arrêté CN-2025-281](https://www.annecy.fr/fileadmin/mediatheque_annecy/Actes_administratifs/Arretes-municipaux/2025/2025_juillet/CN_2025_281.pdf)).
- Certains parcs ferment leurs portes aux animaux : le règlement du parc du Haras les interdit, même tenus en laisse, sauf chiens guides ([arrêté CN-2026-564](https://www.annecy.fr/api/fileadmin/mediatheque_annecy/Ma_ville/Grands_projets/CN_2026_564.pdf)).

Les panneaux à l'entrée de chaque lieu restent la référence. Le [guide des sorties avec un chien à Annecy](/guides/annecy) rassemble les lieux et les règles vérifiées, et l'article [parcs et balades avec un chien à Annecy](/actualites/parcs-balades-chiens-annecy-guide) donne d'autres idées.`
			},
			{
				id: "chez-vous",
				title: "Ce que la garde à domicile change pour vos animaux",
				content: `- **Leurs repères** : votre animal garde sa maison, son panier, ses horaires et ses promenades habituelles.
- **Une présence** : le gardien séjourne chez vous, selon ce que vous convenez dans l'accord de garde (présence, absences dans la journée).
- **Une maison habitée** : courrier relevé, plantes arrosées, volets ouverts.
- **Un échange** : le gardien est logé, la garde se fait en temps et en services, et Guardiens est gratuit. Les frais du quotidien (nourriture, litière) se conviennent entre vous.
- **Une personne relais** : votre vétérinaire habituel et une personne joignable du coin, notés dans le guide de la maison.

Chaque animal a ses besoins : un chien très anxieux ou un animal qui demande des soins peut justifier un avis vétérinaire avant la garde.`
			},
			{
				id: "urgence",
				title: "En cas d'imprévu",
				content: `Notez dans l'accord le vétérinaire habituel, une clinique de garde et une personne relais. Pour les adresses de garde vétérinaire du département, consultez [vétérinaires d'urgence à Annecy et en Haute-Savoie](/actualites/veterinaire-urgence-annecy-haute-savoie), en vérifiant les horaires par téléphone. Le réseau de gardiens d'urgence de Guardiens n'est pas encore activé : prévoyez votre propre solution de secours. [Gérer un imprévu pendant une garde](/actualites/gerer-imprevu-pendant-garde).`
			}
		],
		faq: [
			{
				q: "Comment trouver un gardien à Annecy ?",
				a: "Publiez une annonce décrivant votre logement, vos animaux et vos dates. Les gardiens intéressés postulent ; vous lisez leur profil et leurs avis, échangez par messagerie et pouvez les rencontrer avant de choisir. Aucun délai de réponse n'est garanti."
			},
			{
				q: "Le gardien est-il payé ?",
				a: "Non, la garde n'est pas rémunérée sur Guardiens : le gardien est hébergé chez vous. Les frais éventuels, comme la nourriture des animaux ou une consultation vétérinaire, se conviennent à l'avance. Les tarifs de la plateforme sont détaillés sur la page Tarifs."
			},
			{
				q: "Mon chien peut-il être promené sans laisse à Annecy ?",
				a: "En règle générale, non : la laisse est demandée en ville et en balade, et les plages du lac n'acceptent pas les chiens. Un arrêté municipal prévoit quelques sites sans laisse, sauf du 15 avril au 30 juin. Suivez toujours les panneaux sur place."
			},
			{
				q: "Le gardien sera-t-il présent en permanence ?",
				a: "Pas forcément. Le temps de présence et les absences possibles dans la journée se décident entre vous avant la garde, en fonction des besoins de vos animaux."
			},
			{
				q: "Que prévoir pour une garde en hiver ?",
				a: "Des consignes écrites sur le chauffage, la mise hors gel et l'accès au logement par temps de neige, ainsi que le numéro d'un chauffagiste ou d'une personne relais."
			},
			{
				q: "Que se passe-t-il si le gardien annule ?",
				a: "Prévenez-vous mutuellement au plus tôt et gardez une solution de secours personnelle. Le réseau de gardiens d'urgence de Guardiens n'est pas encore activé."
			}
		],
		pois: [],
		nearbyTowns: [
			"Annecy-le-Vieux",
			"Seynod",
			"Cran-Gevrier",
			"Meythet",
			"Pringy",
			"Argonay",
			"Veyrier-du-Lac",
			"Talloires",
			"Thônes",
			"La Clusaz"
		]
	},
	lyon: {
		heroAlt: "Vue de Lyon depuis la colline de Fourvière",
		subtitle: "Un gardien séjourne chez vous pendant votre absence et veille sur votre logement, votre chien ou votre chat. La garde n'est pas rémunérée sur Guardiens ; présence, clés et frais se conviennent avant le départ.",
		articleSections: [
			{
				id: "en-bref",
				title: "Faire garder son chien, son chat et son logement à Lyon",
				content: `À Lyon, le house-sitting permet de laisser votre animal chez lui, dans ses repères, pendant qu'une personne séjourne dans votre logement. Sur Guardiens, vous publiez une annonce, des gardiens postulent, vous échangez, vous pouvez les rencontrer, puis vous décidez. Le gardien n'est pas rémunéré pour la garde ; il est hébergé. Les frais éventuels (nourriture des animaux, transport, soins) se décident à part.

Le nombre de candidatures dépend de vos dates, de votre quartier et de la période ; aucun délai n'est garanti. Pour les vacances scolaires, publiez tôt. [Comprendre le house-sitting en détail](/actualites/c-est-quoi-le-house-sitting).`
			},
			{
				id: "a-convenir",
				title: "Ce qu'il faut convenir avant de partir",
				content: `- **Présence** : combien d'heures votre animal peut rester seul, et si le gardien télétravaille ou s'absente en journée.
- **Logement en ville** : étage sans ascenseur, interphone, local à vélos, règles de copropriété, voisinage sensible aux aboiements.
- **Clés et badges** : remise en main propre, badge de parking ou de résidence, double chez une personne relais.
- **Expérience** : chien réactif, chat qui sort, traitement à donner. Parlez-en franchement avec le gardien, et rencontrez-le si vous le souhaitez.
- **Frais** : nourriture, litière, éventuelle consultation vétérinaire : qui avance, qui rembourse.
- **Chaleur** : en été, horaires de sortie tôt le matin et tard le soir, volets, eau à disposition.

[Préparer sa maison avant une garde](/actualites/preparer-maison-avant-garde) détaille la check-list.`
			},
			{
				id: "sorties-chien",
				title: "Sorties avec un chien à Lyon : repères à transmettre",
				content: `- Sur les berges du Rhône, comme partout en ville, **les chiens doivent être tenus en laisse** ; des espaces canins de liberté et des espaces sanitaires existent sur les quais hauts ([ONLYLYON Tourisme, berges du Rhône](https://www.visiterlyon.com/sortir/parcs-jardins-et-lieux-de-balade/les-berges-du-rhone)).
- La Ville a aménagé des aires canines, notamment au parc de la Tête d'Or (près du vélodrome) et au parc Blandan ; de nombreux parcs acceptent les chiens en laisse ([Lyon avec un chien, ONLYLYON Tourisme](https://www.visiterlyon.com/lyon-pratique/bons-plans/lyon-avec-un-chien)).
- Autour de Lyon, le parc de la Feyssine et le Grand Parc de Miribel-Jonage accueillent les chiens tenus en laisse (même source).
- Dans les transports en commun, un petit chien voyage dans un panier ; pour un grand chien, vérifiez les conditions auprès du réseau TCL avant le trajet.

Les panneaux d'entrée de chaque parc font foi. Pour aller plus loin : le [guide des sorties avec un chien à Lyon](/guides/lyon) et l'article [parcs et balades avec un chien à Lyon](/actualites/parcs-chiens-lyon-guide-complet).`
			},
			{
				id: "chez-vous",
				title: "Ce que la garde à domicile change pour vos animaux",
				content: `- **Leurs repères** : votre animal garde sa maison, son panier, ses horaires et ses promenades habituelles.
- **Une présence** : le gardien séjourne chez vous, selon ce que vous convenez dans l'accord de garde (présence, absences dans la journée).
- **Une maison habitée** : courrier relevé, plantes arrosées, volets ouverts.
- **Un échange** : le gardien est logé, la garde se fait en temps et en services, et Guardiens est gratuit. Les frais du quotidien (nourriture, litière) se conviennent entre vous.
- **Une personne relais** : votre vétérinaire habituel et une personne joignable du coin, notés dans le guide de la maison.

[Où faire garder son chien à Lyon pendant les vacances](/actualites/ou-faire-garder-chien-lyon-vacances) et [garde de chat à domicile à Lyon](/actualites/garde-chat-domicile-lyon) détaillent l'organisation.`
			},
			{
				id: "urgence",
				title: "En cas d'imprévu",
				content: `Écrivez dans l'accord le nom de votre vétérinaire, une clinique de garde et une personne relais joignable. Les cliniques de garde de l'agglomération sont listées dans [vétérinaires d'urgence à Lyon](/actualites/veterinaire-urgence-lyon-guide) ; vérifiez leurs horaires par téléphone avant le départ. Le réseau de gardiens d'urgence de Guardiens n'est pas encore activé : gardez une solution de secours personnelle. [Gérer un imprévu pendant une garde](/actualites/gerer-imprevu-pendant-garde).`
			}
		],
		faq: [
			{
				q: "Comment trouver un gardien pour mon chien ou mon chat à Lyon ?",
				a: "Publiez une annonce avec vos animaux, vos dates et votre quartier. Les gardiens intéressés postulent ; vous lisez leur profil et leurs avis, échangez par messagerie et pouvez les rencontrer avant de confirmer. Aucun délai de réponse n'est garanti."
			},
			{
				q: "Le gardien est-il payé ?",
				a: "Non, la garde n'est pas rémunérée sur Guardiens : le gardien est hébergé chez vous. Les frais éventuels se conviennent à l'avance, par écrit. Les tarifs de la plateforme sont détaillés sur la page Tarifs."
			},
			{
				q: "Mon chien peut-il être promené sans laisse à Lyon ?",
				a: "La laisse est la règle en ville, y compris sur les berges du Rhône. Des espaces canins de liberté et des aires canines existent, par exemple au parc de la Tête d'Or et au parc Blandan. Suivez les panneaux sur place."
			},
			{
				q: "Le gardien sera-t-il là toute la journée ?",
				a: "Pas forcément. Les absences possibles dans la journée et le rythme des sorties se décident entre vous avant la garde."
			},
			{
				q: "Comment se passe la remise des clés ?",
				a: "Le plus souvent en main propre, lors d'une rencontre ou le jour du départ. Pensez aux badges de résidence et à un double confié à une personne relais."
			},
			{
				q: "Que se passe-t-il si le gardien annule ?",
				a: "Prévenez-vous mutuellement au plus tôt et prévoyez une solution de secours personnelle. Le réseau de gardiens d'urgence de Guardiens n'est pas encore activé."
			}
		],
		pois: [],
		nearbyTowns: [
			"Villeurbanne",
			"Caluire-et-Cuire",
			"Vénissieux",
			"Bron",
			"Écully",
			"Tassin-la-Demi-Lune",
			"Oullins",
			"Sainte-Foy-lès-Lyon"
		]
	},
	grenoble: {
		heroAlt: "Grenoble et les massifs qui l'entourent",
		subtitle: "Un gardien séjourne chez vous pendant votre absence et veille sur votre logement et vos animaux. La garde n'est pas rémunérée sur Guardiens ; présence, clés et frais se conviennent avant le départ.",
		articleSections: [
			{
				id: "en-bref",
				title: "Organiser une garde à domicile à Grenoble",
				content: `À Grenoble, beaucoup de logements sont des appartements en ville, d'autres des maisons sur les coteaux ou au pied des massifs. Dans les deux cas, le principe est le même : une personne séjourne chez vous et veille sur le logement et les animaux. Sur Guardiens, vous publiez une annonce, des gardiens postulent, vous échangez, vous pouvez les rencontrer, puis vous choisissez. Le gardien n'est pas rémunéré pour la garde ; les frais éventuels se décident à part.

Aucun délai de réponse n'est garanti, il dépend de vos dates et de votre secteur. [Comprendre le house-sitting en détail](/actualites/c-est-quoi-le-house-sitting).`
			},
			{
				id: "a-convenir",
				title: "Ce qu'il faut convenir avant de partir",
				content: `- **Présence** : temps de présence attendu, absences possibles en journée (randonnée, travail), besoins de l'animal.
- **Pollution et chaleur** : en cas d'épisode de pollution ou de forte chaleur, quels horaires et quelle durée de sortie vous souhaitez.
- **Accès au logement** : clés, badge, stationnement, et pour une maison en pente, accès par temps de neige.
- **Expérience** : chien réactif, chat âgé, traitement. Dites-le dans l'annonce et parlez-en avec le gardien.
- **Frais** : nourriture, litière, soins éventuels : qui avance, qui rembourse.
- **Relais** : une personne joignable du coin et votre vétérinaire habituel.`
			},
			{
				id: "sorties-chien",
				title: "Sorties avec un chien : les règles de la Ville",
				content: `Grenoble distingue trois types de zones dans ses parcs ([zonage des parcs, Ville de Grenoble](https://www.grenoble.fr/1039-zonage-des-parcs.htm)) :

- **Zones en laisse** : c'est la règle générale en ville.
- **Zones de liberté** : depuis l'été 2025, des secteurs signalés de plusieurs parcs (dont le parc Paul-Mistral, le jardin Hoche ou le parc Vallier-Catane) permettent la promenade sans laisse, sous conditions de contrôle du chien ([le chien dans la ville](https://www.grenoble.fr/804-le-chien-dans-la-ville.htm)).
- **Zones interdites** : notamment autour des aires de jeux, et certains jardins entiers listés par le règlement, comme le Jardin des Plantes ([règlement des espaces verts](https://www.grenoble.fr/803-reglement-des-espaces-verts.htm)).

Dans les bus et tramways, la Ville indique que les chiens voyagent portés, ou tenus en laisse et muselés. La signalétique sur place reste la référence. Pour d'autres idées : [parcs et balades avec un chien à Grenoble](/actualites/parcs-balades-chiens-grenoble-guide).`
			},
			{
				id: "chez-vous",
				title: "Ce que la garde à domicile change pour vos animaux",
				content: `- **Leurs repères** : votre animal garde sa maison, son panier, ses horaires et ses promenades habituelles.
- **Une présence** : le gardien séjourne chez vous, selon ce que vous convenez dans l'accord de garde (présence, absences dans la journée).
- **Une maison habitée** : courrier relevé, plantes arrosées, volets ouverts.
- **Un échange** : le gardien est logé, la garde se fait en temps et en services, et Guardiens est gratuit. Les frais du quotidien (nourriture, litière) se conviennent entre vous.
- **Une personne relais** : votre vétérinaire habituel et une personne joignable du coin, notés dans le guide de la maison.
`
			},
			{
				id: "urgence",
				title: "En cas d'imprévu",
				content: `Notez dans l'accord votre vétérinaire, une clinique de garde et une personne relais. Les adresses de garde de l'agglomération sont réunies dans [vétérinaires d'urgence à Grenoble et en Isère](/actualites/veterinaire-urgence-grenoble-isere) ; vérifiez les horaires par téléphone. Le réseau de gardiens d'urgence de Guardiens n'est pas encore activé : prévoyez votre propre solution de secours. [Gérer un imprévu pendant une garde](/actualites/gerer-imprevu-pendant-garde).`
			}
		],
		faq: [
			{
				q: "Comment trouver un gardien à Grenoble ?",
				a: "Publiez une annonce avec votre logement, vos animaux et vos dates. Les gardiens intéressés postulent ; vous consultez leur profil et leurs avis, échangez par messagerie et pouvez les rencontrer avant de choisir. Aucun délai de réponse n'est garanti."
			},
			{
				q: "Le gardien est-il payé ?",
				a: "Non, la garde n'est pas rémunérée sur Guardiens : le gardien est hébergé chez vous. Les frais éventuels se conviennent à l'avance. Les tarifs de la plateforme sont détaillés sur la page Tarifs."
			},
			{
				q: "Où un chien peut-il être lâché à Grenoble ?",
				a: "Seulement dans les zones de liberté signalées de certains parcs, comme le parc Paul-Mistral, sous conditions de contrôle du chien. Ailleurs, la laisse est la règle, et certains jardins sont interdits aux chiens."
			},
			{
				q: "Le gardien sera-t-il présent en permanence ?",
				a: "Pas forcément. Les absences possibles dans la journée se décident entre vous avant la garde, selon les besoins de vos animaux."
			},
			{
				q: "Mon animal a un traitement, est-ce possible ?",
				a: "Oui si le gardien s'en sent capable. Décrivez le traitement dans l'annonce, montrez les gestes lors de la rencontre et laissez les consignes écrites avec le contact du vétérinaire."
			},
			{
				q: "Que se passe-t-il si le gardien annule ?",
				a: "Prévenez-vous mutuellement au plus tôt et gardez une solution de secours personnelle. Le réseau de gardiens d'urgence de Guardiens n'est pas encore activé."
			}
		],
		pois: [],
		nearbyTowns: [
			"Meylan",
			"Saint-Martin-d'Hères",
			"Échirolles",
			"Fontaine",
			"Sassenage",
			"La Tronche",
			"Corenc",
			"Eybens",
			"Seyssinet-Pariset"
		]
	}
};
/**
* Get city content by slug (normalized: lowercase, no accents, dashes).
* Falls back to a generic structure if no specific content exists.
*/
function getCityContent(slug) {
	return cityContent[slugify(slug)] || null;
}
var NO_EMERGENCY = "Prévenez-vous mutuellement au plus tôt et gardez une solution de secours personnelle (proche, voisin de confiance, professionnel). Le réseau de gardiens d'urgence de Guardiens n'est pas encore activé.";
var PAID = "Non, la garde n'est pas rémunérée sur Guardiens : le gardien est hébergé chez vous. Les frais éventuels (nourriture des animaux, soins, transport) se conviennent à l'avance, par écrit. Les conditions de la plateforme sont sur la page Tarifs.";
var DB_CITY_REVISIONS = {
	rennes: { faq: [
		{
			q: "Comment trouver un gardien à Rennes ?",
			a: "Publiez une annonce avec votre logement, vos animaux et vos dates. Les gardiens intéressés postulent ; vous lisez leur profil et leurs avis, échangez par messagerie et pouvez les rencontrer avant de choisir. Aucun délai de réponse n'est garanti."
		},
		{
			q: "Le gardien est-il payé ?",
			a: PAID
		},
		{
			q: "Où un chien peut-il être lâché à Rennes ?",
			a: "Dans les espaces canins de la Ville, où la laisse n'est pas obligatoire. Dans les autres parcs et jardins, les chiens sont admis tenus en laisse, selon la Ville et la Métropole de Rennes."
		},
		{
			q: "Le gardien sera-t-il présent toute la journée ?",
			a: "Pas forcément. Le temps de présence et les absences possibles se décident entre vous avant la garde, selon les besoins de vos animaux."
		},
		{
			q: "Que se passe-t-il si le gardien annule ?",
			a: NO_EMERGENCY
		}
	] },
	bordeaux: { faq: [
		{
			q: "Comment trouver un gardien à Bordeaux ?",
			a: "Publiez une annonce décrivant votre logement, vos animaux et vos dates. Les gardiens intéressés postulent ; vous consultez leur profil et leurs avis, échangez et pouvez les rencontrer avant de confirmer. Aucun délai de réponse n'est garanti."
		},
		{
			q: "Le gardien est-il payé ?",
			a: PAID
		},
		{
			q: "Les chiens sont-ils admis dans les parcs de Bordeaux ?",
			a: "La présence des chiens est encadrée par le règlement des parcs et jardins de la Ville. Les règles varient selon les lieux : vérifiez l'affichage à l'entrée de chaque parc avant d'y lâcher ou d'y promener un chien."
		},
		{
			q: "Que prévoir en cas de forte chaleur ?",
			a: "Des consignes écrites : horaires de sortie aux heures fraîches, eau à disposition, volets, et ce que vous souhaitez si votre animal montre des signes de malaise (contact du vétérinaire)."
		},
		{
			q: "Que se passe-t-il si le gardien annule ?",
			a: NO_EMERGENCY
		}
	] },
	"clermont-ferrand": { faq: [
		{
			q: "Comment trouver un gardien à Clermont-Ferrand ?",
			a: "Publiez une annonce avec votre logement, vos animaux et vos dates. Les gardiens intéressés postulent ; vous lisez leur profil et leurs avis, échangez par messagerie et pouvez les rencontrer avant de choisir. Aucun délai de réponse n'est garanti."
		},
		{
			q: "Le gardien est-il payé ?",
			a: PAID
		},
		{
			q: "Peut-on emmener un chien dans la Chaîne des Puys ?",
			a: "Oui, mais selon l'Office de tourisme, le chien doit être tenu en laisse sur l'ensemble du périmètre Chaîne des Puys et faille de Limagne, et certains secteurs, comme le puy de Combegrasse, lui sont interdits même en laisse."
		},
		{
			q: "Que prévoir pour une garde en hiver ?",
			a: "Des consignes écrites sur le chauffage, la mise hors gel et l'accès au logement par temps de neige, ainsi que le contact d'une personne relais."
		},
		{
			q: "Que se passe-t-il si le gardien annule ?",
			a: NO_EMERGENCY
		}
	] },
	nice: { faq: [
		{
			q: "Comment trouver un gardien à Nice ?",
			a: "Publiez une annonce avec votre logement, vos animaux et vos dates. Les gardiens intéressés postulent ; vous consultez leur profil et leurs avis, échangez et pouvez les rencontrer avant de choisir. Aucun délai de réponse n'est garanti."
		},
		{
			q: "Le gardien est-il payé ?",
			a: PAID
		},
		{
			q: "Mon chien peut-il aller à la plage à Nice ?",
			a: "Pas sur toutes les plages. La Ville de Nice indique des plages dédiées aux chiens, la plage de la Lanterne et la plage de Lenval, à fréquenter aux heures les plus douces. Ailleurs, suivez la signalétique."
		},
		{
			q: "Que prévoir en été ?",
			a: "Sorties tôt le matin ou en soirée, éviter le bitume au soleil, eau toujours disponible, et jamais d'animal laissé seul en voiture, comme le rappelle la Ville de Nice."
		},
		{
			q: "Que se passe-t-il si le gardien annule ?",
			a: NO_EMERGENCY
		}
	] },
	strasbourg: { faq: [
		{
			q: "Comment trouver un gardien à Strasbourg ?",
			a: "Publiez une annonce avec votre logement, vos animaux et vos dates. Les gardiens intéressés postulent ; vous lisez leur profil et leurs avis, échangez et pouvez les rencontrer avant de choisir. Aucun délai de réponse n'est garanti."
		},
		{
			q: "Le gardien est-il payé ?",
			a: PAID
		},
		{
			q: "Où un chien peut-il être lâché à Strasbourg ?",
			a: "Uniquement dans les aires d'ébats aménagées. Sur la voie publique, la laisse est obligatoire dans toute la ville, selon la Ville et l'Eurométropole de Strasbourg."
		},
		{
			q: "Le chien peut-il prendre le tram ?",
			a: "Oui : la Ville indique que tous les chiens, hors catégorie 1, sont admis gratuitement dans les trams. Un grand chien voyage tenu en laisse et muselé."
		},
		{
			q: "Que se passe-t-il si le gardien annule ?",
			a: NO_EMERGENCY
		}
	] },
	lille: { faq: [
		{
			q: "Comment trouver un gardien à Lille ?",
			a: "Publiez une annonce avec votre logement, vos animaux et vos dates. Les gardiens intéressés postulent ; vous consultez leur profil et leurs avis, échangez et pouvez les rencontrer avant de choisir. Aucun délai de réponse n'est garanti."
		},
		{
			q: "Le gardien est-il payé ?",
			a: PAID
		},
		{
			q: "Les chiens sont-ils admis dans tous les parcs de Lille ?",
			a: "Non. La liste des parcs accessibles aux chiens est fixée par arrêté municipal et affichée sur place. Dans ces parcs, les chiens sont tenus en laisse, sauf dans les caniparcs, qui ont leur propre règlement."
		},
		{
			q: "Le gardien sera-t-il présent toute la journée ?",
			a: "Pas forcément. Les absences possibles dans la journée se décident entre vous avant la garde, selon les besoins de vos animaux."
		},
		{
			q: "Que se passe-t-il si le gardien annule ?",
			a: NO_EMERGENCY
		}
	] },
	biarritz: { faq: [
		{
			q: "Peut-on trouver un gardien à Biarritz ?",
			a: "Vous pouvez publier une annonce pour Biarritz. Les candidatures peuvent venir de gardiens de la commune ou prêts à se déplacer. Aucune disponibilité n'est garantie : vérifiez les profils et échangez avant de choisir."
		},
		{
			q: "Le gardien est-il payé ?",
			a: PAID
		},
		{
			q: "Où un chien peut-il être lâché à Biarritz ?",
			a: "La Ville a créé un chemin d'environ 300 mètres pour chiens en liberté dans l'espace naturel de Mouriscot, entre l'allée Gabrielle Dorziat et la rue du Lavoir de Compère. Ailleurs dans les parcs, la laisse reste la règle."
		},
		{
			q: "Quelles conditions sur le chemin de Mouriscot ?",
			a: "Selon la Ville, le chien reste à moins de 100 mètres et revient au rappel, il doit être sociable et identifié, les déjections sont ramassées, et les chiens de catégorie 1 et 2 n'y sont pas admis sauf dérogation."
		},
		{
			q: "Que se passe-t-il si le gardien annule ?",
			a: NO_EMERGENCY
		}
	] }
};
function haversineKm(lat1, lng1, lat2, lng2) {
	const rad = Math.PI / 180;
	const cos = Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.cos((lng2 - lng1) * rad) + Math.sin(lat1 * rad) * Math.sin(lat2 * rad);
	return 6371 * Math.acos(Math.min(1, Math.max(-1, cos)));
}
/**
* Miroir exact de la regex SQL de recalc_seo_city_nearby_counts : nom de
* commune en mot entier, insensible à la casse et aux accents. Les
* ponctuations internes (trait d'union, espace) sont des frontières de mot
* mais doivent être identiques des deux côtés, comme dans le SQL.
*/
function cityNameMatches(profileCity, pageCity) {
	const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
	const name = norm(pageCity).trim();
	if (!name) return false;
	const escaped = name.replace(/[.^$*+?()[\]{}|\\]/g, "\\$&");
	return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`).test(norm(profileCity ?? ""));
}
/**
* Construit le filtre `or` PostgREST ramenant les profils dont la ville
* contient l'une quelconque des communes données (pages agrégées, ex :
* Tahiti couvre Papeete, Faa'a, etc.). Chaque motif est mis entre
* guillemets doubles : virgules et parenthèses éventuelles restent
* littérales, et l'apostrophe d'un nom comme Faa'a traverse sans
* échappement particulier car ce n'est pas un caractère réservé de la
* syntaxe des filtres. L'astérisque est le joker ilike de PostgREST,
* traduit en pourcent côté SQL même entre guillemets. Renvoie null si la
* liste est vide ou blanche.
*/
function buildCityIlikeOrFilter(communes) {
	const parts = communes.map((c) => c.trim()).filter(Boolean).map((c) => `city.ilike."*${c.replace(/"/g, "\\\"")}*"`);
	return parts.length ? parts.join(",") : null;
}
/**
* Filtre et trie les gardiens de proximité : rayon déclaré couvrant la
* commune, habitants de la commune exclus (même règle ville + département que
* le SQL), distance croissante, plafonné à `limit`.
*/
function pickNearbySitters(candidates, opts) {
	if (opts.limit <= 0) return [];
	const residentNames = [opts.city, ...opts.aggregateCities ?? []];
	const out = [];
	for (const c of candidates) {
		if (opts.excludeIds?.has(c.id)) continue;
		if (c.latitude_approx == null || c.longitude_approx == null) continue;
		if (c.geographic_radius == null || c.geographic_radius <= 0) continue;
		if (residentNames.some((name) => cityNameMatches(c.city, name)) && postalMatchesDepartment(c.postal_code, opts.departmentCode)) continue;
		const distance = haversineKm(opts.cityLat, opts.cityLng, c.latitude_approx, c.longitude_approx);
		if (distance > c.geographic_radius) continue;
		out.push({
			...c,
			distance_km: distance
		});
	}
	out.sort((a, b) => a.distance_km - b.distance_km || a.id.localeCompare(b.id));
	return out.slice(0, opts.limit);
}
/**
* Mention sous le compteur de la page ville. Ne contient volontairement aucun
* rayon chiffré : chaque gardien déclare son propre rayon, on écrit donc
* "dans le secteur". Renvoie null quand il n'y a aucun gardien de proximité.
*/
function buildNearbyMention(city, residents, nearby) {
	if (nearby <= 0) return null;
	const verb = nearby > 1 ? "interviennent" : "intervient";
	if (residents <= 0) return `Aucun gardien n'habite ${city}, mais ${nearby} ${verb} dans le secteur.`;
	return `${residents} gardien${residents > 1 ? "s" : ""} habite${residents > 1 ? "nt" : ""} ${city}, ${nearby} autre${nearby > 1 ? "s" : ""} ${verb} aussi dans le secteur.`;
}
var GRID_SIZE = 6;
var LAT_DELTA = 2.5;
var LNG_DELTA = 3.5;
/**
* Affiche 3-6 gardiens du coin sur une page ville SEO.
* RGPD : prénom + ville + avatar uniquement. Données déjà publiques sur /gardiens/:id.
*
* Complément de proximité (23/08/2026) : quand moins de 6 résidents, on
* complète avec des gardiens dont le rayon déclaré couvre la commune, triés
* par distance croissante, jamais plus que nécessaire pour atteindre 6. Ces
* cartes portent le marqueur « Intervient dans le secteur » : un gardien de
* proximité n'est jamais présenté comme habitant la commune.
*/
var CitySittersGrid = ({ city, citySlug, aggregateCities, departmentCode, cityLat, cityLng, variant = "legacy" }) => {
	const v2 = variant === "v2";
	const residentCities = (aggregateCities ?? []).map((c) => c.trim()).filter(Boolean);
	const orFilter = residentCities.length ? buildCityIlikeOrFilter(residentCities) : null;
	const { data: sitters, isLoading } = useQuery({
		queryKey: [
			"city-sitters-grid",
			city,
			departmentCode ?? "",
			residentCities.join("|")
		],
		queryFn: async () => {
			let query = supabase.from("public_profiles").select("id, first_name, avatar_url, city, postal_code, role, identity_verified").in("role", ["sitter", "both"]);
			query = orFilter ? query.or(orFilter) : query.ilike("city", `%${city}%`);
			const { data, error } = await query.not("first_name", "is", null).order("avatar_url", { nullsFirst: false }).limit(24);
			if (error) return [];
			return data || [];
		},
		enabled: !!city,
		staleTime: 3e5
	});
	const hasCoords = typeof cityLat === "number" && typeof cityLng === "number";
	const { data: nearbyCandidates = [] } = useQuery({
		queryKey: [
			"city-nearby-sitters",
			city,
			cityLat,
			cityLng,
			departmentCode ?? "",
			residentCities.join("|")
		],
		enabled: !!city && hasCoords,
		staleTime: 3e5,
		queryFn: async () => {
			const { data: profs, error } = await supabase.from("public_profiles").select("id, first_name, avatar_url, city, postal_code, role, identity_verified, latitude_approx, longitude_approx").in("role", ["sitter", "both"]).not("first_name", "is", null).not("latitude_approx", "is", null).not("longitude_approx", "is", null).gte("latitude_approx", cityLat - LAT_DELTA).lte("latitude_approx", cityLat + LAT_DELTA).gte("longitude_approx", cityLng - LNG_DELTA).lte("longitude_approx", cityLng + LNG_DELTA).order("avatar_url", { nullsFirst: false }).limit(400);
			if (error || !profs?.length) return [];
			const ids = profs.map((p) => p.id);
			const { data: radii } = await supabase.from("public_sitter_profiles").select("user_id, geographic_radius").in("user_id", ids).gt("geographic_radius", 0);
			const radiusById = new Map((radii ?? []).map((r) => [r.user_id, r.geographic_radius]));
			return profs.map((p) => ({
				...p,
				latitude_approx: p.latitude_approx,
				longitude_approx: p.longitude_approx,
				geographic_radius: radiusById.get(p.id) ?? null
			}));
		}
	});
	if (isLoading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "max-w-5xl mx-auto px-4 py-12 border-t border-border min-h-[560px] md:min-h-[420px]",
		"aria-busy": "true",
		"data-testid": "city-sitters-pending"
	});
	const residents = (sitters ?? []).filter((s) => postalMatchesDepartment(s.postal_code, departmentCode)).sort((a, b) => Number(Boolean(b.avatar_url)) - Number(Boolean(a.avatar_url))).slice(0, GRID_SIZE);
	const residentIds = new Set(residents.map((r) => r.id));
	const nearby = hasCoords ? pickNearbySitters(nearbyCandidates, {
		city,
		aggregateCities: residentCities.length ? residentCities : null,
		departmentCode,
		cityLat,
		cityLng,
		excludeIds: residentIds,
		limit: GRID_SIZE - residents.length
	}).sort((a, b) => Number(Boolean(b.avatar_url)) - Number(Boolean(a.avatar_url))) : [];
	const cards = [...residents.map((row) => ({
		row,
		nearby: false
	})), ...nearby.map((row) => ({
		row,
		nearby: true
	}))];
	const hasResidents = residents.length > 0;
	const hasAny = cards.length > 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "max-w-5xl mx-auto px-4 py-12 border-t border-border",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-8",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-heading text-2xl md:text-3xl font-bold text-foreground mb-2",
					children: hasResidents ? `Gardiens inscrits ${cityAt(city)}` : nearby.length > 0 ? `Gardiens qui interviennent ${cityAt(city)}` : `Soyez le premier gardien ${cityAt(city)}`
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-muted-foreground",
					children: hasResidents ? "Profils publics. L'écusson « Identité vérifiée » apparaît sur les profils dont la pièce d'identité a été validée." : nearby.length > 0 ? `Leur rayon d'intervention couvre ${city}.` : "Le réseau se construit. Rejoignez les premiers gardiens, Guardiens est gratuit."
				})]
			}),
			hasAny && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 mb-8",
				children: cards.map(({ row: s, nearby: isNearby }) => {
					const displayName = publicFirstName(s.first_name);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: `/gardiens/${s.id}`,
						"data-testid": v2 ? "city-sitter-card" : void 0,
						className: v2 ? "group flex flex-col items-center text-center rounded-2xl border border-border bg-card p-3 min-h-11 hover:border-primary hover:shadow-sm transition" : "group flex flex-col items-center text-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrustHaloAvatar, {
								verified: s.identity_verified === true,
								avgRating: null,
								sitsCount: null,
								size: "h-16 w-16",
								children: s.avatar_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: avatarImageUrl(s.avatar_url, 64),
									alt: isNearby ? `${displayName}, gardien qui intervient ${cityAt(city)}` : `${displayName} gardien ${cityAt(city)}`,
									className: "w-full h-full object-cover",
									loading: "lazy"
								}) : v2 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: "/assets/arrivee-bonjour-360-Bg00T-PD.webp",
									alt: "",
									"data-testid": "city-sitter-watercolor",
									className: "w-full h-full object-cover bg-muted",
									loading: "lazy"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-full h-full bg-muted flex items-center justify-center font-semibold text-muted-foreground",
									children: displayName[0]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm font-medium text-foreground group-hover:text-primary truncate w-full",
								children: displayName
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground truncate w-full",
								children: s.city
							}),
							isNearby && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-0.5 text-[11px] leading-tight text-muted-foreground/80",
								children: "Intervient dans le secteur"
							})
						]
					}, s.id);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
				className: "bg-primary/5 border-primary/20",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "p-5 flex flex-col sm:flex-row items-center justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-6 w-6 text-primary shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-foreground",
							children: hasResidents ? `Échangez avec un gardien ${cityOf(city)}.` : nearby.length > 0 ? `Échangez avec un gardien qui intervient ${cityAt(city)}.` : `Devenez gardien ${cityAt(city)} et accédez aux annonces près de chez vous.`
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2 shrink-0",
						children: [hasAny && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: v2 ? `/recherche-gardiens?ville=${encodeURIComponent(city)}` : citySlug ? `/search?ville=${citySlug}` : "/search",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "outline",
								size: "sm",
								className: "gap-2",
								children: ["Voir tous les gardiens", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/inscription",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								className: "gap-2",
								children: [hasAny ? "Trouver mon gardien" : "Devenir gardien", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
							})
						})]
					})]
				})
			})
		]
	});
};
/**
* Villes voisines publiées du même département. Complète LocalNetworkGrid,
* qui ne connaît que les villes statiques du fichier src/data/cities.ts.
*/
var NearbyCityLinks = ({ department, currentSlug }) => {
	const { data: cities = [] } = useQuery({
		queryKey: [
			"nearby-city-links",
			department,
			currentSlug
		],
		queryFn: async () => {
			const { data, error } = await supabase.from("seo_city_pages").select("city, slug").eq("department", department).eq("published", true).not("slug", "like", "test-%").neq("slug", currentSlug).order("city").limit(12);
			if (error) throw error;
			return data || [];
		},
		enabled: !!department
	});
	if (cities.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "max-w-5xl mx-auto px-4 py-10 border-t border-border",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				className: "font-heading text-2xl font-bold text-foreground mb-5",
				children: ["Autres villes couvertes ", departmentIn(department)]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "grid grid-cols-2 md:grid-cols-4 gap-2",
				children: cities.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: `/house-sitting/${c.slug}`,
					className: "text-sm text-primary hover:underline",
					children: ["House-sitting ", c.city]
				}) }, c.slug))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/house-sitting",
						className: "text-primary hover:underline",
						children: "Index des villes"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/departement",
						className: "text-primary hover:underline",
						children: "Index des départements"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/actualites/comment-devenir-home-sitter-france-guide-debutant",
						className: "text-primary hover:underline",
						children: "Devenir home-sitter"
					})
				]
			})
		]
	});
};
var STEPS = [
	{
		title: "Publiez votre garde",
		text: "Votre logement, vos animaux et vos dates."
	},
	{
		title: "Les gardiens proches postulent",
		text: "Votre annonce part par email aux gardiens de votre secteur. Lisez leurs profils et leurs avis."
	},
	{
		title: "Échangez et choisissez",
		text: "Par la messagerie, et en vous rencontrant avant si vous le souhaitez."
	},
	{
		title: "Partez l'esprit léger",
		text: "Votre gardien s'installe et suit le guide de la maison."
	}
];
var CityPilotV2Body = ({ page, intro, guide, faq, editorial, cover, departmentCode, departmentPage, cityGuide, localBlocks }) => {
	const { user } = useAuth();
	const publishHref = ownerPublishHref(!user, "ville");
	const proof = pilotProofLine(page.city, page.sitter_count ?? 0, page.nearby_sitter_count ?? 0);
	const onPublish = (place) => {
		try {
			trackEvent("owner_publish_bar_clicked", {
				source: "city_page_v2",
				metadata: {
					city: page.slug,
					place
				}
			});
		} catch {}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background",
		"data-city-template": "v2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageBreadcrumb, { items: [{
				label: "Nos villes",
				href: "/house-sitting"
			}, { label: page.city }] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "max-w-5xl mx-auto px-4 pt-4 pb-10",
				"data-testid": "city-v2-hero",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-heading text-3xl md:text-5xl font-bold text-foreground mb-4",
						children: page.h1_title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-lg text-foreground/80 max-w-3xl leading-relaxed mb-5",
						"data-testid": "city-v2-intro",
						children: intro
					}),
					proof && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "inline-flex items-center gap-2 rounded-full bg-pastel-sage px-4 py-2 text-[15px] font-medium text-pastel-sage-ink mb-6",
						"data-testid": "city-v2-proof",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
							className: "h-4 w-4 shrink-0",
							"aria-hidden": "true"
						}), proof]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col sm:flex-row gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: publishHref,
							onClick: () => onPublish("hero"),
							"data-testid": "city-v2-publish",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "lg",
								className: "w-full sm:w-auto min-h-11 gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
									className: "h-4 w-4",
									"aria-hidden": "true"
								}), "Publier ma garde"]
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground sm:self-center",
							children: "Guardiens est gratuit."
						})]
					}),
					cover && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: cover.src,
						alt: cover.alt,
						loading: "eager",
						fetchPriority: "high",
						decoding: "async",
						onError: (e) => {
							const img = e.currentTarget;
							if (img.dataset.fallback !== "1" && cover.original && img.src !== cover.original) {
								img.dataset.fallback = "1";
								img.src = cover.original;
								return;
							}
							img.style.display = "none";
						},
						className: "w-full h-48 md:h-72 object-cover rounded-2xl mt-8 shadow-sm"
					}),
					cover && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CityPhotoCredit, { url: cover.original || cover.src })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CitySittersGrid, {
				variant: "v2",
				city: page.city,
				citySlug: page.slug,
				aggregateCities: page.aggregate_cities ?? null,
				departmentCode,
				cityLat: page.latitude ?? null,
				cityLng: page.longitude ?? null
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "max-w-5xl mx-auto px-4 py-10 border-t border-border",
				"data-testid": "city-v2-steps",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "font-heading text-2xl md:text-3xl font-bold text-foreground mb-6",
					children: ["Comment se passe une garde ", cityAt(page.city)]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
					className: "grid gap-4 sm:grid-cols-2 md:grid-cols-4",
					children: STEPS.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rounded-2xl border border-border bg-card p-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "inline-flex h-8 w-8 items-center justify-center rounded-full bg-pastel-honey text-pastel-honey-ink font-semibold mb-3",
								children: i + 1
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold text-foreground mb-1",
								children: s.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground leading-relaxed",
								children: s.text
							})
						]
					}, s.title))
				})]
			}),
			guide && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "max-w-3xl mx-auto px-4 py-10 border-t border-border",
				"data-testid": "city-v2-guide",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-heading text-2xl md:text-3xl font-bold text-foreground mb-3",
						children: guide.title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-foreground/80 leading-relaxed mb-6",
						children: guide.intro
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-heading text-xl font-semibold text-foreground mb-3",
						children: "Où se promener"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-4 mb-8",
						children: guide.places.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-semibold text-foreground",
							children: p.name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-foreground/80 leading-relaxed",
							children: p.text
						})] }, p.name))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-heading text-xl font-semibold text-foreground mb-3",
						children: "Les règles à connaître"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "list-disc pl-5 space-y-2 mb-8 text-foreground/80",
						children: guide.rules.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: r }, r))
					}),
					guide.tips.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-heading text-xl font-semibold text-foreground mb-3",
						children: "Bon à savoir"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "list-disc pl-5 space-y-2 mb-8 text-foreground/80",
						children: guide.tips.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: t }, t))
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl bg-muted/50 p-4 text-sm text-muted-foreground",
						"data-testid": "city-v2-sources",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-medium text-foreground mb-2",
							children: ["Sources vérifiées le ", guide.verifiedOn]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "space-y-1",
							children: guide.sources.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: s.url,
								target: "_blank",
								rel: "noopener noreferrer",
								className: "text-primary underline underline-offset-2",
								children: s.label
							}) }, s.url))
						})]
					})
				]
			}),
			editorial && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "max-w-3xl mx-auto px-4 py-10 border-t border-border",
				"data-testid": "city-v2-editorial",
				children: editorial
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "max-w-5xl mx-auto px-4 py-8 border-t border-border",
				"data-testid": "city-v2-links",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-heading text-2xl font-bold text-foreground mb-4",
					children: "Pour aller plus loin"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-3 sm:grid-cols-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LinkCard, {
							to: `/recherche-gardiens?ville=${encodeURIComponent(page.city)}`,
							icon: Search,
							title: `Les gardiens autour ${cityOf(page.city)}`,
							text: "Profils, avis et rayon d'intervention"
						}),
						departmentPage && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LinkCard, {
							to: `/departement/${departmentPage.slug}`,
							icon: Building2,
							title: `House-sitting ${departmentIn(departmentPage.department)}`,
							text: "Toutes les villes du département"
						}),
						cityGuide && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LinkCard, {
							to: `/guides/${cityGuide.slug}`,
							icon: Compass,
							title: `Guide local de ${cityGuide.city}`,
							text: "Parcs, balades et adresses utiles"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LinkCard, {
							to: "/gardien-urgence",
							icon: Siren,
							title: "Le réseau des gardiens d'urgence",
							text: "Ouverture prochaine"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LinkCard, {
							to: `/actualites/${LEGAL_HOME_OWNER_ARTICLE_SLUG}`,
							icon: Scale,
							title: "Le cadre juridique du house-sitting",
							text: "Ce que dit le droit français"
						})
					]
				})]
			}),
			localBlocks && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "max-w-5xl mx-auto px-4 py-6",
				"data-testid": "city-v2-local",
				children: localBlocks
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NearbyCityLinks, {
				department: page.department ?? "",
				currentSlug: page.slug
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "max-w-5xl mx-auto px-4 py-10 border-t border-border",
				"data-testid": "city-v2-faq",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "font-heading text-2xl font-bold text-foreground mb-6",
					children: ["Questions fréquentes sur le home sitting ", cityAt(page.city)]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Accordion, {
					type: "single",
					collapsible: true,
					className: "w-full",
					children: faq.map((f, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AccordionItem, {
						value: `v2-faq-${i}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordionTrigger, {
							className: "group text-left min-h-11 [&>svg]:hidden",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex w-full items-center justify-between gap-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: f.q }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
									className: "h-5 w-5 shrink-0 text-primary transition-transform group-data-[state=open]:rotate-45",
									"aria-hidden": "true",
									"data-testid": "city-v2-faq-plus"
								})]
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordionContent, { children: f.a })]
					}, f.q))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "max-w-5xl mx-auto px-4 py-14 text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "font-heading text-2xl md:text-3xl font-bold text-foreground mb-3",
						children: [
							"Vous partez bientôt ",
							cityOf(page.city),
							" ?"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-muted-foreground mb-6 max-w-xl mx-auto",
						children: "Décrivez votre logement, vos animaux et vos dates : votre annonce part aux gardiens proches de chez vous."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: publishHref,
						onClick: () => onPublish("final"),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "lg",
							className: "min-h-11 gap-2",
							children: ["Publier ma garde", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {
								className: "h-4 w-4",
								"aria-hidden": "true"
							})]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground mt-3",
						children: "Guardiens est gratuit."
					})
				]
			})
		]
	});
};
function LinkCard({ to, icon: Icon, title, text }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to,
		className: "flex items-center gap-3 rounded-xl border border-border bg-card p-4 min-h-11 hover:shadow-md transition-shadow",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
				className: "h-5 w-5 text-primary shrink-0",
				"aria-hidden": "true"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block font-semibold text-sm text-foreground",
					children: title
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block text-xs text-muted-foreground",
					children: text
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {
				className: "h-4 w-4 text-muted-foreground ml-auto shrink-0",
				"aria-hidden": "true"
			})
		]
	});
}
var META_TITLE_OVERRIDES = {
	lyon: "Garde de maison et d'animaux à Lyon",
	annecy: "Garde de maison et d'animaux à Annecy",
	grenoble: "Garde de maison et d'animaux à Grenoble",
	chambery: "Garde de maison et d'animaux à Chambéry",
	"caluire-et-cuire": "Garde de maison et d'animaux à Caluire-et-Cuire"
};
var CityPageMeta = ({ city, noindex = false, metaTitle, ready }) => {
	const title = metaTitle && metaTitle.trim() || META_TITLE_OVERRIDES[city.slug] || `House-sitting à ${city.name}, garde d'animaux, de maison et de jardin, gardiens près de chez vous | Guardiens`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
		title,
		description: city.metaDescription,
		path: `/house-sitting/${city.slug}`,
		noindex,
		ready,
		image: buildOgImageUrl({
			title: city.name,
			subtitle: "Garde d'animaux, de maison et de jardin entre particuliers",
			kind: "ville"
		})
	});
};
var CitySchemaOrg = ({ city, faqItems }) => {
	const graph = [{
		"@type": "Service",
		name: city.slug === "lyon" ? "Garde de chien et de chat à Lyon" : `House-sitting, garde d'animaux, de maison et de jardin à ${city.name}`,
		description: city.metaDescription,
		serviceType: [
			"House Sitting",
			"Pet Sitting",
			"Dog Sitting",
			"Cat Sitting",
			"Garden Sitting"
		],
		provider: {
			"@type": "Organization",
			name: "Guardiens",
			url: "https://guardiens.fr"
		},
		areaServed: {
			"@type": "City",
			name: city.name,
			containedInPlace: {
				"@type": "Country",
				name: "France"
			}
		},
		offers: {
			"@type": "Offer",
			price: "0",
			priceCurrency: "EUR",
			description: "Guardiens est gratuit."
		}
	}, ...faqItems.length ? [{
		"@type": "FAQPage",
		mainEntity: faqItems.map((f) => ({
			"@type": "Question",
			name: f.q,
			acceptedAnswer: {
				"@type": "Answer",
				text: f.a
			}
		}))
	}] : []];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", {
		type: "application/ld+json",
		dangerouslySetInnerHTML: { __html: JSON.stringify({
			"@context": "https://schema.org",
			"@graph": graph
		}) }
	});
};
var zoneContent = {
	montagne: {
		title: "Résidence en montagne : ce que ça change",
		icon: Mountain,
		items: [
			"Gestion du gel et canalisations hors-gel pendant les absences prolongées",
			"Déneigement des accès et maintien du chauffage en mode hors-gel",
			"Isolation thermique adaptée pour le confort des animaux en période froide"
		]
	},
	urbain: {
		title: "Logement en ville : les réflexes qui comptent",
		icon: Building2,
		items: [
			"Sécurité intrusion : vérification systématique des fermetures et volets",
			"Gestion des sorties en parcs urbains sans véhicule, vigilance canicule et pollution",
			"Respect des règles de copropriété et des horaires de parties communes"
		]
	},
	périurbain: {
		title: "Maison avec jardin : les points de vigilance",
		icon: House,
		items: [
			"Sécurité piscine : protocole de fermeture et vérification quotidienne",
			"Arrosage du potager et du jardin selon les consignes du propriétaire",
			"Gestion des boîtes aux lettres et surveillance des animaux en liberté dans l'espace extérieur"
		]
	}
};
var LocalExpertise = ({ city }) => {
	const content = zoneContent[city.zoneProfile];
	const Icon = content.icon;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "max-w-5xl mx-auto px-4 py-12 border-t border-border",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-3 mb-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-6 w-6 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "font-heading text-2xl font-bold text-foreground",
					children: ["Préparer une garde à ", city.name]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "text-lg font-semibold text-foreground mb-4",
				children: content.title
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-3 mb-8",
				children: content.items.map((item, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex items-start gap-3 text-muted-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-5 w-5 text-primary shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: item })]
				}, i))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm font-medium text-foreground mb-3",
				children: [
					"À noter dans le guide de la maison, pour que votre gardien sache quoi faire à ",
					city.name,
					" :"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-2",
				children: city.expertiseTips.map((tip, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex items-start gap-3 text-sm text-muted-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-primary font-bold",
						children: "→"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: tip })]
				}, i))
			})
		]
	});
};
var spotIcons = {
	parc: Trees,
	balade: Footprints,
	quartier: MapPin,
	vétérinaire: Stethoscope,
	marché: ShoppingBag
};
var LocalSpotsGrid = ({ city }) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "max-w-5xl mx-auto px-4 py-12 border-t border-border",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
			className: "font-heading text-2xl font-bold text-foreground mb-6",
			children: ["Les bonnes adresses à ", city.name]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid md:grid-cols-3 gap-4",
			children: city.localSpots.map((spot, i) => {
				const Icon = spotIcons[spot.type];
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "p-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 mb-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-5 w-5 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-semibold text-foreground",
							children: spot.name
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: spot.tip
					})]
				}) }, i);
			})
		})]
	});
};
var LocalNetworkGrid = ({ current, allCities }) => {
	const nearby = getNearbyCities(current, allCities, 5);
	if (nearby.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "max-w-5xl mx-auto px-4 py-12 border-t border-border",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
			className: "font-heading text-2xl font-bold text-foreground mb-6",
			children: ["Guardiens est aussi présent près de ", current.name]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid grid-cols-2 md:grid-cols-5 gap-3",
			children: nearby.map((city) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: `/house-sitting/${city.slug}`,
				className: "text-primary hover:underline font-medium text-sm",
				children: ["House-sitting ", city.name]
			}, city.slug))
		})]
	});
};
function CityArticleBody({ sections }) {
	const renderedSections = (0, import_react.useMemo)(() => {
		return sections.map((s) => ({
			...s,
			html: sanitizeHtml(g.parse(s.content, { async: false }))
		}));
	}, [sections]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "space-y-10",
		children: renderedSections.map((section) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			id: section.id,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-heading text-2xl md:text-3xl font-bold text-foreground mb-4",
				children: section.title
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "prose prose-lg max-w-none text-foreground/90 leading-[1.85] \n              prose-headings:font-heading prose-headings:text-foreground \n              prose-strong:text-foreground prose-strong:font-semibold\n              prose-a:text-primary prose-a:no-underline hover:prose-a:underline\n              prose-table:text-sm prose-th:bg-muted prose-th:p-3 prose-td:p-3 prose-td:border-b prose-td:border-border",
				dangerouslySetInnerHTML: { __html: section.html }
			})]
		}, section.id))
	});
}
var StickyCTA = ({ city, stats }) => {
	const [visible, setVisible] = (0, import_react.useState)(false);
	const [dismissed, setDismissed] = (0, import_react.useState)(false);
	const sentinelRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const sentinel = sentinelRef.current;
		if (!sentinel) return;
		const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0 });
		observer.observe(sentinel);
		return () => observer.disconnect();
	}, []);
	if (stats.loading || dismissed) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { ref: sentinelRef });
	if (stats.guardiansCount === 0 && stats.activeListings === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { ref: sentinelRef });
	let message;
	let ctaText;
	let ctaLink;
	if (stats.guardiansCount > 0 && stats.activeListings === 0) {
		message = `${stats.guardiansCount} gardien${stats.guardiansCount > 1 ? "s" : ""} déjà inscrit${stats.guardiansCount > 1 ? "s" : ""} à ${city.name}. Rejoignez la communauté, c'est gratuit.`;
		ctaText = "Créer mon compte";
		ctaLink = "/inscription";
	} else if (stats.guardiansCount === 0 && stats.activeListings === 0) {
		message = `Soyez parmi les premiers gardiens à ${city.name}.`;
		ctaText = "Rejoindre Guardiens";
		ctaLink = "/inscription";
	} else if (stats.activeListings > 0) {
		message = `${stats.activeListings} annonce${stats.activeListings > 1 ? "s" : ""} active${stats.activeListings > 1 ? "s" : ""} à ${city.name} en ce moment.`;
		ctaText = "Voir les annonces";
		ctaLink = `/sits?ville=${city.slug}`;
	} else {
		message = `Trouvez un gardien de confiance à ${city.name}.`;
		ctaText = "Voir les gardiens";
		ctaLink = `/search?ville=${city.slug}`;
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		ref: sentinelRef,
		className: "absolute top-1/2",
		"aria-hidden": "true"
	}), visible && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed bottom-[calc(var(--bottom-nav-h,0px)+var(--cookie-banner-h,0px))] left-0 right-0 z-50 bg-background border-t-2 border-primary shadow-md px-4 py-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-5xl mx-auto flex items-center justify-between gap-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-foreground flex-1",
					children: message
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: ctaLink,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						children: ctaText
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => setDismissed(true),
					className: "text-muted-foreground hover:text-foreground",
					"aria-label": "Fermer",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" })
				})
			]
		})
	})] });
};
var CITY_HERO_IMAGES = {
	annecy: `https://erhccyqevdyevpyctsjj.supabase.co/storage/v1/object/public/property-photos/articles-inline/hero-annecy.webp`,
	lyon: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6c/01._Panorama_de_Lyon_pris_depuis_le_toit_de_la_Basilique_de_Fourvi%C3%A8re.jpg/960px-01._Panorama_de_Lyon_pris_depuis_le_toit_de_la_Basilique_de_Fourvi%C3%A8re.jpg"
};
var trustSignals = [
	{
		icon: BadgeCheck,
		label: "Identité vérifiable"
	},
	{
		icon: MessageCircle,
		label: "Avis croisés"
	},
	{
		icon: ShieldCheck,
		label: "Guardiens est gratuit"
	},
	{
		icon: Mountain,
		label: "Esprit de proximité"
	}
];
function CityHero({ city, h1Title, subtitle, heroImage, heroAlt, department, departmentSlug, trustLabels }) {
	const currentPath = useLocation$1().pathname.replace(/\/+$/, "") || "/";
	const breadcrumbItems = [
		{
			name: "Guardiens",
			item: "https://guardiens.fr/"
		},
		...department && departmentSlug ? [{
			name: department,
			item: `https://guardiens.fr/departement/${departmentSlug}`
		}] : [],
		{
			name: city,
			item: `https://guardiens.fr${currentPath}`
		}
	];
	const cityKey = slugify(city);
	const bgImage = heroImage || CITY_HERO_IMAGES[cityKey];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", {
			type: "application/ld+json",
			dangerouslySetInnerHTML: { __html: JSON.stringify({
				"@context": "https://schema.org",
				"@type": "BreadcrumbList",
				itemListElement: breadcrumbItems.map((item, index) => ({
					"@type": "ListItem",
					position: index + 1,
					...item
				}))
			}) }
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "relative w-full min-h-[420px] md:min-h-[500px] flex items-end overflow-hidden",
			children: [
				bgImage ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: getOptimizedImageUrl(bgImage, 1200, 75),
					alt: heroAlt,
					className: "absolute inset-0 w-full h-full object-cover",
					width: 1920,
					height: 800,
					loading: "eager",
					decoding: "async"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-gradient-to-br from-[hsl(210,50%,15%)] to-[hsl(153,42%,20%)]" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/10" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative z-10 w-full max-w-6xl mx-auto px-4 pb-10 pt-24 md:pb-14",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
							className: "hidden md:block text-sm text-white/70 mb-4",
							"aria-label": "Fil d'Ariane",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
								className: "flex items-center gap-1.5 flex-wrap",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/",
										className: "hover:text-white transition-colors",
										children: "Guardiens"
									}) }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
										className: "text-white/40",
										children: "/"
									}),
									department && departmentSlug && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: `/departement/${departmentSlug}`,
										className: "hover:text-white transition-colors",
										children: department
									}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
										className: "text-white/40",
										children: "/"
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-white font-medium",
										children: city
									}) })
								]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "font-heading text-3xl md:text-5xl font-bold text-white mb-3 leading-tight max-w-3xl drop-shadow-lg",
							children: h1Title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-lg md:text-xl text-white/85 max-w-2xl mb-6",
							children: subtitle
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col sm:flex-row gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/inscription",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "lg",
									className: "gap-2 bg-white text-foreground hover:bg-white/90 font-semibold shadow-lg",
									children: ["Trouver mon gardien", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/inscription",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "lg",
									variant: "outline",
									className: "gap-2 border-white text-white bg-white/15 backdrop-blur-sm hover:bg-white/25",
									children: ["Devenir gardien à ", city]
								})
							})]
						})
					]
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			className: "border-b border-border bg-card",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "max-w-6xl mx-auto px-4 py-3 md:py-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap justify-center gap-3 md:gap-10",
					children: trustLabels ? trustLabels.map((label) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-sm font-medium text-muted-foreground",
						children: label
					}, label)) : trustSignals.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 text-sm text-muted-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(s.icon, { className: "h-4.5 w-4.5 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-medium",
							children: s.label
						})]
					}, s.label))
				})
			})
		})
	] });
}
/** Lot VIL2 : corps éditorial en base dans le gabarit v2 (intro restante, puis sections locales). */
var CityV2Editorial = ({ introRest, markdown }) => {
	if (!introRest && !markdown) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "prose prose-lg prose-neutral max-w-none prose-headings:font-heading prose-headings:text-foreground prose-h2:text-3xl prose-h2:mt-10 prose-h2:mb-5 prose-h3:text-xl prose-p:text-foreground/80 prose-li:text-foreground/80 prose-a:text-primary",
		children: [introRest && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: introRest }), markdown && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownBody, { children: markdown })]
	});
};
var CityPage = () => {
	const { slug } = useParams$1();
	useAlmaCulturalFact({
		surface: "city_page",
		context: { city: slug }
	});
	const cityData = CITIES.find((c) => c.slug === slug);
	const departmentSlug = cityData?.department ? slugify(cityData.department) : null;
	const departmentPageExists = useDepartmentPageExists(departmentSlug);
	const { data: dbPage, isLoading: dbLoading, isError: dbFailed } = useQuery({
		queryKey: ["city-page", slug],
		queryFn: async () => {
			const pre = await takeCityPrefetch(slug);
			if (pre) return pre.row;
			const { data, error } = await supabase.from("seo_city_pages").select("*").eq("slug", slug).eq("published", true).maybeSingle();
			if (error) throw error;
			return data;
		},
		enabled: !!slug && !cityData
	});
	const { data: cityRedirect, isError: redirectFailed } = useQuery({
		queryKey: ["city-redirect", slug],
		enabled: !!slug && !cityData && !dbLoading && !dbFailed && !dbPage,
		staleTime: 3e5,
		queryFn: async () => {
			let current = slug;
			const visited = /* @__PURE__ */ new Set([current]);
			for (let i = 0; i < 5; i++) {
				const { data, error } = await supabase.from("redirects").select("slug_to").eq("scope", "city").eq("slug_from", current).maybeSingle();
				if (error) throw error;
				if (!data?.slug_to || visited.has(data.slug_to)) break;
				current = data.slug_to;
				visited.add(current);
				if (current.startsWith("/")) break;
			}
			return current !== slug ? current : null;
		}
	});
	const { values: contentStats, isLoading: contentStatsLoading } = useContentStats({ citySlug: slug ?? null });
	const cityContent = (0, import_react.useMemo)(() => {
		if (!cityData) return null;
		const raw = getCityContent(cityData.slug);
		if (!raw) return null;
		return {
			...raw,
			subtitle: interpolatePlaceholders(raw.subtitle, contentStats ?? {}),
			articleSections: raw.articleSections.map((s) => ({
				...s,
				content: interpolatePlaceholders(s.content, contentStats ?? {})
			}))
		};
	}, [cityData, contentStats]);
	const dbInterpolated = (0, import_react.useMemo)(() => {
		if (!dbPage) return {
			content: null,
			intro: null
		};
		return {
			content: dbPage.content ? interpolatePlaceholders(dbPage.content, contentStats ?? {}) : null,
			intro: dbPage.intro_text ? interpolatePlaceholders(dbPage.intro_text, contentStats ?? {}) : null
		};
	}, [dbPage, contentStats]);
	const { data: cityGuide, isPending: cityGuidePending } = useQuery({
		queryKey: ["city-guide-link", slug],
		queryFn: async () => {
			const { data } = await supabase.from("city_guides").select("slug, city").eq("slug", slug).eq("published", true).maybeSingle();
			return data;
		},
		enabled: !!slug
	});
	const nearbyWalks = useCityWalks(cityGuide?.slug, 3);
	const cityCoin = useCoinStats(cityGuide?.slug);
	(0, import_react.useEffect)(() => {
		if (contentStatsLoading) return;
		if (!!slug && cityGuidePending || walksPending(cityGuide?.slug, nearbyWalks) || coinPending(cityGuide?.slug, cityCoin)) return;
		if (cityData || !dbLoading && dbPage) {
			window.prerenderReady = true;
			return;
		}
		if (!dbLoading && dbPage === null && cityRedirect === null) window.prerenderReady = true;
	}, [
		cityData,
		dbLoading,
		dbPage,
		contentStatsLoading,
		cityRedirect,
		slug,
		cityGuidePending,
		cityGuide?.slug,
		nearbyWalks,
		cityCoin
	]);
	const stats = useCityStats(cityData?.departmentCode || "", cityData?.name || dbPage?.city || "");
	const { data: departmentPage } = useQuery({
		queryKey: ["city-department-link", dbPage?.department],
		queryFn: async () => {
			const { data } = await supabase.from("seo_department_pages").select("slug, department").eq("department", dbPage.department).eq("published", true).maybeSingle();
			return data;
		},
		enabled: !!dbPage?.department && !cityData
	});
	const { data: relatedArticles = [] } = useQuery({
		queryKey: ["city-articles", cityData?.name || dbPage?.city],
		queryFn: async () => {
			const cityName = cityData?.name || dbPage?.city;
			const { data } = await supabase.from("articles").select("slug, title, excerpt").eq("published", true).or(`city.ilike.%${cityName}%,tags.cs.{${cityName.toLowerCase()}}`).limit(3);
			return data || [];
		},
		enabled: !!(cityData?.name || dbPage?.city)
	});
	const { data: dbDepartmentCode = null } = useQuery({
		queryKey: ["city-db-department-code", dbPage?.department],
		enabled: !cityData && !!dbPage?.department,
		staleTime: 36e5,
		queryFn: async () => {
			const { data, error } = await supabase.from("departements").select("code").eq("nom", dbPage.department).maybeSingle();
			if (error) return null;
			return data?.code ?? null;
		}
	});
	const { data: seoCounts } = useQuery({
		queryKey: ["city-seo-counts", slug],
		enabled: !!cityData && !!slug,
		staleTime: 3e5,
		queryFn: async () => {
			const { data } = await supabase.from("seo_city_pages").select("sitter_count, nearby_sitter_count").eq("slug", slug).eq("published", true).maybeSingle();
			return data ?? null;
		}
	});
	const cityTrackedRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (!slug || cityTrackedRef.current === slug) return;
		if (cityData) {
			if (seoCounts === void 0) return;
			cityTrackedRef.current = slug;
			trackEvent("city_page_viewed", {
				source: `/house-sitting/${slug}`,
				metadata: {
					slug,
					residents: seoCounts?.sitter_count ?? 0,
					proximite: seoCounts?.nearby_sitter_count ?? 0
				}
			});
			return;
		}
		if (dbLoading || !dbPage) return;
		cityTrackedRef.current = slug;
		trackEvent("city_page_viewed", {
			source: `/house-sitting/${slug}`,
			metadata: {
				slug,
				residents: dbPage.sitter_count ?? 0,
				proximite: dbPage.nearby_sitter_count ?? 0
			}
		});
	}, [
		slug,
		cityData,
		seoCounts,
		dbLoading,
		dbPage
	]);
	if (cityData && isCityV2Active(cityData.slug)) {
		const v2 = resolveCityV2(cityData.slug, cityData.name, null);
		const v2Faq = pilotFaq(cityData.name, v2);
		const sections = (cityContent?.articleSections ?? []).filter((sec) => !V2_REDUNDANT_SECTION.test(sec.title.trim()));
		const heroSrc = CITY_HERO_IMAGES[cityData.slug];
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CityPageMeta, {
				city: cityData,
				ready: !contentStatsLoading
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CitySchemaOrg, {
				city: cityData,
				faqItems: v2Faq
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CityPilotV2Body, {
				page: {
					slug: cityData.slug,
					city: cityData.name,
					department: cityData.department,
					h1_title: cityData.h1,
					sitter_count: seoCounts?.sitter_count ?? 0,
					nearby_sitter_count: seoCounts?.nearby_sitter_count ?? 0,
					latitude: cityData.coordinates.lat,
					longitude: cityData.coordinates.lng
				},
				intro: pilotIntro(cityData.name, v2),
				guide: v2.guide,
				faq: v2Faq,
				cover: heroSrc ? {
					src: heroSrc,
					alt: cityContent?.heroAlt || cityData.heroImageAlt || `Vue de ${cityData.name}`
				} : null,
				editorial: sections.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CityArticleBody, { sections }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocalSpotsGrid, { city: cityData }),
				departmentCode: cityData.departmentCode,
				departmentPage: departmentPageExists && departmentSlug ? {
					slug: departmentSlug,
					department: cityData.department
				} : null,
				cityGuide: cityGuide ?? null,
				localBlocks: cityGuide ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [cityCoin.data && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					"data-testid": "city-coin",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CoinCarnet, {
						stats: cityCoin.data,
						guideSlug: cityGuide.slug,
						city: cityGuide.city,
						variant: "city"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NearbyWalksBlock, {
					guideSlug: cityGuide.slug,
					city: cityGuide.city,
					source: "city_page"
				})] }) : null
			})
		] });
	}
	if (cityData) {
		const content = cityContent;
		const staticNearbyMention = buildNearbyMention(cityData.name, seoCounts?.sitter_count ?? 0, seoCounts?.nearby_sitter_count ?? 0);
		const revised = REVISED_CITY_SLUGS.has(cityData.slug);
		const faqItems = revised && content?.faq?.length ? content.faq : cityData.slug === "lyon" ? [
			{
				q: "Comment rencontrer un gardien avant de confier ma maison ?",
				a: "Après avoir accepté une candidature, vous organisez une rencontre directement via la messagerie Guardiens. La plupart des propriétaires à Lyon choisissent un café de quartier ou une visite du logement. Cette étape est facultative."
			},
			{
				q: "Que se passe-t-il en cas d'urgence ou d'imprévu ?",
				a: "Le gardien suit le guide de la maison. En cas de problème vétérinaire, le gardien contacte la clinique indiquée dans le guide de la maison. En cas de problème technique, il suit les consignes laissées par le propriétaire."
			},
			{
				q: "Comment fonctionne la vérification d'identité à Lyon ?",
				a: "La vérification d'identité est ouverte à tous les membres. Vous envoyez une pièce d'identité, elle est analysée automatiquement, et les dossiers qui ne passent pas ce premier contrôle sont revus par l'équipe. Les profils validés affichent l'écusson « Identité vérifiée ». Les avis croisés après chaque garde et les badges de fiabilité complètent le dispositif de confiance."
			},
			{
				q: "Puis-je publier une annonce pour un chien ET un chat ?",
				a: "Absolument. Votre annonce peut inclure tous vos animaux. Les gardiens qui postulent voient la composition exacte de votre foyer et décident en connaissance de cause."
			},
			{
				q: "Combien de temps à l'avance faut-il publier mon annonce ?",
				a: "Pour les vacances d'été à Lyon, nous recommandons un mois à l'avance. Pour un week-end, une à deux semaines suffisent. Plus l'annonce est publiée tôt, plus vous recevez de candidatures de qualité."
			},
			{
				q: "Que faire si mon gardien annule au dernier moment ?",
				a: "Votre annonce est republiée si la garde n'a pas encore commencé, et de nouveaux gardiens peuvent postuler. Le système de fiabilité pénalise les annulations répétées."
			},
			{
				q: "Comment se passe la remise des clés à Lyon ?",
				a: "Le jour du départ, ou lors d'une rencontre préalable si vous en organisez une, vous remettez les clés en main propre à votre gardien. Certains propriétaires lyonnais laissent un double dans une boîte à clés sécurisée."
			},
			{
				q: "Guardiens fonctionne-t-il pour les gardes de plusieurs semaines ?",
				a: "Oui. La plateforme est conçue pour les gardes de toute durée, du week-end prolongé aux absences de plusieurs semaines. Les gardiens indiquent leurs disponibilités sur leur profil."
			}
		] : [
			{
				q: `Comment trouver un gardien de maison à ${cityData.name} ?`,
				a: `Sur Guardiens, vous publiez une annonce et les gardiens disponibles à ${cityData.name} et ses environs postulent directement. La vérification d'identité est ouverte à tous les membres : la pièce envoyée est analysée automatiquement, les dossiers qui ne passent pas sont revus par l'équipe, et les profils validés affichent l'écusson « Identité vérifiée ». Regardez cet écusson sur les profils avant de choisir.`
			},
			{
				q: `Combien coûte Guardiens à ${cityData.name} ?`,
				a: "Guardiens est gratuit, pour les propriétaires comme pour les gardiens, et aucune commission n'est prélevée sur les gardes."
			},
			{
				q: `Que se passe-t-il en cas d'urgence pendant la garde à ${cityData.name} ?`,
				a: `Le gardien suit les consignes du guide de la maison : vétérinaire habituel, clinique d'urgence, contacts et personne relais. Le réseau de gardiens d'urgence ouvrira dès que la ville comptera assez de gardiens expérimentés.`
			},
			{
				q: `Comment se passe une garde à domicile à ${cityData.name} ?`,
				a: `Le gardien s'installe chez vous et s'occupe de vos animaux dans leur environnement habituel. L'échange se fait en temps et en services, et Guardiens est gratuit.`
			},
			{
				q: `Comment devenir gardien à ${cityData.name} ?`,
				a: `Inscrivez-vous, complétez votre profil et faites vérifier votre identité. Vous pourrez ensuite postuler aux gardes disponibles ${departmentIn(cityData.department)}. L'inscription est gratuite.`
			}
		];
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CityPageMeta, {
				city: cityData,
				ready: !contentStatsLoading
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CitySchemaOrg, {
				city: cityData,
				faqItems
			}),
			(() => {
				if (!!CITY_HERO_IMAGES[cityData.slug]) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CityHero, {
					city: cityData.name,
					h1Title: cityData.h1,
					subtitle: content?.subtitle || (stats.guardiansCount > 0 ? `${stats.guardiansCount} gardien${stats.guardiansCount > 1 ? "s" : ""} inscrit${stats.guardiansCount > 1 ? "s" : ""} ${departmentIn(cityData.department)} · Guardiens est gratuit` : `Gardiens inscrits ${departmentIn(cityData.department)} · Guardiens est gratuit`),
					heroAlt: cityData.heroImageAlt || `House-sitting à ${cityData.name}`,
					department: cityData.department,
					departmentSlug: departmentPageExists ? departmentSlug ?? void 0 : void 0,
					trustLabels: revised ? [
						"Rencontre possible avant la garde",
						"Avis croisés",
						"Garde non rémunérée",
						"Identité vérifiable"
					] : void 0
				});
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageBreadcrumb, { items: [{
					label: "Nos villes",
					href: "/house-sitting"
				}, { label: cityData.name }] }) });
			})(),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-h-screen bg-background relative",
				children: [
					!CITY_HERO_IMAGES[cityData.slug] && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "max-w-5xl mx-auto px-4 py-16",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "font-heading text-3xl md:text-5xl font-bold text-foreground mb-6",
								children: cityData.h1
							}),
							content && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-lg text-foreground/80 max-w-3xl leading-relaxed mb-4 font-body",
								children: content.subtitle
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-lg text-muted-foreground max-w-3xl leading-relaxed mb-6",
								children: [stats.guardiansCount > 0 ? `${stats.guardiansCount} gardien${stats.guardiansCount > 1 ? "s" : ""} inscrit${stats.guardiansCount > 1 ? "s" : ""} ${departmentIn(cityData.department)}` : `Gardiens inscrits ${departmentIn(cityData.department)}`, revised ? "" : " · Guardiens est gratuit"]
							}),
							staticNearbyMention && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-muted-foreground max-w-3xl leading-relaxed mb-6 -mt-3",
								children: staticNearbyMention
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-3 mb-8",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
									variant: "secondary",
									className: "text-sm px-4 py-2 gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-4 w-4" }), "Vérification d'identité"]
								}), !revised && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
									variant: "outline",
									className: "text-sm px-4 py-2 gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: "h-4 w-4" }), "Guardiens est gratuit"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col sm:flex-row gap-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: `/recherche-gardiens?ville=${encodeURIComponent(cityData.name)}`,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											size: "lg",
											className: "gap-2",
											children: [
												"Voir les gardiens à ",
												cityData.name,
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })
											]
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: `/annonces?ville=${encodeURIComponent(cityData.name)}`,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											size: "lg",
											variant: "outline",
											className: "gap-2",
											children: ["Voir les gardes autour de ", cityData.name]
										})
									}),
									revised ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/inscription?role=owner",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "lg",
											variant: "outline",
											className: "gap-2",
											children: "Publier mon annonce de garde"
										})
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/gardien-urgence",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											size: "lg",
											variant: "outline",
											className: "gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Siren, { className: "h-4 w-4" }), "Gardien d'urgence"]
										})
									})
								]
							})
						]
					}),
					cityGuide && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
						className: "max-w-5xl mx-auto px-4 py-6",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: `/guides/${cityGuide.slug}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
								className: "hover:shadow-md transition-shadow",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "p-4 flex items-center gap-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Compass, { className: "h-5 w-5 text-primary" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-semibold text-sm text-foreground",
											children: GUIDE_OVERRIDES[cityGuide.slug] ? `Sortir avec un chien à ${cityGuide.city}` : `Guide du gardien à ${cityGuide.city}`
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground",
											children: GUIDE_OVERRIDES[cityGuide.slug] ? "Règles de laisse sourcées et adresses utiles" : "Parcs, balades, vétos, cafés dog-friendly…"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4 text-muted-foreground ml-auto" })
									]
								})
							})
						})
					}),
					cityGuide && cityCoin.data && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "max-w-5xl mx-auto px-4 py-6",
						"data-testid": "city-coin",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CoinCarnet, {
							stats: cityCoin.data,
							guideSlug: cityGuide.slug,
							city: cityGuide.city,
							variant: "city"
						})
					}),
					cityGuide && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "max-w-5xl mx-auto px-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NearbyWalksBlock, {
							guideSlug: cityGuide.slug,
							city: cityGuide.city,
							source: "city_page"
						})
					}),
					content && content.articleSections.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
						className: "max-w-5xl mx-auto px-4 py-6 md:py-12 border-t border-border",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CityArticleBody, { sections: content.articleSections })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
						className: "max-w-5xl mx-auto px-4 py-6",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HouseSittingGuideInsert, {})
					}),
					revised ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "max-w-5xl mx-auto px-4 py-6 md:py-12 border-t border-border",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-heading text-2xl font-bold text-foreground mb-6",
							children: "Ce que Guardiens apporte, et ce qui se convient entre vous"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid md:grid-cols-3 gap-6 text-sm text-muted-foreground",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-semibold text-foreground",
										children: "Choisir en connaissance de cause"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Profils, avis croisés après les gardes et vérification d'identité ouverte à tous. Un écusson renseigne sur l'identité : échangez avec la personne, et rencontrez-la si vous le souhaitez, avant de confier vos clés." })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-semibold text-foreground",
										children: "Une garde en échange du logement"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
										"Le gardien est hébergé chez vous en échange de la garde. Les frais éventuels se conviennent entre vous. Guardiens est gratuit, nos engagements sont sur la page ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: "/tarifs",
											className: "text-primary underline underline-offset-4",
											children: "Nos engagements"
										}),
										"."
									] })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-semibold text-foreground",
										children: "Un accord écrit et un plan B"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Tâches, présence, contacts, vétérinaire et personne relais se notent dans l'accord. La disponibilité se convient avec chaque gardien, et le réseau de gardiens d'urgence ouvrira dès que la ville comptera assez de gardiens expérimentés." })]
								})
							]
						})]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "max-w-5xl mx-auto px-4 py-6 md:py-12 border-t border-border",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "font-heading text-2xl font-bold text-foreground mb-6",
							children: [
								"Pourquoi choisir Guardiens à ",
								cityData.name,
								" ?"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid md:grid-cols-3 gap-6",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-6 w-6 text-primary" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "font-semibold text-foreground",
											children: "Vérification d'identité"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm text-muted-foreground",
											children: "Vérification d'identité ouverte à tous (analyse automatique, revue par l'équipe si besoin), avis croisés détaillés, écussons de fiabilité. Regardez l'écusson « Identité vérifiée » avant de confier vos clés."
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: "h-6 w-6 text-primary" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "font-semibold text-foreground",
											children: "Guardiens est gratuit"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm text-muted-foreground",
											children: "Aucune commission n'est prélevée sur les gardes. Le gardien vit chez vous et s'occupe de vos animaux dans leur environnement."
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Siren, { className: "h-6 w-6 text-primary" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "font-semibold text-foreground",
											children: "Un réseau qui se construit"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-sm text-muted-foreground",
											children: [
												"Le réseau de ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
													to: "/gardien-urgence",
													className: "text-primary hover:underline",
													children: "gardiens d'urgence"
												}),
												" ouvrira à ",
												cityData.name,
												" dès que la ville comptera assez de gardiens expérimentés."
											]
										})
									]
								})
							]
						})]
					}) }),
					!revised && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocalExpertise, { city: cityData }),
					!revised && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocalSpotsGrid, { city: cityData }),
					content && content.nearbyTowns.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "max-w-5xl mx-auto px-4 py-6 md:py-12 border-t border-border",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
								className: "font-heading text-2xl font-bold text-foreground mb-4",
								children: ["Aussi disponible autour de ", cityData.name]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground mb-4",
								children: revised ? `Vous pouvez publier une annonce dans ces communes autour de ${cityData.name}, la disponibilité des gardiens varie selon le secteur.` : `Les gardiens Guardiens couvrent ${cityData.name} et ses communes alentour.`
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap gap-2",
								children: content.nearbyTowns.map((town) => {
									const townSlug = town.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
									const linked = CITIES.find((c) => c.slug === townSlug);
									if (linked) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: `/house-sitting/${linked.slug}`,
										className: "inline-flex",
										"aria-label": `Voir la page house-sitting à ${linked.name}`,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
											variant: "outline",
											className: "text-sm px-3 py-1 hover:bg-primary/5 hover:border-primary/40 transition-colors cursor-pointer",
											children: town
										})
									}, town);
									return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										variant: "outline",
										className: "text-sm px-3 py-1",
										children: town
									}, town);
								})
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CitySittersGrid, {
						city: cityData.name,
						citySlug: cityData.slug,
						aggregateCities: null,
						departmentCode: cityData.departmentCode,
						cityLat: cityData.coordinates.lat,
						cityLng: cityData.coordinates.lng
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocalNetworkGrid, {
						current: cityData,
						allCities: CITIES
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NearbyCityLinks, {
						department: cityData.department,
						currentSlug: cityData.slug
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DepartmentAssociations, { departementName: cityData.department }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "max-w-5xl mx-auto px-4 py-6 md:py-12 border-t border-border",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "font-heading text-2xl font-bold text-foreground mb-6",
							children: ["Questions fréquentes sur le house-sitting à ", cityData.name]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Accordion, {
							type: "single",
							collapsible: true,
							className: "w-full",
							children: faqItems.map((faq, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AccordionItem, {
								value: `faq-${i}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordionTrigger, {
									className: "text-left",
									children: faq.q
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordionContent, { children: faq.a })]
							}, i))
						})]
					}),
					relatedArticles.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "max-w-5xl mx-auto px-4 py-6 md:py-12 border-t border-border",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "font-heading text-2xl font-bold text-foreground mb-6",
							children: ["Articles sur ", cityData.name]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid gap-2 md:gap-4 md:grid-cols-3",
							children: relatedArticles.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: `/actualites/${a.slug}`,
								className: "group",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
									className: "h-full hover:shadow-md transition-shadow",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
										className: "p-5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2 mb-2",
											children: a.title
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm text-muted-foreground line-clamp-2",
											children: a.excerpt
										})]
									})
								})
							}, a.slug))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
						className: "max-w-5xl mx-auto px-4 py-8 border-t border-border",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap justify-center gap-x-4 gap-y-2 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: `/guides/${cityData.slug}`,
									className: "text-primary hover:underline",
									children: GUIDE_OVERRIDES[cityData.slug] ? `Sortir avec un chien à ${cityData.name} →` : `Guide local de ${cityData.name} →`
								}),
								departmentPageExists && departmentSlug && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: `/departement/${departmentSlug}`,
									className: "text-primary hover:underline",
									children: [
										"House-sitting ",
										departmentIn(cityData.department),
										" →"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/guides",
									className: "text-primary hover:underline",
									children: "Tous les guides locaux →"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/tarifs",
									className: "text-primary hover:underline",
									children: "Voir nos engagements →"
								}),
								revised ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/actualites/preparer-maison-avant-garde",
									className: "text-primary hover:underline",
									children: "Préparer sa maison avant une garde →"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/gardien-urgence",
									className: "text-primary hover:underline",
									children: "Gardiens d'urgence →"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/faq",
									className: "text-primary hover:underline",
									children: "FAQ complète →"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/a-propos",
									className: "text-primary hover:underline",
									children: "À propos de Guardiens →"
								})
							]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "max-w-5xl mx-auto px-4 py-8 md:py-16 text-center border-t border-border",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-heading text-2xl md:text-3xl font-bold text-foreground mb-4",
								children: revised ? `Organiser votre garde à ${cityData.name}` : "Prêt à partir l'esprit libre ?"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-muted-foreground mb-8 max-w-xl mx-auto",
								children: revised ? "Décrivez votre logement, vos animaux et vos dates, puis échangez avec les gardiens qui postulent." : "Publiez votre annonce : une photo et vos dates suffisent. Guardiens est gratuit."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col sm:flex-row items-center justify-center gap-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/inscription?role=owner",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										size: "lg",
										className: "gap-2",
										children: ["Créer mon annonce", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/inscription?role=sitter",
									className: "text-sm text-primary hover:underline",
									children: "Je suis gardien, je m'inscris →"
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StickyCTA, {
						city: cityData,
						stats
					})
				]
			})
		] });
	}
	if (dbFailed || redirectFailed) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicLoadError, {});
	if (dbLoading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen bg-background",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-5xl mx-auto px-4 py-16",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-10 w-3/4 mb-4" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-24 w-full mb-8" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-3 gap-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-32" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-32" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-32" })
					]
				})
			]
		})
	});
	if (!dbPage) {
		if (cityRedirect === void 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "min-h-screen bg-background",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "max-w-5xl mx-auto px-4 py-16",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-10 w-3/4 mb-4" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-24 w-full mb-8" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-3 gap-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-32" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-32" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-32" })
						]
					})
				]
			})
		});
		if (cityRedirect) {
			const target = cityRedirect.startsWith("/") ? cityRedirect : `/house-sitting/${cityRedirect}`;
			const isPrerender = typeof navigator !== "undefined" && /Prerender/i.test(navigator.userAgent);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
				title: "Page ville déplacée",
				description: "Cette page a été regroupée avec la page ville correspondante.",
				path: target,
				canonical: `https://guardiens.fr${target}`,
				statusCode: 301,
				prerenderHeader: `Location: https://guardiens.fr${target}`
			}), !isPrerender && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, {
				to: target,
				replace: true
			})] });
		}
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotFound, {});
	}
	const dbNoindex = dbPage.noindex === true;
	const dbNearbyMention = buildNearbyMention(dbPage.city, dbPage.sitter_count ?? 0, dbPage.nearby_sitter_count ?? 0);
	const dbRevision = DB_CITY_REVISIONS[dbPage.slug];
	const dbV2 = isCityV2Active(dbPage.slug) ? resolveCityV2(dbPage.slug, dbPage.city, dbInterpolated.intro) : null;
	const dbFaqItems = dbV2 ? pilotFaq(dbPage.city, dbV2) : dbRevision ? dbRevision.faq : [
		{
			q: `Comment trouver un gardien de maison à ${dbPage.city} ?`,
			a: `Sur Guardiens, vous publiez une annonce et les gardiens disponibles à ${dbPage.city} et ses environs postulent directement. La vérification d'identité est ouverte à tous les membres : la pièce envoyée est analysée automatiquement, les dossiers qui ne passent pas sont revus par l'équipe, et les profils validés affichent l'écusson « Identité vérifiée ». Regardez cet écusson sur les profils avant de choisir.`
		},
		{
			q: `Combien coûte Guardiens à ${dbPage.city} ?`,
			a: "Guardiens est gratuit, pour les propriétaires comme pour les gardiens, et aucune commission n'est prélevée sur les gardes."
		},
		{
			q: `Que se passe-t-il en cas d'urgence pendant la garde à ${dbPage.city} ?`,
			a: `Le gardien suit les consignes du guide de la maison : vétérinaire habituel, clinique d'urgence, contacts et personne relais. Le réseau de gardiens d'urgence ouvrira dès que la ville comptera assez de gardiens expérimentés.`
		},
		{
			q: `Comment se passe une garde à domicile à ${dbPage.city} ?`,
			a: `Le gardien s'installe chez vous et s'occupe de vos animaux dans leur environnement habituel. L'échange se fait en temps et en services, et Guardiens est gratuit.`
		},
		{
			q: `Comment devenir gardien à ${dbPage.city} ?`,
			a: `Inscrivez-vous, complétez votre profil et faites vérifier votre identité. Vous pourrez ensuite postuler aux gardes disponibles ${departmentIn(dbPage.department)}. L'inscription est gratuite.`
		}
	];
	const dbSchemaGraph = !dbNoindex ? [{
		"@type": "Service",
		name: `House-sitting à ${dbPage.city}`,
		description: dbPage.meta_description,
		serviceType: ["House Sitting", "Pet Sitting"],
		provider: {
			"@type": "Organization",
			name: "Guardiens",
			url: "https://guardiens.fr"
		},
		areaServed: {
			"@type": "City",
			name: dbPage.city,
			containedInPlace: {
				"@type": "Country",
				name: "France"
			}
		},
		offers: {
			"@type": "Offer",
			price: "0",
			priceCurrency: "EUR",
			description: "Guardiens est gratuit."
		}
	}, {
		"@type": "FAQPage",
		mainEntity: dbFaqItems.map((f) => ({
			"@type": "Question",
			name: f.q,
			acceptedAnswer: {
				"@type": "Answer",
				text: f.a
			}
		}))
	}] : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CityPageMeta, {
			noindex: dbNoindex,
			metaTitle: dbPage.meta_title,
			ready: !contentStatsLoading,
			city: {
				slug: dbPage.slug,
				name: dbPage.city,
				department: dbPage.department,
				departmentCode: "",
				coordinates: {
					lat: 0,
					lng: 0
				},
				zoneProfile: "urbain",
				keywordPrimary: "",
				keywordSecondary: [],
				h1: dbPage.h1_title,
				metaDescription: dbPage.meta_description,
				localSpots: [],
				riskProfile: [],
				expertiseTips: [],
				heroImageAlt: ""
			}
		}),
		dbSchemaGraph && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", {
			type: "application/ld+json",
			dangerouslySetInnerHTML: { __html: JSON.stringify({
				"@context": "https://schema.org",
				"@graph": dbSchemaGraph
			}) }
		}),
		dbV2 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CityPilotV2Body, {
			page: dbPage,
			intro: pilotIntro(dbPage.city, dbV2),
			guide: dbV2.guide,
			faq: dbFaqItems,
			cover: dbPage.cover_image_url ? {
				src: wikimediaThumb(dbPage.cover_image_url),
				alt: dbPage.hero_image_alt || `Vue de ${dbPage.city}`,
				original: dbPage.cover_image_url
			} : null,
			editorial: dbV2.guide ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CityV2Editorial, {
				introRest: dbV2.introRest,
				markdown: trimCityEditorial(dbInterpolated.content)
			}),
			departmentCode: dbDepartmentCode ?? null,
			departmentPage: departmentPage ?? null,
			cityGuide: cityGuide ?? null,
			localBlocks: cityGuide ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [cityCoin.data && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				"data-testid": "city-coin",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CoinCarnet, {
					stats: cityCoin.data,
					guideSlug: cityGuide.slug,
					city: cityGuide.city,
					variant: "city"
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NearbyWalksBlock, {
				guideSlug: cityGuide.slug,
				city: cityGuide.city,
				source: "city_page"
			})] }) : null
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-h-screen bg-background",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageBreadcrumb, { items: [{
					label: "Nos villes",
					href: "/house-sitting"
				}, { label: dbPage.city }] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "max-w-5xl mx-auto px-4 py-12",
					children: [
						dbPage.cover_image_url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: wikimediaThumb(dbPage.cover_image_url),
							alt: dbPage.hero_image_alt || `Vue de ${dbPage.city}`,
							loading: "eager",
							fetchPriority: "high",
							decoding: "async",
							onError: (e) => {
								const img = e.currentTarget;
								if (img.dataset.fallback !== "1" && img.src !== dbPage.cover_image_url) {
									img.dataset.fallback = "1";
									img.src = dbPage.cover_image_url;
									return;
								}
								img.style.display = "none";
							},
							className: "w-full h-56 md:h-80 object-cover rounded-2xl shadow-sm"
						}),
						dbPage.cover_image_url && (wikimediaCredit(dbPage.cover_image_url) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CityPhotoCredit, {
							url: dbPage.cover_image_url,
							className: "mb-6"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mb-8",
							"aria-hidden": "true"
						})),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "font-heading text-3xl md:text-5xl font-bold text-foreground mb-6",
							children: dbPage.h1_title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-lg text-muted-foreground max-w-3xl leading-relaxed mb-8",
							children: dbInterpolated.intro
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-4 mb-8",
							children: [(dbPage.sitter_count ?? 0) > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
								variant: "secondary",
								className: "text-base px-4 py-2 gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "h-4 w-4" }),
									dbPage.sitter_count,
									" gardien",
									dbPage.sitter_count > 1 ? "s" : "",
									" inscrit",
									dbPage.sitter_count > 1 ? "s" : ""
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
								variant: "outline",
								className: "text-base px-4 py-2 gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: "h-4 w-4" }), "Inscription avec une adresse email"]
							})]
						}),
						dbNearbyMention && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-muted-foreground mb-8 -mt-4",
							children: dbNearbyMention
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col sm:flex-row gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/inscription",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "lg",
									className: "gap-2",
									children: [
										"Je cherche un gardien à ",
										dbPage.city,
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })
									]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/inscription",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "lg",
									variant: "outline",
									className: "gap-2",
									children: [
										"Je veux garder à ",
										dbPage.city,
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })
									]
								})
							})]
						})
					]
				}),
				dbInterpolated.content && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
					className: "max-w-3xl mx-auto px-4 py-10",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("article", {
						className: "prose prose-lg prose-neutral max-w-none prose-headings:font-heading prose-headings:text-foreground prose-h2:text-3xl prose-h2:mt-12 prose-h2:mb-5 prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-3 prose-h3:text-foreground prose-p:text-foreground/80 prose-p:leading-relaxed prose-li:text-foreground/80 prose-strong:text-foreground prose-a:text-primary prose-a:no-underline hover:prose-a:underline",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownBody, { children: dbInterpolated.content })
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
					className: "max-w-5xl mx-auto px-4 py-6",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HouseSittingGuideInsert, {})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CitySittersGrid, {
					city: dbPage.city,
					citySlug: dbPage.slug,
					aggregateCities: dbPage.aggregate_cities ?? null,
					departmentCode: dbDepartmentCode,
					cityLat: dbPage.latitude ?? null,
					cityLng: dbPage.longitude ?? null
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NearbyCityLinks, {
					department: dbPage.department,
					currentSlug: dbPage.slug
				}),
				(cityGuide || departmentPage) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
					className: "max-w-5xl mx-auto px-4 py-6",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-4",
						children: [cityGuide && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: `/guides/${cityGuide.slug}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
								className: "hover:shadow-md transition-shadow",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "p-4 flex items-center gap-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Compass, { className: "h-5 w-5 text-primary" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-semibold text-sm text-foreground",
											children: dbRevision && GUIDE_OVERRIDES[cityGuide.slug] ? `Sortir avec un chien à ${cityGuide.city}` : `Guide du gardien à ${cityGuide.city}`
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground",
											children: dbRevision && GUIDE_OVERRIDES[cityGuide.slug] ? "Règles de laisse sourcées et adresses utiles" : "Parcs, balades, vétos, cafés dog-friendly…"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4 text-muted-foreground ml-auto" })
									]
								})
							})
						}), departmentPage && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: `/departement/${departmentPage.slug}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
								className: "hover:shadow-md transition-shadow",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "p-4 flex items-center gap-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, { className: "h-5 w-5 text-primary" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "font-semibold text-sm text-foreground",
											children: ["House-sitting ", departmentIn(departmentPage.department)]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground",
											children: "Toutes les villes du département"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4 text-muted-foreground ml-auto" })
									]
								})
							})
						})]
					})
				}),
				cityGuide && cityCoin.data && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "max-w-5xl mx-auto px-4 py-6",
					"data-testid": "city-coin",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CoinCarnet, {
						stats: cityCoin.data,
						guideSlug: cityGuide.slug,
						city: cityGuide.city,
						variant: "city"
					})
				}),
				cityGuide && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "max-w-5xl mx-auto px-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NearbyWalksBlock, {
						guideSlug: cityGuide.slug,
						city: cityGuide.city,
						source: "city_page"
					})
				}),
				(!dbNoindex || dbRevision) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "max-w-5xl mx-auto px-4 py-6 md:py-12 border-t border-border",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "font-heading text-2xl font-bold text-foreground mb-6",
						children: ["Questions fréquentes sur le house-sitting à ", dbPage.city]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Accordion, {
						type: "single",
						collapsible: true,
						className: "w-full",
						children: dbFaqItems.map((faq, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AccordionItem, {
							value: `db-faq-${i}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordionTrigger, {
								className: "text-left",
								children: faq.q
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordionContent, { children: faq.a })]
						}, i))
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "max-w-5xl mx-auto px-4 py-16 text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "font-heading text-2xl md:text-3xl font-bold text-foreground mb-4",
							children: ["Rejoignez la communauté Guardiens à ", dbPage.city]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-muted-foreground mb-8 max-w-xl mx-auto",
							children: dbRevision ? "Décrivez votre logement, vos animaux et vos dates, puis échangez avec les gardiens qui postulent avant de choisir." : "Que vous soyez propriétaire ou gardien, rejoignez un réseau de confiance basé sur la proximité et le partage."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/inscription",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "lg",
								className: "gap-2",
								children: ["Créer mon compte", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground mt-3",
							children: "Inscription par email · Guardiens est gratuit"
						})
					]
				})
			]
		})
	] });
};
//#endregion
export { CityPage as default };
