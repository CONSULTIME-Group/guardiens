import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { o as useNavigate$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { n as PRESS_ARTICLE_URL, r as PageMeta, t as HOME_OG_IMAGE } from "./PageMeta-DRTp4tER.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { i as lavisProps, r as isLookOn, t as LOOK_ART } from "./lookPreview-BVTqDLEb.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { i as i18n, o as useTranslation } from "./react-DN1aXhBb.mjs";
import { c as trackEvent, n as describeHomeClick } from "./analytics-B-PSPMub.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { i as fetchMyProfile, m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { a as SEASON_SIGNATURE, c as seasonalArt, r as SEASON_GREETINGS, s as currentDressing, t as SEASON_ART } from "./seasonDressing-B0pn6uBm.mjs";
import { n as HeroSnowdrift, t as HeroSnow } from "./HeroSnow-C6A4b8sn.mjs";
import { t as useShellMode } from "./useShellMode-DnfrtgeK.mjs";
import { r as PublicHeader } from "./PublicHeader-LdIbaFps.mjs";
import { n as SOCIAL_LINKS, t as PublicFooter } from "./PublicFooter-D6iW-Xt0.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { i as inferMissionCategory } from "./missionCategories-CoPyOVKo.mjs";
import { n as storageImageSrcSet, r as storageImageUrl } from "./storageImage-nyidlxFN.mjs";
import { n as spot_jeux_480_default } from "./spot-jeux-480-CprnszpP.mjs";
import { g as outingDateLabel } from "./outings-qYWPA0yY.mjs";
import { n as proofExcerpt, t as displayName } from "./socialProofDisplay-jP91_lb6.mjs";
import { o as homeListingPlace } from "./homeListingPlace-Bnl3GsTD.mjs";
import { r as haversineDistance, t as geocodeCity } from "./geocode--nw7k58q.mjs";
import { t as communityTotals } from "./community-totals-b0jkiQvS.mjs";
import { t as univers_gardes_320_default } from "./univers-gardes-320-Bjfpt9sg.mjs";
import { n as visibleToPublic } from "./missionSensitivity-DFgm-foJ.mjs";
import { t as es_vide_promenade_384_default } from "./es-vide-promenade-384-C0S0vZ-j.mjs";
import { i as applyOpenPublicSitFilter, n as PUBLIC_OPEN_SITS, o as publicSitPeriod, t as PERIOD_AS_DATES } from "./publicOpenSits-BpSNlKH4.mjs";
import { t as univers_entraide_320_default } from "./univers-entraide-320-BwQYLITH.mjs";
import { t as usePublicStats } from "./usePublicStats-B3o7eOIp.mjs";
import { s as fetchUpcomingOutings } from "./outingsData-BDuefYUl.mjs";
import { n as HOME_BTN_SECONDARY, r as homeCtaTarget, t as HOME_BTN_PRIMARY } from "./homeCta-BtG1PSMp.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/Landing-DkTO4jU4.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
i18n.addResourceBundle("fr", "common", JSON.parse("{\"landing\":{\"hero\":{\"eyebrow\":\"Gardes · Coups de main · Urgences\",\"h1\":\"Garde de maison et d'animaux, entraide et sorties\",\"title_main\":\"Près de chez vous, il y a toujours quelqu'un.\",\"motto\":\"Tout commence par un échange, et finit par une rencontre.\",\"lede\":\"Quelqu'un pour garder votre maison et vos animaux quand vous partez. Quelqu'un pour un coup de main, une balade ou une partie de belote le reste de l'année. La rencontre se décide entre vous.\",\"cta_owner\":\"Publier mon annonce de garde\",\"cta_sitter\":\"Demander un coup de main\",\"cta_aid\":\"Je cherche ou je propose un coup de main →\",\"kpi_houses\":\"maisons gardées\",\"kpi_animals\":\"animaux accompagnés\",\"kpi_members\":\"inscrits\",\"kpi_missions\":\"coups de main publiés\",\"chip_identity\":\"Identité vérifiable\",\"chip_reviews\":\"Avis croisés\",\"chip_affinity\":\"Affinité calculée\",\"chip_guides\":\"Guides fournis\",\"cta_member_owner\":\"Publier une annonce\",\"cta_member_sitter\":\"Proposer un coup de main\",\"cta_member_search\":\"Trouver une garde\",\"nearby_title\":\"Qui est près de chez vous ?\",\"cta_signup\":\"Créer mon compte gratuitement\"},\"toc\":{\"aria\":\"Sommaire de la page\",\"title\":\"Sommaire\",\"care_aid\":\"Garde & entraide\",\"how\":\"Comment ça marche\",\"aid\":\"Entraide\",\"trust\":\"Pourquoi Guardiens\",\"testimonials\":\"Témoignages\",\"story\":\"Notre histoire\",\"cities\":\"Guides & villes\",\"faq\":\"FAQ\",\"numbers\":\"Chiffres\",\"international\":\"International\",\"matching\":\"Affinité\",\"pros\":\"Pros\"},\"usages\":{\"eyebrow\":\"Ce qu'on fait ensemble\",\"title\":\"Des gardes, et des coups de main.\",\"lede\":\"Le house-sitting d'un côté, les coups de main entre membres de l'autre. À vous de choisir, l'un, l'autre, ou les deux.\",\"owner\":{\"tag\":\"Propriétaires\",\"title\":\"Partir l'esprit léger.\",\"text\":\"Un gardien qui vous correspond veille sur votre maison et vos animaux. Vous pouvez le rencontrer avant de partir, puis vous choisissez.\",\"badge\":\"Entre particuliers\",\"cta\":\"Je cherche un gardien →\"},\"sitter\":{\"tag\":\"Gardiens\",\"title\":\"Garder, et découvrir.\",\"text\":\"Vivez dans des maisons, prenez soin des animaux et découvrez chaque lieu de l'intérieur. Une garde, c'est aussi un voyage.\",\"cta\":\"Je veux garder →\"},\"mutual\":{\"badge\":\"Entre membres\",\"tag\":\"Entraide, indépendante de la garde\",\"title\":\"Un coup de main, un échange.\",\"text\":\"Arroser un potager, monter une étagère, partager une compétence, rendre visite à une personne isolée : l'entraide près de chez soi crée des liens toute l'année.\",\"cta\":\"Découvrir l'entraide →\"},\"urgency\":{\"eyebrow\":\"Réseau en construction\",\"title\":\"Devenir gardien d'urgence\",\"text\":\"Le réseau de gardiens d'urgence Guardiens se construit avec ses premiers membres. Il ouvrira dès que chaque secteur comptera assez de gardiens expérimentés.\",\"cta\":\"Découvrir le futur réseau d'urgence\"}},\"pretexte\":{\"eyebrow\":\"Ce qu'on trouve en chemin\",\"title\":\"Le vrai prétexte, c'est ce qui arrive autour.\",\"p1\":\"Vous partez l'esprit léger, quelqu'un veille sur votre maison. Vous gardez une maison, vous découvrez une ville de l'intérieur, un jardin, un chien qui vous adopte en trois jours. Des deux côtés, la garde est le prétexte.\",\"p2\":\"Ce qui reste, c'est autre chose. Connaître la mami du quartier et son histoire parce que vous l'avez aidée à ramasser ses fruits. Échanger avec Gerardo pendant qu'il vous donne un coup de main pour bricoler, et lui proposer un repas fait maison en retour.\",\"p3\":\"Avant, il y avait quelqu'un qui passait arroser le jardin, qui gardait le chien, qui venait fixer un volet. Quelqu'un à qui on offrait une part de gâteau en retour. Cette habitude existe toujours, il suffit d'oser la demander.\",\"p4\":\"Certains vont plus loin et ouvrent un chantier chez eux, un potager à créer, un mur à remonter. On y arrive le matin en inconnu, on repart le soir en sachant faire quelque chose de nouveau. C'est la même entraide, avec les mains.\",\"closing\":\"Osez demander. Osez proposer.\",\"cta\":\"Découvrir l'entraide\",\"cta_project\":\"Voir les projets participatifs\"},\"trust\":{\"eyebrow\":\"Ce qui compte vraiment\",\"title\":\"Vos besoins, son savoir-faire. Vous choisissez.\",\"lede\":\"Votre rythme, vos habitudes, les besoins de vos animaux, face à son expérience. On vous montre où ça correspond. Vous échangez, vous pouvez vous rencontrer, et vous décidez.\",\"p1_title\":\"Votre gardien idéal, décrit par vous\",\"p1_text\":\"Un couple, un retraité, une famille, quelqu'un d'actif ou quelqu'un qui reste à la maison, avec voiture ou à pied. Vous décrivez qui vous voulez chez vous, et le score d'affinité classe les candidatures là-dessus, critère par critère. Vous voyez le détail du calcul, vous gardez la main.\",\"main_label\":\"Le cœur de l'affinité\",\"examples_label\":\"Exemples de préférences\",\"examples\":{\"couple\":\"Un couple\",\"retiree\":\"Un retraité\",\"family\":\"Une famille\",\"active\":\"Quelqu'un d'actif\",\"home\":\"Quelqu'un qui reste à la maison\",\"vehicle\":\"Avec voiture ou à pied\"},\"p2_title\":\"Un gardien qui arrive préparé\",\"p2_text\":\"Le guide de la race de votre animal et le guide de votre ville, transmis avant la garde. Votre gardien sait déjà ce qui compte avant même d'arriver.\",\"p3_title\":\"Des conseils à chaque étape\",\"p3_text\":\"Les conseils d'Alma, les guides pratiques, le journal. De la première annonce au retour de vacances, vous avez de quoi préparer chaque étape.\",\"p4_title\":\"Une communauté qui va plus loin\",\"p4_text\":\"Arroser un jardin, prêter une compétence, rendre un service. L'entraide entre membres existe en dehors des gardes, toute l'année.\"},\"testimonials\":{\"title\":\"Ils ont osé. Voici ce qu'il leur reste.\",\"source\":\"Témoignages recueillis auprès de nos premiers membres.\",\"prev_aria\":\"Témoignage précédent\",\"next_aria\":\"Témoignage suivant\",\"page_aria\":\"Aller à la page de témoignages {{n}}\",\"program_label\":\"Membre historique\",\"items\":{\"nadia\":\"Deux chats et un chien. On n'avait pas pris de vraies vacances depuis trois ans. Notre gardienne habite à dix minutes. On s'est rencontrés autour d'un café le jeudi. On est partis le samedi.\",\"tomas\":\"Je cherchais un logement temporaire entre deux jobs. J'ai gardé quatre maisons en deux mois. J'ai découvert des endroits que j'habitais depuis dix ans sans jamais vraiment connaître.\",\"rania_david\":\"On a une maison en Ardèche qu'on laissait vide huit mois par an. Maintenant elle vit. Les gens qui la gardent nous envoient des photos du jardin. C'est bizarre comme ça fait du bien.\",\"giulia\":\"Je devais partir trois semaines. Mon potager, mes poules, mes plantes. Un membre Guardiens a tout géré contre des légumes et des œufs. On se connaissait pas. On se voit encore.\",\"sarah_karim\":\"Trois chevaux, quatre chats, un perroquet. Tout le monde nous dit que c'est impossible à faire garder. Notre gardienne est venue deux fois avant qu'on parte. Elle connaissait leurs noms par cœur.\",\"elena\":\"J'ai commencé par arroser les plantes d'un membre contre un repas. Maintenant je garde sa maison quand elle part. C'est comme ça que ça marche ici, doucement, naturellement.\"}},\"story\":{\"eyebrow\":\"Notre histoire\",\"title\":\"Tout a commencé avec un visa.\",\"p1\":\"Elisa est arrivée d'Argentine avec un visa qui ne lui permettait pas de travailler. Elle a commencé à garder des animaux. Elle rentrait avec des histoires : des gens qui ouvraient leur porte sans calcul, leur vie sans condition.\",\"quote_lead\":\"Un soir un propriétaire lui a dit :\",\"quote\":\"\\\"Et si tu restais chez nous pendant qu'on part ?\\\"\",\"p2\":\"On a gardé 37 maisons en cinq ans. Géraldine et son perroquet Coco à Passy. Rio le chien infatigable à Collonges. Briord, avec les clés de la maison, de la Triumph, du bateau, de la BM.\",\"p3\":\"Chaque maison gardée nous a laissé une vie à raconter.\",\"p4\":\"Un soir chez Helen, Stanley qui aboyait, Rafa couché sur nos pieds, la vue sur le Mont-Blanc. On s'est dit : pourquoi il n'y a pas plus de monde qui fait ça ?\",\"p5\":\"C'est pour ça qu'on a construit Guardiens. Votre jardin contre un repas. Vos clés contre une histoire. Des gens du coin qui se font confiance, et parfois des amis pour la vie.\",\"signature\":\"Jérémie et Elisa\"},\"faq\":{\"title\":\"Questions fréquentes\",\"q1\":\"Qu'est-ce que le house-sitting ?\",\"a1\":\"Le house-sitting est un échange de services : un gardien habite dans votre maison pendant votre absence et prend soin de vos animaux. Chacun rend service à l'autre : l'échange se fait en temps et en services.\",\"q2\":\"Comment fonctionne l'accès à Guardiens ?\",\"a2\":\"Guardiens est gratuit. Vous accédez à l'ensemble des fonctionnalités : annonces, candidatures, messagerie et entraide, et vous restez libre à tout moment.\",\"q3\":\"Comment trouver un pet sitter près de chez moi ?\",\"a3\":\"Inscrivez-vous sur Guardiens, publiez votre annonce de garde avec les dates et vos animaux, et recevez des candidatures de gardiens qui habitent près de chez vous. Vous échangez, vous pouvez vous rencontrer, puis vous choisissez.\",\"q4\":\"Qui sont les gardiens sur Guardiens ?\",\"a4\":\"Des particuliers dont le profil correspond au vôtre : mode de vie, confiance, profil de gardien recherché. Le score d'affinité calcule cette correspondance à chaque candidature. La confiance se construit ensuite par vos échanges, une rencontre si vous le souhaitez, les avis croisés publiés après chaque expérience, et l'historique visible sur chaque profil.\",\"q5\":\"Comment se déroule une garde sur Guardiens ?\",\"a5\":\"Vous publiez votre annonce, des gardiens dont le profil correspond postulent, vous échangez, vous pouvez vous rencontrer, puis vous choisissez. Votre gardien s'installe ensuite. Un accord de garde optionnel encadre les engagements de chacun pendant la garde.\",\"q6\":\"Guardiens est-il disponible partout en France ?\",\"a6\":\"Oui, le service est ouvert dans toute la France : vous pouvez publier votre annonce où que vous habitiez. Le réseau, lui, se construit commune par commune, et sa densité varie encore selon les zones. C'est assumé, parce que la proximité est justement ce qui nous intéresse : un gardien qui habite à côté peut vous rencontrer avant, s'organiser plus simplement, et installer la confiance avant même votre départ. Publier votre annonce est le premier geste utile, elle est visible par les gardiens de votre secteur et au-delà.\",\"q7\":\"Quel est le modèle économique de Guardiens ?\",\"a7\":\"Guardiens est gratuit pour tous les membres. L'échange se fait en temps et en services : le gardien est logé, le propriétaire part l'esprit tranquille et ses animaux restent chez eux.\",\"q8\":\"Le house-sitting est-il sécurisé ?\",\"a8\":\"La vérification d'identité est ouverte à tous les membres : la pièce envoyée est analysée automatiquement, les dossiers à compléter sont revus par notre équipe, et les profils validés affichent l'écusson « Identité vérifiée ». Une rencontre avant la garde reste possible, si le propriétaire et le gardien le souhaitent tous les deux. Après chaque expérience, les avis croisés publiés sur le profil construisent une réputation vérifiable, visible par tous les membres.\",\"q9\":\"Est-ce que ça marche depuis l'étranger ?\",\"a9\":\"Oui, dans les deux sens. Si vous vivez à l'étranger, publiez votre annonce pour faire veiller sur votre résidence en France pendant votre absence. Si vous partez à l'étranger, consultez les annonces internationales et trouvez un gardien de confiance sur place. {{listings}}\",\"a9_count_one\":\"{{count}} annonce internationale est en cours.\",\"a9_count_other\":\"{{count}} annonces internationales sont en cours.\"},\"final\":{\"title\":\"Venez voir qui est près de chez vous.\",\"lede\":\"Une garde, un coup de main, une sortie, une balade : tout commence par une annonce. Guardiens est gratuit.\",\"cta_owner\":\"Publier mon annonce de garde\",\"cta_sitter\":\"Demander un coup de main\",\"footnote\":\"Inscription avec un email et un mot de passe.\"},\"mid_cta\":{\"title\":\"Votre maison peut être la prochaine.\",\"cta_owner\":\"Publier mon annonce\",\"cta_sitter\":\"Je veux garder\"},\"international\":{\"title\":\"Français à l'étranger ? Faites veiller sur votre maison en France, et inversement.\",\"subtitle_active_one\":\"Depuis le lancement, des gardes s'organisent entre la France et le reste du monde. {{count}} annonce internationale en cours.\",\"subtitle_active_other\":\"Depuis le lancement, des gardes s'organisent entre la France et le reste du monde. {{count}} annonces internationales en cours.\",\"subtitle_soon\":\"Les premiers gardiens s'organisent. Bientôt disponible dans plusieurs pays.\",\"card1\":{\"title\":\"Vous vivez à l'étranger, gardez votre résidence en France.\",\"cta\":\"Publier mon annonce France\"},\"card2\":{\"title\":\"Vous partez à l'étranger, trouvez un gardien de confiance.\",\"cta\":\"Voir les annonces internationales\"}},\"affinity\":{\"title\":\"Vous décrivez qui vous voulez chez vous\",\"subtitle\":\"Un couple, un retraité, une famille, quelqu'un qui part randonner la journée ou quelqu'un qui reste à la maison, avec voiture ou à pied. Vous le dites à l'inscription, et chaque candidature reçoit un score calculé sur ce que vous avez décrit.\",\"bullet1\":\"Propriétaire ou gardien, chacun décrit ce qu'il cherche, son rythme de vie et la présence prévue pendant la garde.\",\"bullet2\":\"Chaque candidature est notée critère par critère, avec le poids de chacun affiché.\",\"bullet3\":\"Vous voyez le détail, vous décidez.\",\"cta\":\"Comprendre le score d'affinité\",\"demo_label\":\"Exemple illustratif\",\"demo\":{\"c_animals\":\"Animaux\",\"n_animals\":\"Chien et chat déclarés, expérience confirmée\",\"c_presence\":\"Présence pendant la garde\",\"n_presence\":\"Télétravail compatible avec vos attentes\",\"c_vehicle\":\"Véhicule\",\"n_vehicle\":\"Véhiculé, comme vous le souhaitez\",\"c_pace\":\"Rythme de vie\",\"n_pace\":\"Rythme actif, cohérent avec le foyer\",\"c_languages\":\"Langues\",\"n_languages\":\"Français en commun\",\"c_interests\":\"Intérêts\",\"n_interests\":\"Jardin, lecture, nature\",\"c_ideal\":\"Profil idéal\",\"n_ideal\":\"Correspond au type de gardien recherché\",\"c_mood\":\"Ambiance du foyer\",\"n_mood\":\"Ambiance calme, gardien plus sportif\",\"c_needs\":\"Besoins spéciaux\",\"n_needs\":\"Médicaments quotidiens déjà pratiqués\",\"c_distance\":\"Distance\",\"n_distance\":\"À 68 km, au-delà de votre zone préférée\"}},\"alma_tips\":{\"eyebrow\":\"Conseils\",\"title\":\"Les conseils d'Alma\",\"intro\":\"Je rassemble ici des repères pratiques sur les animaux, la maison et les saisons. Rien de théorique : juste des conseils utiles pour votre quotidien.\",\"cta\":\"Voir tous les conseils d'Alma\",\"fallback_label\":\"Conseil\",\"types\":{\"pet_care_tip\":\"Soins\",\"dog_behavior_tip\":\"Chien\",\"cat_behavior_tip\":\"Chat\",\"home_care_tip\":\"Maison\",\"seasonal_advice\":\"Saison\",\"breed_did_you_know\":\"Races\",\"mutual_aid_tip\":\"Entraide\"}},\"real_members\":{\"members_preview_aria\":\"Aperçu des membres récents\",\"member_alt_with_city\":\"{{name}}, membre Guardiens à {{city}}\",\"member_alt_default\":\"{{name}}, membre Guardiens\",\"members_count\":\"Plus de {{count}} membres\",\"members_suffix\":\" ont déjà rejoint le réseau, partout en France, de Valence à Quimper, de Paris à Sète.\"},\"seasonal\":{\"december\":{\"title\":\"Vous partez pour les fêtes ?\",\"description\":\"Publiez votre annonce dès maintenant. Un gardien près de chez vous s'occupera de votre maison et de vos animaux pendant les fêtes de fin d'année.\"},\"winter\":{\"title\":\"Vous partez cet hiver ?\",\"description\":\"Vacances au ski, week-ends prolongés, déplacements pro : confiez votre maison et vos animaux à un gardien près de chez vous.\"},\"spring\":{\"title\":\"Vous préparez vos vacances ?\",\"description\":\"Anticipez : publiez votre annonce maintenant pour trouver le bon gardien avant le pic de l'été. Gardez le temps d'échanger, et de vous rencontrer si vous le souhaitez, avant le départ.\"},\"summer\":{\"title\":\"Vous partez cet été ?\",\"description\":\"Publiez votre annonce dès maintenant. Un gardien près de chez vous s'occupera de votre maison et de vos animaux pendant votre absence.\"},\"autumn\":{\"title\":\"Vous partez cet automne ?\",\"description\":\"Toussaint, escapades, déplacements : un gardien près de chez vous veille sur votre maison et vos animaux pendant que vous êtes absent.\"}},\"what_is\":{\"title\":\"Qu'est-ce que Guardiens ?\",\"body_1\":\"Guardiens est un réseau d'entraide entre particuliers, organisé par affinité autant que par proximité. On y garde des maisons, on s'y rend des services, on y rencontre des gens. À un kilomètre comme à mille.\",\"body_2\":\"La garde de maison et la garde d'animaux à domicile en sont l'usage principal. Un gardien s'installe chez vous pendant votre absence et veille sur ce que vous laissez : votre maison, votre jardin, vos animaux.\",\"body_3\":\"À côté des gardes, les membres se rendent des coups de main : arrosage, courses, compagnie, un colis à réceptionner. L'échange se décide entre vous. La mise en relation s'appuie sur un score d'affinité calculé sur plusieurs critères pondérés, propres à chaque couple. Les membres font vérifier leur identité et publient des avis croisés après leurs expériences.\",\"body_4\":\"La mise en relation s'appuie sur un score d'affinité calculé sur plusieurs critères pondérés, propres à chaque couple, où le mode de vie compte autant que la distance. Les membres documentent leur profil, font vérifier leur identité et publient des avis croisés après leurs expériences. Un réseau de gardiens d'urgence est en préparation.\",\"body_5\":\"Guardiens publie aussi des guides de race et des guides locaux ville par ville, une sélection d'associations et de refuges présentés avec leurs besoins du moment, et un journal de conseils pratiques.\",\"body_6\":\"Les membres peuvent aussi ouvrir un chantier chez eux, un potager, un abri, un mur en pierre sèche. Des gens viennent participer quelques jours et repartent avec un savoir-faire appris sur place. Cette partie du réseau commence tout juste, et nous l'alimentons à la main.\",\"body_7\":\"Le réseau couvre la France entière, et met en relation les Français de l'étranger avec des gardiens sur place. Vous accédez à l'ensemble des fonctionnalités.\"},\"compare\":{\"title\":\"House-sitting, pension, pet-sitter : que choisir ?\",\"intro\":\"Quatre solutions pour faire garder vos animaux pendant votre absence. Comparaison factuelle et mesurée.\",\"caption\":\"Comparatif entre house-sitting Guardiens, pension, pet-sitter à domicile et garde par un proche.\",\"columns\":{\"solution\":\"Solution\",\"pet_home\":\"L'animal reste chez lui\",\"house_lived\":\"La maison est habitée\",\"cost\":\"Coût pour le propriétaire\",\"human\":\"Préparation du gardien\"},\"rows\":{\"guardiens\":{\"label\":\"House-sitting Guardiens\",\"pet_home\":\"Oui\",\"house_lived\":\"Oui, en permanence\",\"cost\":\"Entre membres, en temps et en services\",\"human\":\"Guide de race, guide de ville, score d'affinité\"},\"pension\":{\"label\":\"Pension\",\"pet_home\":\"Non, l'animal est déplacé\",\"house_lived\":\"Sans objet\",\"cost\":\"Tarif journalier\",\"human\":\"Aucune préparation individuelle, personnel tournant\"},\"petsitter\":{\"label\":\"Pet-sitter à domicile\",\"pet_home\":\"Oui\",\"house_lived\":\"Non, visites ponctuelles\",\"cost\":\"Tarif à la visite\",\"human\":\"Visites courtes, pas de guide dédié\"},\"relative\":{\"label\":\"Garde par un proche\",\"pet_home\":\"Variable\",\"house_lived\":\"Variable\",\"cost\":\"0 € en général\",\"human\":\"Connaît déjà vos habitudes, mais rien de formalisé\"}}},\"meta_title\":\"Garde de maison et d'animaux, entraide et sorties | Guardiens\",\"meta_description\":\"Faites garder maison et animaux par un gardien proche, rendez-vous service, sortez ensemble, partout en France. Guardiens est gratuit.\",\"how\":{\"cta_owner\":\"Publier mon annonce\",\"cta_secondary\":\"Ou commencer par un coup de main →\",\"eyebrow\":\"Simple et transparent\",\"footnote\":\"Inscription avec un email et un mot de passe\",\"step1_text\":\"Vos dates, vos animaux, votre maison : votre annonce est en ligne.\",\"step1_title\":\"Publiez votre annonce\",\"step2_text\":\"Des gardiens dont le profil correspond à votre besoin postulent. Vous lisez les profils, les avis, vous échangez. Et si vous le souhaitez, vous vous voyez, un café, une visite, avant de décider.\",\"step2_title\":\"Choisissez en confiance\",\"step3_text\":\"L'accord de garde signé, votre gardien s'installe. Vous recevez des nouvelles. Vous rentrez chez vous, souvent avec une nouvelle relation.\",\"step3_title\":\"Partez l'esprit léger\",\"title\":\"Comment ça marche ?\"},\"families\":{\"title\":\"Garde d'animaux à domicile, garde de maison, entraide et sorties près de chez vous : tout est gratuit.\",\"garde_title\":\"Garde de maison et d'animaux\",\"garde_text\":\"Vous publiez vos dates, des gardiens proches postulent, vous choisissez. Vos animaux restent à la maison.\",\"garde_cta\":\"Publier mon annonce de garde\",\"garde_list\":\"Voir les gardes\",\"entraide_title\":\"Entraide et chantiers\",\"entraide_text\":\"Un potager à arroser, des courses, un trajet, ou un chantier participatif à plusieurs : les personnes proches répondent « Je peux », vous convenez ensemble de la suite.\",\"entraide_cta\":\"Demander un coup de main\",\"entraide_list\":\"Voir les coups de main\",\"sorties_title\":\"Sorties\",\"sorties_text\":\"Une belote à quatre, une partie d'échecs, un foot du dimanche, une pétanque, une soirée jeux ou une randonnée à huit : vous fixez le jour et les places, les membres proches s'inscrivent.\",\"sorties_cta\":\"Proposer une sortie\",\"sorties_list\":\"Voir les sorties\"},\"manifesto\":{\"lead\":\"On a gardé 37 maisons en cinq ans.\",\"title_1\":\"On gardait des maisons.\",\"title_2\":\"On collectionnait des vies.\",\"l1\":\"Votre jardin contre un repas.\",\"l2\":\"Vos clés contre une histoire.\",\"l3\":\"Des gens du coin qui se font confiance,\",\"l4\":\"et parfois des amis pour la vie.\",\"signature\":\"Jérémie et Elisa\",\"link\":\"Lire notre histoire\",\"alt_elisa\":\"Portrait d'Elisa, cofondatrice de Guardiens.\",\"alt_jeremie\":\"Portrait de Jérémie, cofondateur de Guardiens.\"},\"choose\":{\"cta\":\"Créer mon compte gratuitement\",\"eyebrow\":\"Vous choisissez\",\"title\":\"Votre gardien idéal, votre maison idéale, votre moment.\",\"lede\":\"Sur Guardiens, chacun décrit ce qu'il cherche. Le score d'affinité montre ensuite où vous vous correspondez, et vous choisissez.\",\"sitter_who\":\"Vous partez\",\"sitter_title\":\"Votre gardien idéal\",\"sitter_text\":\"Un couple, un retraité, une famille, quelqu'un d'actif ou quelqu'un qui reste à la maison, avec voiture ou à pied. Vous décrivez qui vous voulez chez vous.\",\"home_who\":\"Vous gardez\",\"home_title\":\"Votre maison idéale\",\"home_text\":\"Chien, chat, poules, jardin à arroser : vous dites ce qui vous convient, votre rythme, et ce que vous préférez éviter.\",\"moment_who\":\"Pour tous\",\"moment_title\":\"Votre moment\",\"moment_text\":\"Vos dates quand vous partez, vos zones d'alerte quand vous gardez. Chaque nouvelle annonce arrive aux gardiens qu'elle concerne.\"}}}"), true, true);
/**
* Requête mutualisée des annonces publiées récentes.
*
* Objectif : une seule requête sur la table `sits` au montage de la landing,
* partagée par la bande d'annonces et le JSON-LD ItemList.
*/
function useRecentPublishedSits() {
	return useQuery({
		queryKey: ["recent-published-sits"],
		staleTime: 3e5,
		queryFn: async () => {
			const { data, error } = await applyOpenPublicSitFilter(supabase.from(PUBLIC_OPEN_SITS).select(`id, slug, title, city, country, departement_code, ${PERIOD_AS_DATES}, daily_routine, created_at, user_id, property_id, cover_photo_url, is_urgent, property, featured_at, cover_score`)).eq("accepting_applications", true).order("created_at", { ascending: false }).limit(40);
			if (error) {
				console.error("useRecentPublishedSits error", error);
				return [];
			}
			const sits = data ?? [];
			const coords = /* @__PURE__ */ new Map();
			const ids = [...new Set(sits.map((s) => s.user_id))];
			if (ids.length > 0) try {
				const { data: owners, error: ownersError } = await supabase.from("public_profiles").select("id, latitude_approx, longitude_approx").in("id", ids);
				if (!ownersError) for (const o of owners ?? []) coords.set(o.id, {
					latitude: o.latitude_approx,
					longitude: o.longitude_approx
				});
			} catch {}
			return sits.map(({ property, featured_at, ...s }) => ({
				...s,
				home_featured: Boolean(featured_at),
				cover_score: typeof s.cover_score === "number" ? s.cover_score : null,
				owner: coords.get(s.user_id) ?? null,
				photo_count: Math.max((property?.photos ?? []).filter(Boolean).length, s.cover_photo_url ? 1 : 0)
			}));
		}
	});
}
var RecentSitsItemListJsonLd = ({ listings, name }) => {
	if (listings.length === 0) return null;
	const jsonLd = {
		"@context": "https://schema.org",
		"@type": "ItemList",
		"@id": "https://guardiens.fr/#en-ce-moment",
		name,
		numberOfItems: listings.length,
		itemListOrder: "https://schema.org/ItemListOrderAscending",
		itemListElement: listings.map((listing, i) => {
			const url = `https://guardiens.fr${listing.href}`;
			return {
				"@type": "ListItem",
				position: i + 1,
				url,
				name: listing.title
			};
		})
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", {
		type: "application/ld+json",
		dangerouslySetInnerHTML: { __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }
	});
};
var MAX_LISTINGS = 6;
/** Une couleur par famille, lisible sur la photo (lot VIT1). */
var KIND_BADGE = {
	garde: "bg-primary text-primary-foreground",
	besoin: "bg-terra text-terra-foreground",
	sortie: "bg-foreground text-background"
};
/** Titre selon l'origine : ville saisie, sinon vue nationale. */
var liveListingsTitle = (origin) => {
	const city = origin?.city?.trim();
	if (!city) return "En ce moment sur Guardiens";
	return `En ce moment près de ${city.charAt(0).toLocaleUpperCase("fr")}${city.slice(1)}`;
};
/**
* Gardes de maison d'abord, entraide ensuite : cinq gardes et un besoin,
* ou quatre gardes, un besoin et une sortie quand la carte de sortie est là.
* Un besoin n'apparaît que s'il porte une photo.
*/
var GUARD_TARGET = 5;
var NEED_TARGET = 1;
var DAY_MS = 864e5;
/**
* Lot VIT4 (29/11/2026) : points de la photo de couverture, selon sa note IA
* (owner_gallery_insights lue par home_cover_score, +10 quand elle montre la
* maison). 3 à partir de 80, 2 à partir de 70, 1 à partir de 60, 0 en dessous ;
* une couverture sans note compte 1, neutre.
*/
var coverBeautyPoints = (coverScore) => {
	if (typeof coverScore !== "number") return 1;
	if (coverScore >= 80) return 3;
	if (coverScore >= 70) return 2;
	if (coverScore >= 60) return 1;
	return 0;
};
/**
* Score de vitrine d'une garde, sans ville saisie (lot VIT4, sur 7).
* Belle photo : 0 à 3 (coverBeautyPoints).
* Photos : 0 sans photo, 1 pour une ou deux, 2 à partir de trois.
* Fraîcheur : 2 sous 14 jours, 1 sous 30 jours, 0 au delà.
* La destination (autre pays ou outre-mer) ne compte plus dans le score :
* elle départage deux gardes à égalité (isDestination, rankShowcaseGuards).
*/
var showcaseScore = (listing, now = Date.now()) => {
	const photos = listing.photoCount ?? (listing.photo ? 1 : 0);
	const photoScore = photos >= 3 ? 2 : photos >= 1 ? 1 : 0;
	const created = listing.createdAt ? Date.parse(listing.createdAt) : NaN;
	const ageDays = Number.isNaN(created) ? Infinity : (now - created) / DAY_MS;
	const freshness = ageDays <= 14 ? 2 : ageDays <= 30 ? 1 : 0;
	return coverBeautyPoints(listing.coverScore) + photoScore + freshness;
};
/** Garde hors de France métropolitaine (autre pays, ou outre-mer d'après le code du département : la Polynésie porte le pays « FR » en base). */
var isDestination = (listing) => {
	const country = (listing.country ?? "FR").toUpperCase();
	const overseas = /^9[78]/.test(String(listing.departementCode ?? "").trim());
	return country !== "FR" || overseas;
};
var byCreatedDesc = (a, b) => (b.createdAt ? Date.parse(b.createdAt) : 0) - (a.createdAt ? Date.parse(a.createdAt) : 0);
/** Une seule annonce par membre : la mieux classée. */
var onePerOwner = (listings) => {
	const seen = /* @__PURE__ */ new Set();
	return listings.filter((l) => {
		if (!l.ownerId) return true;
		if (seen.has(l.ownerId)) return false;
		seen.add(l.ownerId);
		return true;
	});
};
var photosOf = (l) => l.photoCount ?? (l.photo ? 1 : 0);
/**
* Vitrine nationale : annonces épinglées d'abord (VIT3), puis score
* décroissant (VIT4), puis une destination lointaine à score égal, puis
* l'annonce la mieux illustrée, puis la plus récente.
*/
var rankShowcaseGuards = (guards, now = Date.now()) => onePerOwner([...guards].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || showcaseScore(b, now) - showcaseScore(a, now) || Number(isDestination(b)) - Number(isDestination(a)) || photosOf(b) - photosOf(a) || byCreatedDesc(a, b)));
var distanceFrom = (origin, lat, lng) => origin && lat !== null && lng !== null ? haversineDistance(origin.lat, origin.lng, lat, lng) : null;
/** Avec une ville saisie : la plus proche d'abord, avec photo avant sans photo. */
var byDistance = (a, b) => (a.distance ?? Number.MAX_VALUE) - (b.distance ?? Number.MAX_VALUE);
var hasPhoto = (l) => Boolean(l.photo) || (l.photoCount ?? 0) > 0;
/** Un coup de main hors animaux d'abord : la home montre l'étendue de l'entraide (lot VIT1). */
var nonAnimalFirst = (needs) => {
	const isAnimal = (l) => inferMissionCategory(l.title) === "animals" || /\b(pet[- ]?sitting|gardiennage)\b/i.test(l.title);
	return [...needs.filter((l) => !isAnimal(l)), ...needs.filter(isAnimal)];
};
/** Titre affiché : émojis retirés, espaces resserrés. */
var cleanListingTitle = (title) => title.replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, "").replace(/\s+/g, " ").trim();
var LISTING_KIND_LABEL = {
	garde: "Garde de maison",
	besoin: "Coup de main",
	sortie: "Sortie"
};
/**
* Compose les cartes de la home.
* Sans ville saisie : vitrine nationale (photos, fraîcheur, destinations).
* Avec une ville saisie : proximité, photo prioritaire à distance égale.
* Avec une carte de sortie (lot VIT1) : quatre gardes, un coup de main, une
* sortie, dans l'ordre garde, garde, coup de main, sortie, garde, garde, pour
* que les trois familles tiennent dans les premiers balayages au téléphone.
*/
var composeHomeListings = (guards, needs, origin, now = Date.now(), outing = null) => {
	const rankedGuards = origin ? onePerOwner([...guards].sort((a, b) => byDistance(a, b) || Number(hasPhoto(b)) - Number(hasPhoto(a)))) : rankShowcaseGuards(guards, now);
	const photoNeeds = needs.filter(hasPhoto);
	const rankedNeeds = origin ? [...photoNeeds].sort(byDistance) : nonAnimalFirst(photoNeeds);
	const guardTarget = outing ? 4 : GUARD_TARGET;
	const selectedGuards = rankedGuards.slice(0, guardTarget);
	const extras = [...rankedNeeds.slice(0, NEED_TARGET), ...outing ? [outing] : []];
	const total = selectedGuards.length + extras.length;
	const remaining = total >= MAX_LISTINGS ? [] : [...rankedGuards.slice(guardTarget), ...rankedNeeds.slice(NEED_TARGET)].slice(0, MAX_LISTINGS - total);
	if (!outing) return [
		...selectedGuards,
		...extras,
		...remaining
	];
	return [
		...selectedGuards.slice(0, 2),
		...extras,
		...selectedGuards.slice(2),
		...remaining
	];
};
/** Carte affichée tant qu'aucune sortie n'est ouverte : elle invite à en proposer une. */
var OUTING_INVITATION = {
	id: "invitation",
	kind: "sortie",
	invitation: true,
	title: "Balade, jeux de société, marché : proposez une sortie près de chez vous",
	city: null,
	date: null,
	endDate: null,
	photo: null,
	href: "/sorties/proposer",
	latitude: null,
	longitude: null,
	distance: null
};
/**
* `origin` : ville saisie par le visiteur, qui trie par proximité.
* `profileOrigin` : ville du profil d'un membre connecté, qui sert seulement à
* afficher la distance sans changer l'ordre de la vitrine nationale.
*/
var NO_MISSIONS = [];
function LiveListingsStrip({ origin = null, profileOrigin = null, isAuthenticated = false }) {
	const { data: sits = [], isLoading: sitsLoading } = useRecentPublishedSits();
	const { data: nextOuting = null, isLoading: outingLoading } = useQuery({
		queryKey: ["home-next-outing"],
		staleTime: 3e5,
		queryFn: async () => {
			const { data } = await Promise.resolve().then(fetchUpcomingOutings).catch(() => ({ data: [] }));
			const next = data.find((o) => o.capacity > o.taken);
			if (!next) return null;
			return {
				id: next.id,
				kind: "sortie",
				title: next.title,
				city: next.city,
				place: homeListingPlace({
					city: next.city,
					postalCode: next.postal_code
				}),
				date: null,
				endDate: null,
				dateLabel: outingDateLabel(next.starts_at),
				photo: null,
				href: `/sorties/${next.slug}`,
				latitude: null,
				longitude: null,
				distance: null
			};
		}
	});
	const outing = nextOuting ?? OUTING_INVITATION;
	const { data: missions = NO_MISSIONS, isLoading: loadingMissions } = useQuery({
		queryKey: ["home-open-needs"],
		staleTime: 3e5,
		queryFn: async () => {
			const { data } = await supabase.from("public_small_missions").select("id, slug, title, description, city, postal_code, date_needed, photos, latitude, longitude, created_at").eq("status", "open").eq("mission_type", "besoin").order("created_at", { ascending: false }).limit(40);
			return (data ?? []).filter((mission) => visibleToPublic(mission, false)).map((mission) => ({
				id: String(mission.id),
				kind: "besoin",
				title: mission.title || "Coup de main",
				city: mission.city,
				place: homeListingPlace({
					city: mission.city,
					postalCode: mission.postal_code
				}),
				date: mission.date_needed,
				endDate: null,
				photo: mission.photos?.[0] ?? null,
				photoCount: (mission.photos ?? []).filter(Boolean).length,
				createdAt: mission.created_at,
				href: `/petites-missions/${mission.slug || mission.id}`,
				latitude: mission.latitude,
				longitude: mission.longitude,
				distance: null
			}));
		}
	});
	const listings = (0, import_react.useMemo)(() => {
		const guards = sits.map((sit) => ({
			id: sit.id,
			kind: "garde",
			title: sit.title,
			city: sit.city,
			place: homeListingPlace({
				city: sit.city,
				departementCode: sit.departement_code,
				country: sit.country
			}),
			date: sit.start_date,
			endDate: sit.end_date,
			photo: sit.cover_photo_url,
			photoCount: sit.photo_count ?? (sit.cover_photo_url ? 1 : 0),
			createdAt: sit.created_at,
			country: sit.country,
			departementCode: sit.departement_code,
			featured: sit.home_featured,
			coverScore: sit.cover_score,
			ownerId: sit.user_id,
			href: `/annonces/${sit.slug || sit.id}`,
			latitude: sit.owner?.latitude ?? null,
			longitude: sit.owner?.longitude ?? null,
			distance: null
		}));
		const reference = origin ?? profileOrigin;
		const locatedGuards = guards.map((listing) => ({
			...listing,
			distance: distanceFrom(reference, listing.latitude, listing.longitude)
		}));
		const locatedNeeds = missions.map((listing) => ({
			...listing,
			distance: distanceFrom(reference, listing.latitude, listing.longitude)
		}));
		const outingCard = origin ? OUTING_INVITATION : outing;
		const card = outingCard.invitation && !isAuthenticated ? {
			...outingCard,
			href: `/inscription?redirect=${encodeURIComponent("/sorties/proposer")}`
		} : outingCard;
		return composeHomeListings(locatedGuards, locatedNeeds, origin, Date.now(), card);
	}, [
		isAuthenticated,
		missions,
		origin,
		outing,
		profileOrigin,
		sits
	]);
	const formatDate = (date) => date ? new Intl.DateTimeFormat("fr-FR", {
		day: "numeric",
		month: "short"
	}).format(new Date(date)) : null;
	if (sitsLoading || loadingMissions || outingLoading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		id: "en-ce-moment",
		className: "border-b border-border/40 bg-background py-[52px] scroll-mt-24 md:py-16",
		"aria-busy": "true",
		"aria-labelledby": "live-listings-title",
		"data-testid": "live-listings-skeleton",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "lp-wide",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-semibold uppercase tracking-[0.2em] text-primary",
					children: "En direct"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "live-listings-title",
					className: "mt-2 font-heading text-3xl font-semibold text-foreground md:text-5xl",
					children: liveListingsTitle(origin)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "-mx-4 mt-8 flex gap-4 overflow-hidden px-4 pb-2 md:mx-0 md:grid md:grid-cols-2 md:gap-5 md:px-0 md:pb-0 lg:grid-cols-3",
					"aria-hidden": "true",
					children: [
						0,
						1,
						2,
						3,
						4,
						5
					].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "w-[80%] shrink-0 overflow-hidden rounded-lg border border-border bg-card md:w-auto md:shrink",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "aspect-[4/3] animate-pulse bg-muted" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "h-[138px] p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-3 w-16 animate-pulse rounded bg-muted" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mt-3 h-5 w-4/5 animate-pulse rounded bg-muted" })]
						})]
					}, i))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex flex-wrap gap-x-5 text-sm font-semibold text-primary",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/annonces",
							className: "inline-flex min-h-11 items-center hover:underline",
							children: "Voir les gardes"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/petites-missions",
							className: "inline-flex min-h-11 items-center hover:underline",
							children: "Voir les coups de main"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/sorties",
							className: "inline-flex min-h-11 items-center hover:underline",
							children: "Voir les sorties"
						})
					]
				})
			]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		id: "en-ce-moment",
		className: "border-b border-border/40 bg-background py-[52px] scroll-mt-24 md:py-16",
		"aria-labelledby": "live-listings-title",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RecentSitsItemListJsonLd, {
			listings: listings.filter((l) => !l.invitation).map((l) => ({
				href: l.href,
				title: cleanListingTitle(l.title) || LISTING_KIND_LABEL[l.kind]
			})),
			name: liveListingsTitle(origin)
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "lp-wide",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-semibold uppercase tracking-[0.2em] text-primary",
					children: "En direct"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "live-listings-title",
					className: "mt-2 font-heading text-3xl font-semibold text-foreground md:text-5xl",
					children: liveListingsTitle(origin)
				}),
				listings.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "-mx-4 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:snap-none md:grid-cols-2 md:gap-5 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-3",
					"data-testid": "live-listings-list",
					children: listings.map((listing) => {
						const start = formatDate(listing.date);
						const end = formatDate(listing.endDate);
						const when = listing.kind === "garde" ? publicSitPeriod(listing.date, listing.endDate) : start && end ? `${start} au ${end}` : start;
						const meta = listing.dateLabel ?? [when, listing.distance !== null ? `${Math.round(listing.distance)} km` : null].filter(Boolean).join(" · ");
						const title = cleanListingTitle(listing.title) || LISTING_KIND_LABEL[listing.kind];
						const photo = listing.kind === "sortie" ? null : listing.photo;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: listing.href,
							"data-invitation": listing.invitation ? "" : void 0,
							className: "group w-[80%] shrink-0 snap-start overflow-hidden rounded-lg md:w-auto md:shrink border border-border bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative aspect-[4/3] overflow-hidden bg-muted",
								children: [photo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: storageImageUrl(photo, {
										width: 480,
										height: 360
									}) || photo,
									srcSet: storageImageSrcSet(photo, [400, 640], 75, 4 / 3),
									sizes: "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw",
									alt: title,
									width: 480,
									height: 360,
									loading: "lazy",
									className: "h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
								}) : listing.kind === "sortie" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: spot_jeux_480_default,
									alt: "",
									"aria-hidden": "true",
									width: 480,
									height: 480,
									loading: "lazy",
									className: "h-full w-full object-contain p-4"
								}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `absolute left-3 top-3 rounded-full px-3 py-1 text-sm font-semibold shadow-sm ${KIND_BADGE[listing.kind]}`,
									"data-testid": "live-listing-kind",
									children: LISTING_KIND_LABEL[listing.kind]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "line-clamp-2 font-heading text-lg font-semibold text-foreground",
										children: title
									}),
									(listing.place || listing.city) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-2 truncate text-sm font-medium text-foreground/80",
										"data-testid": "live-listing-place",
										children: listing.place || listing.city
									}),
									meta && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-0.5 text-sm text-muted-foreground",
										children: meta
									}),
									listing.invitation && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-2 text-sm font-semibold text-primary",
										children: "Proposer une sortie"
									})
								]
							})]
						}, `${listing.kind}-${listing.id}`);
					})
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-5 text-muted-foreground",
					children: "Les prochaines annonces apparaîtront ici dès leur publication."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex flex-wrap gap-x-5 text-sm font-semibold text-primary",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/annonces",
							className: "inline-flex min-h-11 items-center hover:underline",
							children: "Voir les gardes"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/petites-missions",
							className: "inline-flex min-h-11 items-center hover:underline",
							children: "Voir les coups de main"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/sorties",
							className: "inline-flex min-h-11 items-center hover:underline",
							children: "Voir les sorties"
						})
					]
				})
			]
		})]
	});
}
/**
* GrainOverlay : grain de papier en superposition sur les grandes surfaces
* unies (fond crème, bloc sombre). Un feTurbulence fractal désaturé rendu
* en rect plein cadre, opacité très faible (environ 4 %), pour casser la
* planéité numérique. Couche distincte du grain interne des illustrations
* peintes. Purement décoratif : aria-hidden et pointer-events none.
*/
function GrainOverlay({ opacity = .04, className }) {
	const filterId = `grain-${(0, import_react.useId)().replace(/:/g, "")}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		"aria-hidden": "true",
		focusable: "false",
		className: cn("pointer-events-none absolute inset-0 h-full w-full", className),
		style: { opacity },
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("filter", {
			id: filterId,
			x: "0",
			y: "0",
			width: "100%",
			height: "100%",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("feTurbulence", {
				type: "fractalNoise",
				baseFrequency: "0.9",
				numOctaves: "2",
				stitchTiles: "stitch",
				result: "n"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("feColorMatrix", {
				in: "n",
				type: "matrix",
				values: "0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.2 1.2 1.2 0 -1.4"
			})]
		}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			width: "100%",
			height: "100%",
			filter: `url(#${filterId})`
		})]
	});
}
var village_frise_creme_1600_default = "/assets/village-frise-creme-1600-CHFZcK9x.webp";
var STEPS = [
	{
		month: "Juillet",
		text: "Claire, trois rues plus loin, arrose vos tomates pendant un week-end."
	},
	{
		month: "Septembre",
		text: "Vous l'aidez à monter une étagère, elle vous offre un café."
	},
	{
		month: "Décembre",
		text: "C'est à elle que vous confiez votre chat pour Noël."
	}
];
function ServiceAfterServiceSection() {
	const { isAuthenticated } = useAuth();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		id: "service-apres-service",
		className: "relative overflow-hidden bg-pine py-[52px] text-pine-foreground scroll-mt-24 md:py-20",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GrainOverlay, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative lp-wide",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-center text-xs uppercase tracking-[0.2em] text-terra-soft",
						children: "Réseau de confiance"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-4 text-center font-heading text-3xl font-semibold md:text-5xl",
						children: "Un service après l'autre."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
						className: "mt-10 grid gap-8 md:grid-cols-3",
						children: STEPS.map(({ month, text }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "text-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-heading text-4xl font-semibold md:text-5xl",
								children: month
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mx-auto mt-3 max-w-xs text-base leading-relaxed text-pine-foreground/90",
								children: text
							})]
						}, month))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mx-auto mt-10 max-w-2xl text-center font-heading text-xl italic md:text-2xl",
						children: "La technologie sert à se trouver. Tout le reste se passe en vrai."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mx-auto mt-6 max-w-2xl leading-relaxed text-pine-foreground/90",
						children: "Nous nous sommes posé une question : et si la technologie servait à se rencontrer ? À découvrir qu'à quelques kilomètres, quelqu'un a besoin d'un coup de main. Pour l'un, c'est un vrai besoin. Pour l'autre, une heure. Et se sentir utile, échanger quelques mots, rencontrer une personne, c'est aussi une façon de se faire du bien."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-8 flex justify-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: homeCtaTarget("/petites-missions/creer", isAuthenticated),
							className: "inline-flex min-h-11 items-center justify-center rounded-full bg-pine-foreground px-8 py-3 font-body text-sm font-semibold text-pine transition-colors hover:bg-pine-foreground/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
							children: "Demander un coup de main"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/actualites/technologie-recreer-lien-pres-de-chez-soi",
						className: "mx-auto mt-3 flex min-h-11 w-fit items-center text-sm underline underline-offset-4",
						children: "Lire l'article"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: village_frise_creme_1600_default,
				alt: "",
				width: 1600,
				height: 374,
				loading: "lazy",
				className: "mx-auto mt-8 block w-full max-w-[820px] opacity-80"
			})
		]
	});
}
/** Phrase du résultat : un seul chiffre, accordé, et un secteur vide dit avec envie. */
function proximityLine(members) {
	if (members < 1) return "Soyez parmi les premiers membres de votre secteur.";
	if (members === 1) return "1 membre inscrit à moins de 30 km de chez vous.";
	return `${members} membres inscrits à moins de 30 km de chez vous.`;
}
/** « saint-malo » devient « Saint-Malo », « l'isle-adam » devient « L'Isle-Adam ». */
var cityTitleCase = (city) => city.trim().replace(/\s+/g, " ").toLocaleLowerCase("fr").replace(/(^|[\s'’-])(\p{L})/gu, (_, sep, ch) => sep + ch.toLocaleUpperCase("fr")).replace(/([\s-])(En|De|Du|Des|La|Le|Les|Sur|Sous|Lès|Au|Aux|Et)(?=[\s-])/g, (_m, sep, word) => sep + word.toLocaleLowerCase("fr")).replace(/([\s-])([DL])(?=['’])/g, (_m, sep, letter) => sep + letter.toLowerCase());
function HomeProximitySearch({ onLocated, tone = "dark" }) {
	const [city, setCity] = (0, import_react.useState)("");
	const [counts, setCounts] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [message, setMessage] = (0, import_react.useState)("");
	const [searched, setSearched] = (0, import_react.useState)("");
	const submit = async (event) => {
		event.preventDefault();
		const value = city.trim().slice(0, 100);
		if (value.length < 2) return;
		setLoading(true);
		setMessage("");
		trackEvent("home_city_submitted", { metadata: { city_length: value.length } });
		const geo = await geocodeCity(value, "France");
		if (!geo) {
			setCounts(null);
			setMessage("Précisez votre ville pour voir les membres disponibles autour de vous.");
			setLoading(false);
			return;
		}
		const origin = {
			lat: Number(geo.lat.toFixed(2)),
			lng: Number(geo.lng.toFixed(2)),
			city: value
		};
		const total = await supabase.rpc("home_members_nearby", {
			p_lat: origin.lat,
			p_lng: origin.lng
		});
		let members = typeof total.data === "number" ? total.data : null;
		if (members === null) {
			const { data } = await supabase.rpc("home_proximity_counts", {
				p_lat: origin.lat,
				p_lng: origin.lng
			});
			const row = Array.isArray(data) ? data[0] : data;
			if (row) members = Math.max(Number(row.gardiens_count), Number(row.helpers_count));
		}
		if (members === null) setMessage("Les disponibilités de votre secteur seront bientôt visibles.");
		else {
			setCounts({ members });
			setSearched(cityTitleCase(value));
			onLocated(origin);
		}
		setLoading(false);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: tone === "light" ? "mt-1 w-full max-w-md" : "mt-2 max-w-md",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: submit,
				className: "flex gap-2",
				"aria-label": "Disponibilités autour de votre ville",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					value: city,
					onChange: (event) => setCity(event.target.value),
					placeholder: "Votre ville",
					"aria-label": "Votre ville",
					maxLength: 100,
					className: tone === "light" ? "h-12 border-border bg-card text-base text-foreground placeholder:text-muted-foreground" : "h-12 border-primary-foreground/45 bg-background/90 text-base text-foreground placeholder:text-muted-foreground"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					variant: "secondary",
					size: "sm",
					...lavisProps(),
					"data-look-hero-voir": true,
					className: "h-12 bg-secondary px-5 text-secondary-foreground disabled:bg-secondary disabled:text-secondary-foreground disabled:opacity-60",
					disabled: loading || city.trim().length < 2,
					children: loading ? "Recherche" : "Voir"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				"aria-live": "polite",
				children: [counts && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: tone === "light" ? "mt-3 text-base font-medium text-foreground" : "mt-3 w-fit rounded-xl bg-black/55 px-3 py-2 text-base font-medium text-primary-foreground",
					children: proximityLine(counts.members)
				}), counts && searched && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: `/annonces?ville=${encodeURIComponent(searched)}`,
					onClick: () => {
						trackEvent("home_city_listings_clicked", { metadata: { members: counts.members } });
					},
					className: tone === "light" ? "mt-2 inline-flex min-h-11 items-center text-base font-semibold text-primary underline underline-offset-4" : "mt-2 inline-flex min-h-11 w-fit items-center rounded-xl bg-black/55 px-3 text-base font-semibold text-primary-foreground underline underline-offset-4",
					children: ["Voir les gardes autour de ", searched]
				})]
			}),
			message && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: tone === "light" ? "mt-2 text-sm text-foreground" : "mt-2 w-fit rounded-xl bg-black/55 px-3 py-2 text-sm text-primary-foreground",
				"aria-live": "polite",
				children: message
			})
		]
	});
}
async function getHomeSocialProof() {
	const { data, error } = await supabase.rpc("home_social_proof");
	if (error) throw error;
	return data ?? [];
}
var hasEnoughHomeSocialProof = (items) => items.length >= 2;
var formatter = new Intl.DateTimeFormat("fr-FR", {
	month: "long",
	year: "numeric"
});
function LivedItSection() {
	const { data = [], isLoading, isError } = useQuery({
		queryKey: ["home-social-proof"],
		queryFn: getHomeSocialProof,
		staleTime: 3e5
	});
	if (isLoading || isError || !hasEnoughHomeSocialProof(data)) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		id: "ils-lont-vecu",
		className: "bg-muted/30 py-[52px] scroll-mt-24 md:py-20",
		"aria-labelledby": "lived-title",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "lp-wide",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-4 text-center text-xs font-medium uppercase tracking-[0.2em] text-primary",
					children: "Ils l'ont vécu"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "lived-title",
					className: "text-center font-heading text-3xl font-semibold text-foreground md:text-5xl",
					children: "Les avis des membres"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mx-auto mt-4 max-w-2xl text-center font-body text-base text-muted-foreground",
					children: "Ici, on finit par se connaître. Après chaque garde, chacun laisse un avis sur l'autre."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3",
					children: data.map((item, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "rounded-lg border border-border bg-card p-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-heading text-lg leading-relaxed text-foreground",
								children: [
									"« ",
									proofExcerpt(item.proof_text),
									" »"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-5 text-sm font-semibold text-foreground",
								children: [displayName(item.first_name), item.city ? `, ${displayName(item.city)}` : ""]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("time", {
								className: "mt-1 block text-xs text-muted-foreground",
								dateTime: item.happened_at,
								children: formatter.format(new Date(item.happened_at))
							})
						]
					}, `${item.proof_type}-${item.happened_at}-${index}`))
				})
			]
		})
	});
}
var HOME_CONTENT_LAST_MODIFIED = "2026-12-13";
/**
* JSON-LD consolidé de la page d'accueil : un seul @graph
* (Organization, WebSite, WebPage, BreadcrumbList, Service, Person).
* Lot HOME11 (13/12/2026) : le balisage des questions quitte l'accueil avec
* leur bloc (Google demande des questions visibles) ; il reste sur /faq.
*/
function HomeJsonLd() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", {
		type: "application/ld+json",
		dangerouslySetInnerHTML: { __html: JSON.stringify({
			"@context": "https://schema.org",
			"@graph": [
				{
					"@type": "Organization",
					"@id": "https://guardiens.fr/#organization",
					name: "Guardiens",
					alternateName: ["Guardiens.fr", "House-sitting Guardiens"],
					url: "https://guardiens.fr",
					logo: {
						"@type": "ImageObject",
						url: "https://guardiens.fr/icons/icon-512.png",
						width: 512,
						height: 512
					},
					description: "Site français et gratuit de garde de maison et d'animaux entre particuliers (house-sitting), d'entraide et de sorties près de chez soi, partout en France. Mise en relation par affinité, identité vérifiable, avis publiés après chaque garde.",
					areaServed: {
						"@type": "Country",
						name: "France"
					},
					knowsAbout: [
						"House-sitting",
						"Pet-sitting",
						"Garde d'animaux à domicile",
						"Garde de maison",
						"Garde de jardin pendant une absence",
						"Garde de chien",
						"Garde de chat",
						"Entraide entre particuliers",
						"Entraide entre particuliers",
						"Score d'affinité entre propriétaires et gardiens",
						"Guides de race et de ville",
						"Chantiers participatifs entre particuliers"
					],
					slogan: "Près de chez vous, il y a toujours quelqu'un.",
					foundingDate: "2026-05-13",
					identifier: {
						"@type": "PropertyValue",
						propertyID: "SIRET",
						value: "894 864 040 00015"
					},
					founder: [{ "@id": "https://guardiens.fr/#founder-jeremie" }, { "@id": "https://guardiens.fr/#founder-elisa" }],
					address: {
						"@type": "PostalAddress",
						streetAddress: "22 rue Juiverie",
						postalCode: "69005",
						addressLocality: "Lyon",
						addressCountry: "FR"
					},
					email: "contact@guardiens.fr",
					sameAs: [...SOCIAL_LINKS.map((s) => s.url), "https://maps.app.goo.gl/wBCoMpnyRu8GbrTV7"]
				},
				{
					"@type": "WebSite",
					"@id": "https://guardiens.fr/#website",
					name: "Guardiens",
					url: "https://guardiens.fr",
					inLanguage: "fr-FR",
					publisher: { "@id": "https://guardiens.fr/#organization" }
				},
				{
					"@type": "WebPage",
					"@id": "https://guardiens.fr/#webpage",
					url: "https://guardiens.fr/",
					name: "Garde de maison et d'animaux, entraide et sorties | Guardiens",
					description: "Faites garder maison et animaux par un gardien proche, rendez-vous service, sortez ensemble, partout en France. Guardiens est gratuit.",
					inLanguage: "fr-FR",
					isPartOf: { "@id": "https://guardiens.fr/#website" },
					about: { "@id": "https://guardiens.fr/#organization" },
					primaryImageOfPage: {
						"@type": "ImageObject",
						url: HOME_OG_IMAGE
					},
					dateModified: HOME_CONTENT_LAST_MODIFIED,
					mainEntity: [{ "@id": "https://guardiens.fr/#service" }]
				},
				{
					"@type": "BreadcrumbList",
					"@id": "https://guardiens.fr/#breadcrumb",
					itemListElement: [{
						"@type": "ListItem",
						position: 1,
						name: "Accueil",
						item: "https://guardiens.fr/"
					}]
				},
				{
					"@type": "Service",
					"@id": "https://guardiens.fr/#service",
					name: "Garde de maison et d'animaux, entraide et sorties entre particuliers",
					description: "Garde de maison et d'animaux à domicile entre particuliers (house-sitting), coups de main et sorties près de chez soi. Gratuit pour tous les membres, partout en France.",
					provider: { "@id": "https://guardiens.fr/#organization" },
					areaServed: {
						"@type": "Country",
						name: "France"
					},
					serviceType: [
						"House-sitting",
						"Pet sitting",
						"Garde d'animaux à domicile",
						"Garde de maison",
						"Garde de jardin pendant une absence",
						"Garde de chien",
						"Garde de chat",
						"Entraide locale",
						"Sorties entre particuliers"
					]
				},
				{
					"@type": "Person",
					"@id": "https://guardiens.fr/#founder-jeremie",
					name: "Jérémie Martinot",
					jobTitle: "Cofondateur",
					worksFor: { "@id": "https://guardiens.fr/#organization" },
					url: "https://guardiens.fr/a-propos",
					sameAs: ["https://www.linkedin.com/in/jeremiemartinot"]
				},
				{
					"@type": "Person",
					"@id": "https://guardiens.fr/#founder-elisa",
					name: "Elisa",
					jobTitle: "Cofondatrice",
					worksFor: { "@id": "https://guardiens.fr/#organization" },
					url: "https://guardiens.fr/a-propos"
				}
			]
		}) }
	});
}
var RevealSection = import_react.forwardRef(({ children, className = "", delay = 0 }, forwardedRef) => {
	const prefersReduced = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		ref: forwardedRef,
		className: `${prefersReduced ? "" : "motion-safe:animate-fade-in"} ${className}`,
		style: delay && !prefersReduced ? {
			animationDelay: `${delay}s`,
			animationFillMode: "both"
		} : void 0,
		children
	});
});
RevealSection.displayName = "RevealSection";
var auteur_elisa_224_default = "/assets/auteur-elisa-224-DmW5RQRt.webp";
var auteur_jeremie_224_default = "/assets/auteur-jeremie-224-AfbI5dNK.webp";
/**
* Lot HOME8 (13 novembre 2026) : version courte du manifeste sur la home.
* Décision de Jérémie : la phrase forte, les quatre lignes de fin, les deux
* portraits et un lien vers l'histoire complète (/a-propos). Les phrases
* viennent mot pour mot du manifeste figé (skill guardiens,
* editorial/manifeste.md) : toute retouche passe par Jérémie.
*/
var CLOSING = [
	"l1",
	"l2",
	"l3",
	"l4"
];
function ManifesteSection() {
	const { t } = useTranslation();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		id: "notre-histoire",
		className: "bg-terra-soft/40 py-[52px] scroll-mt-24 md:py-24",
		"aria-labelledby": "manifeste-heading",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "lp-wide",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(RevealSection, {
				className: "mx-auto max-w-3xl text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: auteur_elisa_224_default,
							alt: t("landing.manifesto.alt_elisa"),
							width: 224,
							height: 224,
							loading: "lazy",
							decoding: "async",
							className: "h-20 w-20 rounded-full border-4 border-background object-cover md:h-28 md:w-28"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: auteur_jeremie_224_default,
							alt: t("landing.manifesto.alt_jeremie"),
							width: 224,
							height: 224,
							loading: "lazy",
							decoding: "async",
							className: "-ml-4 h-20 w-20 rounded-full border-4 border-background object-cover md:h-28 md:w-28"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-6 font-body text-base text-muted-foreground md:text-lg",
						children: t("landing.manifesto.lead")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						id: "manifeste-heading",
						className: "mt-3 font-heading text-2xl font-semibold leading-snug text-foreground md:text-5xl",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block",
								children: t("landing.manifesto.title_1")
							}),
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block",
								children: t("landing.manifesto.title_2")
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mx-auto mt-7 max-w-xl font-heading text-[17px] leading-relaxed text-foreground md:text-2xl",
						children: CLOSING.map((key) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "block",
							children: [t(`landing.manifesto.${key}`), " "]
						}, key))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-6 font-body text-base font-semibold text-foreground",
						children: t("landing.manifesto.signature")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/a-propos",
						onClick: () => {
							trackEvent("home_manifesto_clicked", { metadata: { location: "home" } });
						},
						className: "mt-5 inline-flex min-h-11 items-center justify-center rounded-full border border-foreground/25 bg-background px-7 py-3 font-body text-sm font-semibold text-foreground transition-colors hover:bg-background/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
						children: t("landing.manifesto.link")
					})
				]
			})
		})
	});
}
var final_arrivee_900_default = "/assets/final-arrivee-900-D2yh_h6I.webp";
var final_arrivee_450_default = "/assets/final-arrivee-450-DTt6RTbL.webp";
function FinalCtaSection() {
	const { t } = useTranslation();
	const navigate = useNavigate$1();
	const { isAuthenticated } = useAuth();
	const [dressing] = (0, import_react.useState)(() => currentDressing());
	const seasonArt = dressing ? SEASON_ART[dressing].arrivee : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		id: "commencer",
		className: "bg-background py-[52px] scroll-mt-24 md:py-20",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(RevealSection, {
			className: "lp-read text-center",
			children: [
				seasonArt ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: seasonArt.src,
					alt: "Aquarelle d'une personne qui arrive sous la neige devant une porte éclairée, un chien l'attend sur le seuil.",
					width: seasonArt.width,
					height: seasonArt.height,
					loading: "lazy",
					decoding: "async",
					"data-testid": "final-season-art",
					className: "mx-auto mb-5 md:mb-6 block w-[180px] md:w-[220px] h-auto"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: final_arrivee_900_default,
					srcSet: `${final_arrivee_450_default} 450w, ${final_arrivee_900_default} 900w`,
					sizes: "(max-width: 767px) 180px, 220px",
					alt: "Aquarelle d'une personne qui arrive devant une maison de village, un chien vient l'accueillir sur le seuil.",
					width: 900,
					height: 890,
					loading: "lazy",
					decoding: "async",
					className: "mx-auto mb-5 md:mb-6 block w-[180px] md:w-[220px] h-auto"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-4 text-xs font-medium uppercase tracking-[0.2em] text-primary",
					children: "À vous de commencer"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mb-6 font-heading text-3xl font-semibold leading-tight text-foreground md:text-5xl",
					children: t("landing.final.title")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mx-auto mb-10 max-w-lg font-body text-lg leading-relaxed text-muted-foreground",
					children: t("landing.final.lede")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col sm:flex-row gap-3 justify-center mb-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => {
							trackEvent("cta_proprio_clicked", { metadata: { location: "final_cta" } });
							navigate(homeCtaTarget("/sits/create", isAuthenticated));
						},
						className: HOME_BTN_PRIMARY,
						children: t("landing.final.cta_owner")
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => {
							trackEvent("cta_aid_clicked", { metadata: { location: "final_cta" } });
							navigate(homeCtaTarget("/petites-missions/creer", isAuthenticated));
						},
						className: HOME_BTN_SECONDARY,
						children: t("landing.final.cta_sitter")
					})]
				}),
				!isAuthenticated && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-body text-xs text-muted-foreground",
					children: t("landing.final.footnote")
				})
			]
		})
	});
}
var HERO_SEASON_SCENES = { hiver: {
	garde: {
		phrase: "Pour garder la maison et le chat.",
		alt: "Sous la neige, au coucher du soleil, des amis boivent un café chaud sur la terrasse d'un mas en pierre, un golden retriever et un chat au premier plan."
	},
	entraide: {
		phrase: "Pour déneiger l'allée.",
		alt: "Dans un potager enneigé, une femme tend un panier de bûches à un homme qui tient une pelle à neige."
	},
	sortie: {
		phrase: "Pour une partie de cartes.",
		alt: "À la tombée du jour, quatre amis emmitouflés jouent aux cartes sous une pergola enneigée, un chien couché sous la table."
	},
	balade: {
		phrase: "Pour une balade avec le chien.",
		alt: "Sur un chemin enneigé, une personne promène son chien vers une maison de montagne aux fenêtres éclairées."
	}
} };
/** Dossier des scènes de saison, version comprise. */
/** Lot HOME12 : v3, scènes d'hiver refaites en jumeau de l'été (photos = première image de chaque vidéo). */
var HERO_SEASON_DIR = "/saison/hero/v3";
var heroSeasonPhoto = (season, key, format) => `${HERO_SEASON_DIR}/${season}-${key}-${format}.webp`;
/** Sources de la photo d'une scène de saison, téléphone puis ordinateur (mêmes chaînes dans index.html). */
var heroSeasonSrcSet = (season, key) => ({
	portrait: `${heroSeasonPhoto(season, key, "portrait-480")} 480w, ${heroSeasonPhoto(season, key, "portrait-752")} 752w`,
	paysage: `${heroSeasonPhoto(season, key, "960")} 960w, ${heroSeasonPhoto(season, key, "1344")} 1344w`,
	src: heroSeasonPhoto(season, key, "1344")
});
/** Lot HOME12 : vidéos de saison à la couleur intégrée, et leur première image (photo des scènes 2 à 4). */
var HERO_SEASON_VIDEO_DIR = "/saison/hero/v3";
var heroSeasonVideo = (season, key, format) => `${HERO_SEASON_VIDEO_DIR}/${season}-${key}-${format}.mp4`;
var heroSeasonFrame = (season, key, format) => `${HERO_SEASON_VIDEO_DIR}/${season}-${key}-${format}.webp`;
/**
* Lot HOME11 (13/12/2026, audit claude/lots/audit-home-12-decembre-2026.md,
* maquette Claude Design « Home Guardiens : avant et après », « ok go fusionne
* publie tout » de Jérémie) : le hero montre quatre scènes, une par usage du
* site (garde, entraide, sorties, balades), qui se relaient toutes les 5 s par
* un lavis d'aquarelle. La première scène reste la photo du lot HOME1, chargée
* en priorité (élément principal de l'écran, #boot-hero d'index.html aligné) ;
* les trois autres ne se montent qu'après le premier affichage et ne pèsent
* donc pas sur le chargement. Mouvement réduit demandé : aucune rotation, les
* onglets restent utilisables, le lavis devient un fondu immédiat.
*
* Lot HOME11b (13/12/2026, devis Higgsfield validé, « Ok go ») : chaque scène
* a sa vidéo lente de 5 s (Seedance 2.5, 720p, muette), une en 16:9 pour
* l'ordinateur et une en 9:16 pour le téléphone, posée au-dessus de sa photo
* qui sert d'affiche. Une vidéo ne se charge que pour la scène affichée et la
* suivante, jamais en mouvement réduit ni en mode économie de données.
*
* Lot HOME12 (13/12/2026, démonstration avant / après
* https://claude.ai/artifact/YU4T7R4ghbTJ3NXHcYsATi, « fondu doux » choisi par
* Jérémie) : lecture fluide. Fondu de 1,8 s à la place du lavis de 2,6 s ; la
* vidéo qui sort continue de jouer pendant le fondu ; vitesse 0,85 gardée ;
* scène de 5,1 s, calée sur le clip ralenti pour que le fondu parte pendant ses
* dernières images ; les photos des scènes 2 à 4 sont la première image de leur
* vidéo (aucun saut au démarrage) ; la couleur est intégrée aux fichiers (plus
* de filtre calculé sur la vidéo) ; la vidéo de la scène 1 n'entre qu'au
* deuxième tour (sa photo prioritaire n'est pas sa première image) ; boucle
* après le choix d'un onglet.
*/
/** Lot SAIS1 : saison de l'habillage, lue une fois par composant. */
function useHeroSeason() {
	const [dressing] = (0, import_react.useState)(() => currentDressing());
	return dressing;
}
var HERO_SCENES = [
	{
		key: "garde",
		label: "Garde",
		phrase: "Pour garder la maison et le chat.",
		alt: "Au coucher du soleil, des amis partagent un repas en terrasse devant un mas en pierre, un golden retriever et un chat au premier plan."
	},
	{
		key: "entraide",
		label: "Entraide",
		phrase: "Pour arroser les tomates.",
		alt: "Au potager, au soleil couchant, une femme tend un panier de légumes à un homme qui tient un arrosoir."
	},
	{
		key: "sortie",
		label: "Sorties",
		phrase: "Pour une partie de cartes.",
		alt: "À la tombée du jour, quatre personnes jouent aux cartes sous une tonnelle éclairée, un chien couché près de la table."
	},
	{
		key: "balade",
		label: "Balades",
		phrase: "Pour une balade avec le chien.",
		alt: "Deux personnes marchent sur un chemin entre les vignes avec leurs deux chiens."
	}
];
/** Lot HOME12 : vidéos des scènes, couleur intégrée : public/hero-scenes/v3/{scène}-16x9.mp4 et -9x16.mp4. */
var HERO_SCENES_VIDEO_DIR = "/hero-scenes/v3";
var heroSceneVideo = (key, format) => `${HERO_SCENES_VIDEO_DIR}/${key}-${format}.mp4`;
/** Première image de la vidéo, même cadrage : photo des scènes 2 à 4, aucun saut quand la vidéo démarre. */
var heroSceneFrame = (key, format) => `${HERO_SCENES_VIDEO_DIR}/${key}-${format}.webp`;
/** Vidéos permises : ni mouvement réduit, ni économie de données. */
function heroVideosAllowed() {
	if (typeof window === "undefined" || prefersReducedMotion()) return false;
	return navigator.connection?.saveData !== true;
}
/** Durée d'une scène, en millisecondes : clip de 5,04 s lu à 0,85 (5,93 s), le fondu part 0,8 s avant sa fin. */
var HERO_SCENE_MS = 5100;
/** Vitesse de lecture des vidéos (lente, validée par Jérémie). */
var HERO_VIDEO_RATE = .85;
/** Délai avant de monter les scènes 2 à 4 : après le premier affichage. */
var SECONDARY_SCENES_DELAY_MS = 1200;
function prefersReducedMotion() {
	return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
/** Rotation des scènes : arrêtée au premier choix d'un onglet, et onglet caché. */
function useHeroScenes() {
	const [active, setActive] = (0, import_react.useState)(0);
	const [previous, setPrevious] = (0, import_react.useState)(0);
	const [ready, setReady] = (0, import_react.useState)(false);
	const [manual, setManual] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const timer = window.setTimeout(() => setReady(true), SECONDARY_SCENES_DELAY_MS);
		return () => window.clearTimeout(timer);
	}, []);
	(0, import_react.useEffect)(() => {
		if (!ready || manual || prefersReducedMotion()) return;
		const timer = window.setInterval(() => {
			if (typeof document !== "undefined" && document.hidden) return;
			setActive((current) => {
				setPrevious(current);
				return (current + 1) % HERO_SCENES.length;
			});
		}, HERO_SCENE_MS);
		return () => window.clearInterval(timer);
	}, [ready, manual]);
	return {
		active,
		previous,
		ready,
		manual,
		select: (0, import_react.useCallback)((index) => {
			setManual(true);
			setReady(true);
			setActive((current) => {
				if (current !== index) setPrevious(current);
				return index;
			});
		}, [])
	};
}
/** Classe d'une couche selon son rôle : visible, précédente (dessous), cachée. */
function sceneLayerClass(index, active, previous) {
	if (index === active) return "hero-scene is-active";
	if (index === previous) return "hero-scene is-previous";
	return "hero-scene is-hidden";
}
/**
* Couches des scènes 2 à 4 (la scène 1 est la photo prioritaire de Landing).
* Lot SAIS2 : pendant une saison, ce sont les photos de la saison ; la scène 1
* de saison est elle-même la photo prioritaire, l'hiver est là dès la première image.
*/
function HeroSecondaryScenes({ state }) {
	const season = useHeroSeason();
	if (!state.ready) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: HERO_SCENES.slice(1).map((scene, offset) => {
		const index = offset + 1;
		const frame = (format) => season ? heroSeasonFrame(season, scene.key, format) : heroSceneFrame(scene.key, format);
		const alt = season ? HERO_SEASON_SCENES[season][scene.key].alt : scene.alt;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("picture", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("source", {
				media: "(max-width: 767px)",
				type: "image/webp",
				srcSet: frame("9x16")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("source", {
				type: "image/webp",
				srcSet: frame("16x9")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: frame("16x9"),
				alt: index === state.active ? alt : "",
				"aria-hidden": index === state.active ? void 0 : true,
				width: 1280,
				height: 720,
				loading: "lazy",
				decoding: "async",
				"data-testid": season ? `hero-season-${season}-${scene.key}` : `hero-scene-${scene.key}`,
				className: `${sceneLayerClass(index, state.active, state.previous)} absolute inset-0 h-full w-full object-cover object-bottom md:object-center`
			})
		] }, season ? `${season}-${scene.key}` : scene.key);
	}) });
}
/**
* Vidéos des scènes, au-dessus des photos (même classe de couche, donc même
* lavis). Montées pour la scène affichée et la suivante, au fil de la rotation ;
* la vidéo de la scène affichée repart du début, les autres sont en pause.
*/
function HeroSceneVideos({ state }) {
	const [allowed, setAllowed] = (0, import_react.useState)(false);
	const [format, setFormat] = (0, import_react.useState)("16x9");
	const [mounted, setMounted] = (0, import_react.useState)(() => /* @__PURE__ */ new Set());
	const [firstVideoOk, setFirstVideoOk] = (0, import_react.useState)(false);
	const refs = (0, import_react.useRef)(/* @__PURE__ */ new Map());
	const started = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		setAllowed(heroVideosAllowed());
	}, []);
	const season = useHeroSeason();
	(0, import_react.useEffect)(() => {
		if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
		const query = window.matchMedia("(min-width: 768px)");
		const apply = () => setFormat(query.matches ? "16x9" : "9x16");
		apply();
		query.addEventListener?.("change", apply);
		return () => query.removeEventListener?.("change", apply);
	}, []);
	(0, import_react.useEffect)(() => {
		if (state.active !== 0) setFirstVideoOk(true);
	}, [state.active]);
	(0, import_react.useEffect)(() => {
		if (!allowed || !state.ready) return;
		setMounted((current) => {
			const wanted = [state.active, (state.active + 1) % HERO_SCENES.length].filter((i) => i !== 0 || firstVideoOk);
			if (wanted.every((i) => current.has(i))) return current;
			const copy = new Set(current);
			wanted.forEach((i) => copy.add(i));
			return copy;
		});
	}, [
		allowed,
		state.ready,
		state.active,
		firstVideoOk
	]);
	(0, import_react.useEffect)(() => {
		refs.current.forEach((video, id) => {
			const index = Number(id.split(":")[0]);
			try {
				video.defaultPlaybackRate = HERO_VIDEO_RATE;
				video.playbackRate = HERO_VIDEO_RATE;
				video.loop = state.manual && index === state.active;
				if (index === state.active) {
					const key = `${state.active}:${format}`;
					if (started.current !== key) {
						started.current = key;
						video.currentTime = 0;
					}
					const playing = video.play();
					if (playing && typeof playing.catch === "function") playing.catch(() => void 0);
				} else if (index !== state.previous) video.pause();
			} catch {}
		});
	}, [
		state.active,
		state.previous,
		state.manual,
		mounted,
		format
	]);
	if (!allowed || !state.ready) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: HERO_SCENES.map((scene, index) => {
		if (!mounted.has(index)) return null;
		const layer = index === 0 && state.active === 0 && state.previous === 0 ? "hero-scene is-active is-first" : sceneLayerClass(index, state.active, state.previous);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
			ref: (node) => {
				const id = `${index}:${format}`;
				if (node) refs.current.set(id, node);
				else refs.current.delete(id);
			},
			src: season ? heroSeasonVideo(season, scene.key, format) : heroSceneVideo(scene.key, format),
			muted: true,
			playsInline: true,
			preload: "auto",
			"aria-hidden": "true",
			tabIndex: -1,
			"data-testid": `hero-video-${scene.key}-${format}`,
			className: `${layer} absolute inset-0 h-full w-full object-cover ${format === "16x9" ? "object-center" : "object-bottom"}`
		}, `${scene.key}-${format}`);
	}) });
}
/** Phrase de la scène, en fondu enchaîné, dans l'ordre des onglets. */
function HeroScenePhrase({ state }) {
	const season = useHeroSeason();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid",
		"aria-live": "off",
		children: HERO_SCENES.map((scene, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			"aria-hidden": index === state.active ? void 0 : true,
			className: `hero-phrase [grid-area:1/1] font-heading italic text-lg md:text-[28px] leading-snug text-white/95 ${index === state.active ? "is-on" : ""}`,
			children: season ? HERO_SEASON_SCENES[season][scene.key].phrase : scene.phrase
		}, scene.key))
	});
}
/** Onglets des scènes, au bas du hero. */
function HeroSceneTabs({ state }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mt-8 flex gap-2.5 md:mt-10 md:max-w-[760px]",
		role: "group",
		"aria-label": "Scènes du site",
		children: HERO_SCENES.map((scene, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			"aria-pressed": index === state.active,
			onClick: () => state.select(index),
			className: `min-h-11 flex-1 border-t-[3px] bg-transparent pt-3 text-left font-body text-sm md:text-[15px] text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 ${index === state.active ? "border-white font-bold" : "border-white/35 font-medium opacity-80"}`,
			children: scene.label
		}, scene.key))
	});
}
/**
* Styles des couches. Lot HOME12 : fondu de 1,8 s (opacité seule, calculée par
* la carte graphique) à la place du masque d'aquarelle animé, et plus aucun
* filtre de couleur sur les vidéos (intégré aux fichiers). La photo prioritaire
* de la scène 1 garde le filtre (hero-photo-1), sans zoom.
*/
var HERO_SCENES_CSS = `
.hero-scene.is-hidden{z-index:0;opacity:0;transition:none}
.hero-scene.is-previous{z-index:1;opacity:1;transition:none}
.hero-scene.is-active{z-index:2;opacity:1;transition:opacity 1.8s cubic-bezier(.45,0,.25,1)}
.hero-scene.is-first{transition:none}
.hero-photo-1{filter:sepia(.1) saturate(.92) contrast(1.04)}
.hero-phrase{opacity:0;transform:translate3d(0,8px,0);transition:opacity .45s ease,transform .45s ease}
.hero-phrase.is-on{opacity:1;transform:none;transition-delay:.5s}
@media (prefers-reduced-motion:reduce){
.hero-scene.is-active{transition:none}
.hero-phrase,.hero-phrase.is-on{transition:none}
}
`;
/** Phrase du chiffre vivant ; null quand il n'y a rien de juste à dire. */
function familyCountLine(key, count) {
	if (count === null) return null;
	if (key === "sorties" && count === 0) return "Proposez la première près de chez vous";
	if (count <= 0) return null;
	if (key === "garde") return count === 1 ? "1 garde ouverte en ce moment" : `${count} gardes ouvertes en ce moment`;
	if (key === "entraide") return count === 1 ? "1 coup de main ouvert" : `${count} coups de main ouverts`;
	return count === 1 ? "1 sortie à venir" : `${count} sorties à venir`;
}
/**
* Lot SAIS1 : carte de vœux de saison, signée des fondateurs. Ne rend rien
* hors saison. Thème clair seulement (la neige des aquarelles disparaît sur
* fond sombre).
*/
function SeasonGreeting({ className = "" }) {
	const [dressing] = (0, import_react.useState)(() => currentDressing());
	if (!dressing) return null;
	const art = SEASON_ART[dressing].greeting;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
		"data-testid": "season-greeting",
		"data-season-greeting": dressing,
		"aria-label": "Un mot de saison",
		className: `mx-auto flex max-w-xl flex-col items-center gap-3.5 rounded-[20px] border px-6 py-7 text-center dark:hidden md:px-10 md:py-9 border-[hsl(204_18%_87%)] bg-[hsl(204_30%_96%)] ${className}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: art.src,
				alt: "",
				"aria-hidden": "true",
				width: art.width,
				height: art.height,
				loading: "lazy",
				decoding: "async",
				className: `pointer-events-none h-auto select-none w-[190px] md:w-[240px]`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "m-0 font-heading text-[22px] italic leading-snug text-foreground md:text-[26px]",
				children: SEASON_GREETINGS[dressing]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "m-0 font-body text-sm tracking-wide text-muted-foreground",
				children: SEASON_SIGNATURE
			})
		]
	});
}
/**
* Lot LIS1 : décors d'hiver peints dans la même aquarelle que les boutons
* (Higgsfield GPT Image 2.6, 13/12/2026). Décor pur, thème clair seulement.
*/
/**
* Sol de neige du bas du hero : les bosses de neige sont peintes au-dessus d'un
* aplat à la couleur exacte du fond de page (#FAF8F5), la page sort de la photo.
*/
function LookSnowGround() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		"aria-hidden": "true",
		"data-testid": "look-snow-ground",
		className: "pointer-events-none absolute inset-x-0 -bottom-[1px] z-[5] h-[72px] select-none bg-no-repeat dark:hidden md:h-[84px]",
		style: {
			backgroundImage: `url(${LOOK_ART.neigeSol})`,
			backgroundSize: "100% 100%",
			backgroundPosition: "center bottom"
		}
	});
}
/** Branche enneigée aux baies terracotta, à côté d'un titre de section. */
function LookBranch({ className = "h-[72px] md:h-[104px]" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src: LOOK_ART.branche.src,
		alt: "",
		"aria-hidden": "true",
		width: LOOK_ART.branche.width,
		height: LOOK_ART.branche.height,
		loading: "lazy",
		decoding: "async",
		"data-testid": "look-branch",
		className: `pointer-events-none w-auto flex-none select-none dark:hidden ${className}`
	});
}
/**
* Lot HOME11 (13/12/2026, audit claude/lots/audit-home-12-decembre-2026.md) :
* les quatre usages du site, chacun avec un surtitre, un titre porteur des mots
* recherchés, une phrase qui dit ce que c'est, un chiffre vivant et des liens
* vers les pages que Google montre déjà (Search Console au 02/12/2026 :
* /house-sitting/lyon, paris et grenoble, guides de Lyon, Nantes, Marseille et
* Chambéry). Remplace les trois familles (HomeFamilies) sous les chiffres.
* Les comptes sont des lectures d'en-tête demandées quand le bloc approche de
* l'écran (budget de lectures de l'accueil, verrou src/__tests__/p3/).
*/
var HOME_ACTIVITIES = [
	{
		key: "garde",
		eyebrow: "Partir tranquille",
		title: "Garde de maison et d'animaux",
		text: "C'est le house-sitting entre particuliers : un gardien habite chez vous pendant votre absence et s'occupe de vos chiens, chats ou poules. Vos animaux gardent leurs habitudes, la maison reste habitée.",
		image: univers_gardes_320_default,
		links: [
			{
				to: "/annonces",
				label: "Voir les annonces"
			},
			{
				to: "/house-sitting/lyon",
				label: "Home sitting à Lyon"
			},
			{
				to: "/house-sitting/paris",
				label: "Home sitting à Paris"
			},
			{
				to: "/house-sitting/grenoble",
				label: "Home sitting à Grenoble"
			}
		]
	},
	{
		key: "entraide",
		eyebrow: "Se rendre service",
		title: "Coups de main entre particuliers",
		text: "Un potager à arroser, des courses, un trajet, une étagère à monter : vous demandez, quelqu'un tout près répond « Je peux ».",
		image: univers_entraide_320_default,
		links: [{
			to: "/petites-missions/creer",
			label: "Demander un coup de main",
			member: true
		}, {
			to: "/petites-missions",
			label: "Voir l'entraide"
		}]
	},
	{
		key: "sorties",
		eyebrow: "Se retrouver",
		title: "Sorties près de chez vous",
		text: "Une sortie, c'est un moment que l'on propose autour de chez soi : une partie de cartes, un match, une randonnée, un marché. Vous proposez, ceux qui en ont envie viennent.",
		image: spot_jeux_480_default,
		links: [{
			to: "/sorties/proposer",
			label: "Proposer une sortie",
			member: true
		}, {
			to: "/sorties",
			label: "Voir les sorties"
		}]
	},
	{
		key: "balades",
		eyebrow: "Se balader",
		title: "Où promener son chien",
		text: "Parcs, sentiers et adresses utiles, repérés ville par ville, et les balades préférées des membres.",
		image: es_vide_promenade_384_default,
		links: [
			{
				to: "/guides/lyon",
				label: "Lyon"
			},
			{
				to: "/guides/nantes",
				label: "Nantes"
			},
			{
				to: "/guides/marseille",
				label: "Marseille"
			},
			{
				to: "/guides/chambery",
				label: "Chambéry"
			},
			{
				to: "/guides",
				label: "Tous les guides"
			}
		]
	}
];
/** Phrase du chiffre vivant d'un usage ; null quand il n'y a rien de juste à dire. */
function activityCountLine(key, counts) {
	if (key === "garde") return familyCountLine("garde", counts.garde);
	if (key === "entraide") return familyCountLine("entraide", counts.entraide);
	if (key === "sorties") return familyCountLine("sorties", counts.sorties);
	if (counts.guides === null || counts.guides <= 0) return null;
	return counts.guides === 1 ? "1 guide de ville" : `${counts.guides} guides de ville`;
}
function useActivityCounts(target) {
	const [counts, setCounts] = (0, import_react.useState)({
		garde: null,
		entraide: null,
		sorties: null,
		guides: null
	});
	const [visible, setVisible] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const node = target.current;
		if (!node || typeof IntersectionObserver === "undefined") return;
		const observer = new IntersectionObserver((entries) => {
			if (entries.some((entry) => entry.isIntersecting)) {
				setVisible(true);
				observer.disconnect();
			}
		}, { rootMargin: "300px 0px" });
		observer.observe(node);
		return () => observer.disconnect();
	}, [target]);
	(0, import_react.useEffect)(() => {
		if (!visible) return;
		let active = true;
		const now = (/* @__PURE__ */ new Date()).toISOString();
		const db = supabase;
		Promise.all([
			db.from("public_open_sits").select("id", {
				count: "exact",
				head: true
			}).eq("has_ended", false),
			db.from("public_small_missions").select("id", {
				count: "exact",
				head: true
			}).eq("status", "open").eq("mission_type", "besoin").neq("category", "projet"),
			db.from("public_outings").select("id", {
				count: "exact",
				head: true
			}).eq("status", "open").gt("starts_at", now),
			db.from("city_guides").select("id", {
				count: "exact",
				head: true
			}).eq("published", true)
		]).then(([sits, needs, outings, guides]) => {
			if (!active) return;
			const read = (result) => result.error ? null : result.count ?? null;
			setCounts({
				garde: read(sits),
				entraide: read(needs),
				sorties: read(outings),
				guides: read(guides)
			});
		}).catch(() => void 0);
		return () => {
			active = false;
		};
	}, [visible]);
	return counts;
}
/** Lot SAIS2 : pendant la saison, chaque usage a sa vignette de saison. */
var SEASON_VIGNETTE = {
	garde: "gardes",
	entraide: "entraide",
	sorties: "sorties",
	balades: "balades"
};
function HomeActivities() {
	const { isAuthenticated } = useAuth();
	const [dressing] = (0, import_react.useState)(() => currentDressing());
	const sectionRef = (0, import_react.useRef)(null);
	const counts = useActivityCounts(sectionRef);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		ref: sectionRef,
		id: "ce-que-vous-pouvez-faire",
		className: "scroll-mt-24 bg-background py-14 md:py-16",
		"aria-labelledby": "home-activities-title",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "lp-wide",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start justify-between gap-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mb-2 font-body text-xs font-semibold uppercase tracking-[0.16em] text-terra",
								children: "Près de chez vous"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								id: "home-activities-title",
								className: "max-w-3xl font-heading text-[28px] md:text-[42px] font-bold leading-[1.12] text-foreground text-balance",
								children: "Garde de maison et d'animaux, coups de main, sorties et balades"
							})]
						}),
						dressing && isLookOn() && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookBranch, { className: "-mr-2 h-[48px] md:mr-0 md:h-[104px]" }),
						dressing && !isLookOn() && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: SEASON_ART[dressing].skis.src,
							alt: "",
							"aria-hidden": "true",
							width: SEASON_ART[dressing].skis.width,
							height: SEASON_ART[dressing].skis.height,
							loading: "lazy",
							decoding: "async",
							"data-testid": "home-season-skis",
							className: "pointer-events-none h-[92px] w-auto flex-none select-none dark:hidden md:h-[132px]"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 max-w-2xl font-body text-base md:text-lg leading-relaxed text-muted-foreground",
					children: "Une maison à garder, un potager à arroser, une partie de cartes, une balade : on se rend service et on se retrouve, près de chez soi. Tout est gratuit."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-8 grid gap-x-10 md:grid-cols-2",
					children: HOME_ACTIVITIES.map((activity) => {
						const line = activityCountLine(activity.key, counts);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex gap-5 border-t border-border py-6",
							"data-testid": `home-activity-${activity.key}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: seasonalArt(SEASON_VIGNETTE[activity.key], activity.image, dressing),
								alt: "",
								"aria-hidden": "true",
								width: 96,
								height: 96,
								loading: "lazy",
								decoding: "async",
								className: "h-20 w-20 flex-none object-contain md:h-24 md:w-24"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mb-1 font-body text-xs font-semibold uppercase tracking-[0.14em] text-terra",
										children: activity.eyebrow
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "mb-1.5 font-heading text-xl md:text-[23px] font-bold leading-tight text-foreground",
										children: activity.title
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mb-2 font-body text-[15px] md:text-base leading-relaxed text-muted-foreground",
										children: activity.text
									}),
									line && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mb-1.5 font-body text-[15px] font-semibold text-primary",
										"data-testid": `home-activity-count-${activity.key}`,
										children: line
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "flex flex-wrap items-center gap-x-4 font-body text-[15px] leading-relaxed md:block",
										children: activity.links.map((link, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [index > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											"aria-hidden": "true",
											className: "hidden text-muted-foreground md:inline",
											children: " · "
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: link.member ? homeCtaTarget(link.to, isAuthenticated) : link.to,
											onClick: () => void trackEvent("home_family_clicked", { metadata: {
												family: activity.key,
												target: link.to
											} }),
											className: "inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4 md:min-h-0",
											children: link.label
										})] }, link.to))
									})
								]
							})]
						}, activity.key);
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "border-t border-border pt-5 font-body text-[15px] text-muted-foreground",
					children: [
						"Et aussi :",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/questions",
							className: "font-semibold text-primary underline underline-offset-4",
							children: "une question à poser au coin"
						}),
						",",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/projets",
							className: "font-semibold text-primary underline underline-offset-4",
							children: "un chantier participatif"
						}),
						",",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/associations",
							className: "font-semibold text-primary underline underline-offset-4",
							children: "une association à soutenir"
						}),
						"."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeasonGreeting, { className: "mt-10 md:mt-12" })
			]
		})
	});
}
/**
* Lot HOME11 (13/12/2026, retour de Jérémie : « trop de texte, imbuvable, et
* pas juste sous le hero ») : « Comment ça marche ? » en trois lignes, après
* les usages et la vitrine. La définition longue vit dans « Guardiens en bref ».
*/
var HOW_IT_WORKS_STEPS = [
	{
		title: "Vous publiez",
		text: "Une garde, un coup de main ou une sortie."
	},
	{
		title: "Les membres proches répondent",
		text: "Vous lisez leur profil et leurs avis."
	},
	{
		title: "Vous choisissez",
		text: "La rencontre se décide entre vous."
	}
];
function HomeHowItWorks() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		id: "comment-ca-marche",
		className: "scroll-mt-24 border-b border-border bg-background py-12 md:py-[52px]",
		"aria-labelledby": "how-it-works-title",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "lp-wide grid items-start gap-5 md:grid-cols-[minmax(0,1.15fr)_repeat(3,minmax(0,1fr))] md:gap-8",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "how-it-works-title",
				className: "mb-2 font-heading text-[26px] md:text-[30px] font-bold leading-tight text-foreground",
				children: "Comment ça marche ?"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/actualites/c-est-quoi-le-house-sitting",
				className: "inline-flex min-h-11 items-center font-body text-[15px] font-semibold text-primary underline underline-offset-4 md:min-h-0",
				children: "Le house-sitting, comment ça se passe ?"
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "contents",
				children: HOW_IT_WORKS_STEPS.map((step, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex gap-3.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						className: "font-heading text-[38px] font-bold leading-none text-primary",
						children: index + 1
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "mb-1 mt-0.5 font-heading text-xl font-bold text-foreground",
						children: step.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-body text-base text-muted-foreground",
						children: step.text
					})] })]
				}, step.title))
			})]
		})
	});
}
/**
* Lot HOME11 (13/12/2026, retour de Jérémie sur la maquette : « plus de
* critères pour l'illustrer, véhiculé, plutôt un couple de retraités, plutôt
* actif ») : « Vous choisissez » raconte l'affinité critère par critère, entre
* ce que décrit une propriétaire et ce que déclarent des gardiens. Chaque
* critère affiché existe dans le moteur (product/affinite.md) : animaux,
* profil souhaité (preferred_sitter_types), rythme de vie (life_pace),
* présence (presence_expected), voiture (has_vehicle, quand la garde demande
* une voiture), tabac (smoker_accepted et smoker), jardin (interests),
* distance. Un critère seulement « proche » montre un score honnête.
* Remplace ChoisirSection sur l'accueil.
*/
var AFFINITY_MATCH_ROWS = [
	{
		criterion: "Animaux",
		owner: "Un chien et deux chats",
		level: "ok",
		sitter: "Ont déjà gardé chiens et chats"
	},
	{
		criterion: "Profil souhaité",
		owner: "Un couple de retraités",
		level: "ok",
		sitter: "Couple de retraités"
	},
	{
		criterion: "Rythme de vie",
		owner: "Plutôt calme",
		level: "near",
		sitter: "Plutôt actif"
	},
	{
		criterion: "Présence",
		owner: "Quelqu'un là dans la journée",
		level: "ok",
		sitter: "Présents la journée"
	},
	{
		criterion: "Voiture",
		owner: "Maison isolée, voiture utile",
		level: "ok",
		sitter: "Véhiculés"
	},
	{
		criterion: "Tabac",
		owner: "Non-fumeur",
		level: "ok",
		sitter: "Non-fumeurs"
	},
	{
		criterion: "Jardin",
		owner: "Un potager à arroser",
		level: "ok",
		sitter: "Aiment jardiner"
	},
	{
		criterion: "Distance",
		owner: "Le plus près possible",
		level: "ok",
		sitter: "À 12 km"
	}
];
function MatchBadge({ level, small = false }) {
	const size = small ? "h-5 w-5 text-[11px]" : "h-7 w-7 text-[15px]";
	return level === "ok" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		role: "img",
		"aria-label": "Correspond",
		className: `inline-flex ${size} flex-none items-center justify-center rounded-full bg-primary/10 font-bold text-primary`,
		children: "✓"
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		role: "img",
		"aria-label": "Proche",
		className: `inline-flex ${size} flex-none items-center justify-center rounded-full bg-terra-soft font-bold text-terra`,
		children: "≈"
	});
}
function AffinityMatchSection() {
	const { isAuthenticated } = useAuth();
	const score = 88;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		id: "vous-choisissez",
		className: "scroll-mt-24 bg-background py-14 md:py-[68px]",
		"aria-labelledby": "affinity-match-title",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "lp-wide",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-2 font-body text-xs font-semibold uppercase tracking-[0.16em] text-terra",
					children: "Vous choisissez"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "affinity-match-title",
					className: "max-w-3xl font-heading text-[28px] md:text-[42px] font-bold leading-[1.12] text-foreground text-balance",
					children: "Choisir son gardien, avec le score d'affinité"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 max-w-2xl font-body text-base md:text-lg leading-relaxed text-muted-foreground",
					children: "Vous décrivez qui vous voulez chez vous, Guardiens montre ce qui vous rapproche, critère par critère. Voici Camille, et Annie et Gérard."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-8 grid items-start gap-8 md:grid-cols-[230px_minmax(0,1fr)] md:gap-10",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								role: "img",
								"aria-label": `Affinité ${score} pour cent`,
								className: "mx-auto flex h-[150px] w-[150px] items-center justify-center rounded-full",
								style: { background: `conic-gradient(hsl(var(--primary)) 0%, #7C8A45 ${Math.round(score * .57)}%, #C8A24B ${score}%, hsl(var(--muted)) ${score}%)` },
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex h-[124px] w-[124px] flex-col items-center justify-center rounded-full bg-background",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-heading text-4xl font-bold leading-none text-foreground",
										children: [score, " %"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-body text-[13px] text-muted-foreground",
										children: "Affinité"
									})]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mx-auto mt-3.5 max-w-[210px] font-body text-[15px] text-muted-foreground",
								children: "Chaque critère compte selon son importance pour la garde. Un critère laissé vide reste neutre."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-4 flex items-center justify-center gap-4 font-body text-sm text-muted-foreground",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MatchBadge, {
										level: "ok",
										small: true
									}), " Correspond"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MatchBadge, {
										level: "near",
										small: true
									}), " Proche"]
								})]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rounded-[6px_20px_20px_6px] bg-card px-5 pb-3 pt-5 shadow-[0_10px_24px_rgba(29,27,22,.07)] md:px-7",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
							className: "w-full border-collapse text-left font-body text-[15px] md:text-base",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("caption", {
									className: "sr-only",
									children: "Correspondance critère par critère entre Camille et Annie et Gérard"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										scope: "col",
										className: "pb-3 pr-2 align-bottom font-heading text-lg md:text-[21px] font-bold leading-tight text-foreground",
										children: "Camille part dix jours"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										scope: "col",
										className: "w-10 pb-3 md:w-12",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "sr-only",
											children: "Correspondance"
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										scope: "col",
										className: "pb-3 pl-2 align-bottom font-heading text-lg md:text-[21px] font-bold leading-tight text-foreground",
										children: "Annie et Gérard aiment garder"
									})
								] }) }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: AFFINITY_MATCH_ROWS.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
									className: "border-t border-border",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
											className: "py-2.5 pr-2 align-middle",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "block text-[11px] font-semibold uppercase tracking-[0.14em] text-terra",
												children: row.criterion
											}), row.owner]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2.5 text-center align-middle",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MatchBadge, { level: row.level })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2.5 pl-2 align-middle text-foreground",
											children: row.sitter
										})
									]
								}, row.criterion)) })
							]
						})
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-8 max-w-3xl font-body text-base md:text-lg leading-relaxed text-foreground",
					children: "Camille lit leur profil et leurs avis, leur écrit, et choisit. Écusson « Identité vérifiée » pour les profils contrôlés, avis publiés après chaque garde, rencontre avant si vous le souhaitez."
				}),
				!isAuthenticated && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-7",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/inscription",
						onClick: () => {
							trackEvent("cta_signup_clicked", { metadata: { location: "vous-choisissez" } });
						},
						className: "inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-8 py-3 font-body text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
						children: "Décrire mon gardien idéal"
					})
				})
			]
		})
	});
}
/**
* Lot HOME11 (13/12/2026) : « Guardiens en bref », des faits courts et datés
* que les moteurs et les assistants peuvent reprendre tels quels. Le nombre de
* membres vient du même compteur que la bande de chiffres (get_public_stats),
* daté du jour de Paris ; sans compteur lisible, la ligne se passe du chiffre.
*/
var parisDay = new Intl.DateTimeFormat("fr-FR", {
	day: "numeric",
	month: "long",
	year: "numeric",
	timeZone: "Europe/Paris"
});
/** « 2 061 membres inscrits au 13 décembre 2026 : … » ; sans chiffre, la phrase seule. */
function membersFact(members, today = /* @__PURE__ */ new Date()) {
	const who = "propriétaires, gardiens et habitants qui s'entraident.";
	if (!members || members <= 0) return `Des membres partout en France : ${who}`;
	return `${members.toLocaleString("fr-FR").replace(/\u202f|\u00a0/g, " ")} membres inscrits au ${parisDay.format(today)} : ${who}`;
}
function homeFacts(members, today = /* @__PURE__ */ new Date()) {
	return [
		{
			term: "Ce que c'est",
			text: "Un site de garde de maison et d'animaux entre particuliers (house-sitting), d'entraide et de sorties."
		},
		{
			term: "Prix",
			text: "Gratuit, pour tous les membres."
		},
		{
			term: "Où",
			text: "Partout en France, outre-mer compris."
		},
		{
			term: "Qui",
			text: membersFact(members, today)
		},
		{
			term: "Depuis",
			text: "Lancé le 13 mai 2026 par Jérémie et Elisa, ouvert à toute la France depuis juillet 2026."
		},
		{
			term: "Confiance",
			text: "Écusson « Identité vérifiée » pour les profils contrôlés, avis publiés après chaque garde, messagerie intégrée."
		},
		{
			term: "Rencontre",
			text: "Toujours facultative, avant une garde comme après un coup de main."
		},
		{
			term: "Vu dans",
			text: "Le Progrès, 6 septembre 2026."
		}
	];
}
function HomeFacts({ members }) {
	const facts = homeFacts(members);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		id: "guardiens-en-bref",
		className: "scroll-mt-24 bg-background py-14 md:py-16",
		"aria-labelledby": "home-facts-title",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "lp-wide",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "home-facts-title",
				className: "mb-5 font-heading text-[26px] md:text-4xl font-bold leading-tight text-foreground",
				children: "Guardiens en bref"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
				className: "grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4",
				children: facts.map((fact) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "border-t border-border pb-4 pt-3.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
						className: "font-body text-[11px] font-semibold uppercase tracking-[0.14em] text-terra",
						children: fact.term
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
						className: "mt-1.5 font-body text-base leading-relaxed text-foreground",
						children: fact.term === "Vu dans" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: PRESS_ARTICLE_URL,
							target: "_blank",
							rel: "noopener noreferrer",
							className: "underline underline-offset-4",
							children: fact.text
						}) : fact.text
					})]
				}, fact.term))
			})]
		})
	});
}
/** Lot HOME11 (13/12/2026) : scènes du hero, usages, comment ça marche, affinité, faits. */
/** Lot SAIS2 : pendant la saison, la photo prioritaire est celle de la saison, avec neige et congère. */
var KPI_BAND_COLS = [
	"grid-cols-2",
	"grid-cols-1 sm:grid-cols-1",
	"grid-cols-2 sm:grid-cols-2",
	"grid-cols-2 sm:grid-cols-3",
	"grid-cols-2 sm:grid-cols-4"
];
var Landing = () => {
	const navigate = useNavigate$1();
	const { t } = useTranslation();
	const shellMode = useShellMode();
	const { isAuthenticated, user } = useAuth();
	const isMember = shellMode === "app";
	const { data: publicStats } = usePublicStats();
	const [homeOrigin, setHomeOrigin] = (0, import_react.useState)(null);
	const [profileOrigin, setProfileOrigin] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!user?.id) {
			setProfileOrigin(null);
			return;
		}
		let active = true;
		fetchMyProfile(user.id).then(({ data }) => {
			if (!active || !data || data.latitude === null || data.longitude === null) return;
			setProfileOrigin({
				lat: Number(data.latitude),
				lng: Number(data.longitude),
				city: data.city
			});
		});
		return () => {
			active = false;
		};
	}, [user?.id]);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		(async () => {
			try {
				if (!(typeof window !== "undefined" ? window.sessionStorage.getItem("guardiens.oauth.trace") : null)) return;
				const { data } = await supabase.auth.getSession();
				if (cancelled) return;
				if (data.session?.user) {
					try {
						window.sessionStorage.removeItem("guardiens.oauth.trace");
					} catch {}
					try {
						window.sessionStorage.removeItem("guardiens.oauth.start");
					} catch {}
					navigate("/dashboard", { replace: true });
				}
			} catch {}
		})();
		return () => {
			cancelled = true;
		};
	}, [navigate]);
	const { houses: kpiMaisons, animals: kpiAnimaux } = communityTotals(publicStats);
	const kpiInscrits = publicStats?.total_inscrits ?? 0;
	const kpiMissions = publicStats?.missions_entraide ?? 0;
	const kpiBand = [
		{
			key: "houses",
			value: kpiMaisons,
			label: t("landing.hero.kpi_houses"),
			shown: kpiMaisons > 0
		},
		{
			key: "animals",
			value: kpiAnimaux,
			label: t("landing.hero.kpi_animals"),
			shown: kpiAnimaux >= 10
		},
		{
			key: "missions",
			value: kpiMissions,
			label: t("landing.hero.kpi_missions"),
			shown: kpiMissions > 0
		}
	].filter((kpi) => kpi.shown);
	const scenes = useHeroScenes();
	const heroSeason = useHeroSeason();
	const firstSceneClass = scenes.active === 0 && scenes.previous === 0 ? "hero-scene is-active is-first" : sceneLayerClass(0, scenes.active, scenes.previous);
	const membersLabel = kpiInscrits > 0 ? kpiInscrits.toLocaleString("fr-FR").replace(/\u202f|\u00a0/g, " ") : null;
	(0, import_react.useLayoutEffect)(() => {
		const bootHero = document.getElementById("boot-hero");
		if (bootHero) {
			bootHero.style.display = "none";
			bootHero.innerHTML = "";
		}
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background text-foreground",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
				title: t("landing.meta_title"),
				description: t("landing.meta_description"),
				path: "/",
				image: HOME_OG_IMAGE
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HomeJsonLd, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicHeader, { authedVariant: true }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				id: "main-content",
				className: "min-w-0",
				onClickCapture: (event) => {
					const click = describeHomeClick(event.target);
					if (click) trackEvent("home_click", {
						source: "landing",
						metadata: click,
						transport: "beacon"
					});
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						"data-taille": "fixe",
						className: "relative flex min-h-[max(calc(100svh-77px-92px),570px)] md:min-h-[max(calc(100svh-77px-128px),640px)] w-full items-start md:items-center overflow-hidden bg-foreground",
						children: [
							heroSeason ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("picture", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("source", {
									media: "(max-width: 767px)",
									type: "image/webp",
									srcSet: heroSeasonSrcSet(heroSeason, "garde").portrait,
									sizes: "100vw"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("source", {
									type: "image/webp",
									srcSet: heroSeasonSrcSet(heroSeason, "garde").paysage,
									sizes: "100vw"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: heroSeasonSrcSet(heroSeason, "garde").src,
									alt: scenes.active === 0 ? HERO_SEASON_SCENES[heroSeason].garde.alt : "",
									className: `${firstSceneClass} hero-photo-1 absolute inset-0 w-full h-full object-cover object-bottom md:object-center`,
									loading: "eager",
									fetchpriority: "high",
									width: 1344,
									height: 752,
									sizes: "100vw",
									decoding: "async",
									"data-testid": `hero-season-${heroSeason}-garde`
								})
							] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("picture", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("source", {
									media: "(max-width: 767px)",
									type: "image/avif",
									srcSet: "/hero-portrait-480.avif 480w, /hero-portrait-750.avif 750w, /hero-portrait-1080.avif 1080w",
									sizes: "100vw"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("source", {
									media: "(max-width: 767px)",
									type: "image/webp",
									srcSet: "/hero-portrait-480.webp 480w, /hero-portrait-750.webp 750w, /hero-portrait-1080.webp 1080w",
									sizes: "100vw"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("source", {
									type: "image/avif",
									srcSet: "/hero-paysage-640.avif 640w, /hero-paysage-960.avif 960w, /hero-paysage-1280.avif 1280w, /hero-paysage-1920.avif 1920w",
									sizes: "100vw"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("source", {
									type: "image/webp",
									srcSet: "/hero-paysage-640.webp 640w, /hero-paysage-960.webp 960w, /hero-paysage-1280.webp 1280w, /hero-paysage-1920.webp 1920w",
									sizes: "100vw"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: "/hero-paysage-1280.webp",
									alt: scenes.active === 0 ? "Au coucher du soleil, des amis partagent un repas en terrasse devant un mas en pierre, un golden retriever et un chat au premier plan." : "",
									className: `${firstSceneClass} hero-photo-1 absolute inset-0 w-full h-full object-cover object-top md:object-center`,
									loading: "eager",
									fetchpriority: "high",
									width: 1920,
									height: 1075,
									sizes: "100vw",
									decoding: "async"
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeroSecondaryScenes, { state: scenes }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeroSceneVideos, { state: scenes }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 z-[3] bg-gradient-to-b from-black/80 via-black/60 via-45% to-black/25 to-65% md:hidden" }),
							heroSeason ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 z-[3] hidden md:block bg-gradient-to-r from-black/85 via-black/55 via-45% to-black/10" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 z-[3] hidden md:block bg-gradient-to-r from-black/95 via-black/75 via-45% to-black/25" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GrainOverlay, {
								opacity: .06,
								className: "z-[3]"
							}),
							heroSeason && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeroSnow, {}),
							heroSeason && (isLookOn() ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookSnowGround, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeroSnowdrift, { season: heroSeason })),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: `relative z-10 lp-wide pt-7 md:py-14 ${heroSeason ? "pb-16" : "pb-6"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "w-full max-w-full md:max-w-[760px]",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
											className: "mb-3 font-body text-xs md:text-[15px] font-semibold uppercase tracking-[0.12em] text-white leading-snug",
											children: t("landing.hero.h1")
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-heading text-[clamp(30px,8.4vw,40px)] sm:text-5xl md:text-[60px] lg:text-[64px] font-bold text-white leading-[1.06] mb-2 text-balance",
											children: (() => {
												const title = t("landing.hero.title_main");
												const at = title.indexOf("il y a");
												if (at < 0) return title;
												return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
													title.slice(0, at),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "md:whitespace-nowrap",
														children: "il y a"
													}),
													title.slice(at + 6)
												] });
											})()
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeroScenePhrase, { state: scenes }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											"aria-hidden": membersLabel ? void 0 : true,
											"data-testid": "hero-members",
											className: `mt-3 flex flex-wrap items-baseline gap-x-2.5 md:gap-x-3 text-white ${membersLabel ? "animate-hero-fade-up animation-delay-700" : "invisible"}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-heading text-[28px] md:text-[54px] font-bold leading-none lining-nums tabular-nums",
												children: membersLabel ?? "0 000"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-body text-[15px] md:text-[17px] font-medium",
												children: "membres inscrits, partout en France"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-5 flex flex-col gap-5 md:flex-row md:items-end md:gap-7 animate-hero-fade-up animation-delay-900",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												asChild: true,
												style: { boxShadow: "0 6px 14px rgba(44,109,80,.24)" },
												className: "h-14 w-full md:w-auto flex-none font-body text-lg font-semibold tracking-wide rounded-full px-8 sm:px-10 bg-primary text-primary-foreground hover:brightness-95 hover:scale-[1.03] transition-all duration-200 ring-2 ring-primary-foreground/10",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
													to: isMember ? "/sits/create" : "/inscription",
													onClick: () => {
														trackEvent(isMember ? "cta_proprio_clicked" : "cta_signup_clicked", { metadata: { location: "hero" } });
													},
													children: isMember ? t("landing.hero.cta_owner") : t("landing.hero.cta_signup")
												})
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0 md:max-w-[400px] md:flex-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "font-body text-[15px] font-semibold text-white",
													children: t("landing.hero.nearby_title")
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HomeProximitySearch, { onLocated: setHomeOrigin })]
											})]
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeroSceneTabs, { state: scenes })]
							})
						]
					}),
					kpiBand.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						"data-look-after-hero": true,
						className: "relative overflow-hidden bg-accent border-b border-border/60",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GrainOverlay, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "relative lp-wide py-4 md:py-5",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
								className: `grid gap-x-6 gap-y-4 text-center md:gap-x-8 ${KPI_BAND_COLS[kpiBand.length] ?? KPI_BAND_COLS[4]}`,
								children: kpiBand.map((kpi) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-col items-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
										className: "font-heading text-2xl md:text-3xl font-bold text-foreground lining-nums tabular-nums leading-none",
										children: kpi.value
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
										className: "font-body text-[11px] uppercase tracking-[0.16em] text-muted-foreground mt-1",
										children: kpi.label
									})]
								}, kpi.key))
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HomeActivities, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LiveListingsStrip, {
						origin: homeOrigin,
						profileOrigin,
						isAuthenticated
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HomeHowItWorks, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AffinityMatchSection, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LivedItSection, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ServiceAfterServiceSection, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ManifesteSection, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HomeFacts, { members: kpiInscrits }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FinalCtaSection, {})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicFooter, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("style", { children: `
        @keyframes heroFadeUp {
          from { opacity: 0; transform: translate3d(0, 6px, 0); }
          to { opacity: 1; transform: translate3d(0, 0, 0); }
        }
        .animate-hero-fade-up { animation: heroFadeUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .animation-delay-400 { animation-delay: 0.08s; }
        .animation-delay-700 { animation-delay: 0.18s; }
        .animation-delay-900 { animation-delay: 0.28s; }
        @media (prefers-reduced-motion: reduce) {
          .animate-hero-fade-up { animation: none !important; opacity: 1 !important; transform: none !important; }
        }
        ${HERO_SCENES_CSS}
      ` })
		]
	});
};
//#endregion
export { Landing as default };
