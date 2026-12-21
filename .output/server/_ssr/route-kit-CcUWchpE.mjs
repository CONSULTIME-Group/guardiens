import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { a as useLocation$1, o as useNavigate$1, r as Navigate, s as useParams$1 } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as lazyWithRetry } from "./lazyWithRetry-B5uZHtWX.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { t as useShellMode } from "./useShellMode-DnfrtgeK.mjs";
import { r as PublicHeader } from "./PublicHeader-LdIbaFps.mjs";
import { t as PublicFooter } from "./PublicFooter-D6iW-Xt0.mjs";
import { n as sanitizeRedirect } from "./safeRedirect-CR_d6YQ8.mjs";
import { t as LegacyProjetRedirect } from "./LegacyProjetRedirect-C9dC0kyx.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/route-kit-CcUWchpE.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot F2 (12/10/2026) : chargement paresseux d'un composant accessoire.
*
* Après une publication, un onglet ouvert demande un fichier dont le hash
* n'existe plus. main.tsx écoute vite:preloadError, recharge la page et
* appelle preventDefault : Vite résout alors l'import avec `undefined` au
* lieu d'échouer. Un React.lazy nu reçoit `undefined` et React plante sur
* « _result.default » avant que le rechargement n'aboutisse (14 occurrences
* du 05 au 12/10, dont /inscription, /login, /go).
*
* Ici, un module absent ou sans export par défaut vaut échec : une nouvelle
* tentative, puis un composant vide. La page ne tombe jamais pour un
* accessoire (traceurs, extras après affichage).
*/
var Nothing = () => null;
function isUsableModule(m) {
	return !!m && typeof m === "object" && !!m.default;
}
function optionalLazy(load, retryDelayMs = 500) {
	const attempt = async () => {
		const m = await load();
		if (!isUsableModule(m)) throw new Error("lazy module without default export");
		return m;
	};
	return (0, import_react.lazy)(async () => {
		try {
			return await attempt();
		} catch {
			try {
				await new Promise((resolve) => setTimeout(resolve, retryDelayMs));
				return await attempt();
			} catch {
				return { default: Nothing };
			}
		}
	});
}
/**
* Pieces communes des routes (migration TanStack Start, 19/12/2026) : pages chargees a la
* demande, gardes d'acces et redirections qui vivaient dans src/App.tsx. Chaque fichier de
* src/routes/ importe d'ici ce qu'il rend.
*/
var Toaster = optionalLazy(() => import("./toaster-onriLjDM.mjs").then((m) => ({ default: m.Toaster })));
var Sonner = optionalLazy(() => import("./sonner-DJ97oBlQ.mjs").then((m) => ({ default: m.Toaster })));
var AppLayout = lazyWithRetry(() => import("./AppLayout-DxqRqrMK.mjs").then((m) => ({ default: m.AppLayout })), "AppLayout");
var GlobalBottomNav = lazyWithRetry(() => import("./GlobalBottomNav-BwFGqRJ-.mjs"), "GlobalBottomNav");
var PwaInstallTracking = lazyWithRetry(() => import("./usePwaInstall-BKXzGDYq.mjs").then((n) => n.r).then((m) => ({ default: m.PwaInstallTracking })), "PwaInstallTracking");
var DuplicateAccountGuard = lazyWithRetry(() => import("./DuplicateAccountGuard-C05vryjf.mjs"), "DuplicateAccountGuard");
var MemberOnly = ({ children }) => {
	const { user } = useAuth();
	return user?.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children }) : null;
};
var AppShellOnly = ({ children }) => useShellMode() === "app" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children }) : null;
var FallbackSpinner = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: "min-h-screen flex items-center justify-center",
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-8 w-8 animate-spin text-muted-foreground" })
});
var Landing = lazyWithRetry(() => import("./Landing-DkTO4jU4.mjs"), "Landing");
var Login = lazyWithRetry(() => import("./Login-Ch0zR4zg.mjs"), "Login");
var Register = lazyWithRetry(() => import("./Register-EVn_pUsl.mjs"), "Register");
var NotFound = lazyWithRetry(() => import("./NotFound-aIkpHi4m.mjs"), "NotFound");
var AuthConfirm = lazyWithRetry(() => import("./AuthConfirm-DmcqU41z.mjs"), "AuthConfirm");
var ArrivalRoutes = lazyWithRetry(() => import("./ArrivalRoutes-BMgXcgVh.mjs"));
var Dashboard = lazyWithRetry(() => import("./Dashboard-PLcyFRil.mjs"), "Dashboard");
var DashboardRouteShell = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProtectedRoute, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppLayout, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dashboard, {}) }) });
var AdminLayout = lazyWithRetry(() => import("./AdminLayout-BUCVql6j.mjs").then((m) => ({ default: m.AdminLayout })));
var ForgotPassword = lazyWithRetry(() => import("./ForgotPassword-aL58ydCh.mjs"), "ForgotPassword");
var ResetPassword = lazyWithRetry(() => import("./ResetPassword-DViYj8Pw.mjs"), "ResetPassword");
var BuildInfo = lazyWithRetry(() => import("./BuildInfo-CrqikHfa.mjs"), "BuildInfo");
var AdminPrerender = lazyWithRetry(() => import("./AdminPrerender-Cm5RuulI.mjs"), "AdminPrerender");
var Profile = lazyWithRetry(() => import("./Profile-VeVqhpd8.mjs"), "Profile");
var SearchPage = lazyWithRetry(() => import("./SearchPage-CCe_fbts.mjs"), "SearchPage");
var SearchOwner = lazyWithRetry(() => import("./SearchOwner-Xl_BGW_X.mjs"), "SearchOwner");
var Messages = lazyWithRetry(() => import("./Messages-s5VbRVWQ.mjs"), "Messages");
var Sits = lazyWithRetry(() => import("./Sits-DIXBUxAT.mjs"), "Sits");
var CreateSit = lazyWithRetry(() => import("./CreateSit-C1JW2rQI.mjs"), "CreateSit");
var SitDetail = lazyWithRetry(() => import("./SitDetail-BtT9rsPX.mjs"), "SitDetail");
var EditSit = lazyWithRetry(() => import("./EditSit-Jp8PdkSd.mjs"), "EditSit");
var SitStory = lazyWithRetry(() => import("./SitStory-CXZmWBJU.mjs"), "SitStory");
var SitProposal = lazyWithRetry(() => import("./SitProposal-C6MLjS31.mjs"), "SitProposal");
var HouseGuide = lazyWithRetry(() => import("./HouseGuide-D-m0VB-X.mjs"), "HouseGuide");
var LeaveReview = lazyWithRetry(() => import("./LeaveReview-BFko5vU3.mjs"), "LeaveReview");
var VideoCall = lazyWithRetry(() => import("./VideoCall-qbQoyk0O.mjs"), "VideoCall");
var MesAvis = lazyWithRetry(() => import("./MesAvis-CFKfoxz6.mjs"), "MesAvis");
var Notifications = lazyWithRetry(() => import("./Notifications-hX0zDU3K.mjs"), "Notifications");
var Settings$1 = lazyWithRetry(() => import("./Settings-EXDHCEW3.mjs"), "Settings");
var OwnerProfile = lazyWithRetry(() => import("./OwnerProfile-CD0jMchi.mjs"), "OwnerProfile");
var News = lazyWithRetry(() => import("./News-BlCmIJ27.mjs"), "News");
var ArticleDetail = lazyWithRetry(() => import("./ArticleDetail-BN2UrwBR.mjs"), "ArticleDetail");
var ArticleInventaire = lazyWithRetry(() => import("./ArticleInventaire-CMgHVDZu.mjs"), "ArticleInventaire");
var AdminAnalysisRequests = lazyWithRetry(() => import("./AdminAnalysisRequests-tHPuetHo.mjs"), "AdminAnalysisRequests");
var AuthorPage = lazyWithRetry(() => import("./AuthorPage-BBn-2xZm.mjs"), "AuthorPage");
var About = lazyWithRetry(() => import("./About-CYiF11g_.mjs"), "About");
var Observatoire = lazyWithRetry(() => import("./Observatoire-BF8R8aAN.mjs"), "Observatoire");
var BreedsListing = lazyWithRetry(() => import("./BreedsListing-Zr6pXKFs.mjs"), "BreedsListing");
var BreedPage = lazyWithRetry(() => import("./BreedPage-B5DFCn0i.mjs"), "BreedPage");
var Contact = lazyWithRetry(() => import("./Contact-_MR6xQHq.mjs"), "Contact");
var Terms = lazyWithRetry(() => import("./Terms-rWH0gpMQ.mjs"), "Terms");
var Cgs = lazyWithRetry(() => import("./Cgs-BCC0Hyer.mjs"), "Cgs");
var CookiesPage = lazyWithRetry(() => import("./Cookies-WJJdb_Ji.mjs"), "Cookies");
var Privacy = lazyWithRetry(() => import("./Privacy-BprGgR_2.mjs"), "Privacy");
var AdminArticles = lazyWithRetry(() => import("./AdminArticles-Cbd_mZLy.mjs"), "AdminArticles");
var OnboardingAffinity = lazyWithRetry(() => import("./OnboardingAffinity-YaXdTKaA.mjs"), "OnboardingAffinity");
var AssociationsListing = lazyWithRetry(() => import("./AssociationsListing-DltSchJp.mjs"), "AssociationsListing");
var Ressources = lazyWithRetry(() => import("./Ressources-DrhXhVku.mjs"), "Ressources");
var GradesGuardiens = lazyWithRetry(() => import("./GradesGuardiens-BIqRIsne.mjs"), "GradesGuardiens");
var Recompenses = lazyWithRetry(() => import("./Recompenses--ZS2TnMq.mjs"), "Recompenses");
var ShareWalk = lazyWithRetry(() => import("./ShareWalk-DVac_uCd.mjs"), "ShareWalk");
var WalkDetail = lazyWithRetry(() => import("./WalkDetail-DC_Ducz2.mjs"), "WalkDetail");
var AdminWalks = lazyWithRetry(() => import("./AdminWalks-B_9owefy.mjs"), "AdminWalks");
var ProjetsListing = lazyWithRetry(() => import("./ProjetsListing-DhNL46sH.mjs"), "ProjetsListing");
var ProjetDetail = lazyWithRetry(() => import("./ProjetDetail-DvlHvHM6.mjs"), "ProjetDetail");
var CreateProjet = lazyWithRetry(() => import("./CreateProjet-Cetqbf5p.mjs"), "CreateProjet");
var AssociationDetail = lazyWithRetry(() => import("./AssociationDetail-2DBJTGVX.mjs"), "AssociationDetail");
var AdminAssociations = lazyWithRetry(() => import("./AdminAssociations-B6PyH0TZ.mjs"), "AdminAssociations");
var ArticleEditor = lazyWithRetry(() => import("./ArticleEditor-BzRjOzhr.mjs"), "ArticleEditor");
var AdminOverview = lazyWithRetry(() => import("./AdminOverview-ek9Bl9gF.mjs"), "AdminOverview");
var AdminAffinity = lazyWithRetry(() => import("./AdminAffinity-CPNdKSL1.mjs"), "AdminAffinity");
var AdminAudit = lazyWithRetry(() => import("./AdminAudit-D09xwueB.mjs"), "AdminAudit");
var AdminDeletionRequests = lazyWithRetry(() => import("./AdminDeletionRequests-Znu_Ji51.mjs"), "AdminDeletionRequests");
var AdminUsers = lazyWithRetry(() => import("./AdminUsers-Dj9c5Iv4.mjs"), "AdminUsers");
var AdminListings = lazyWithRetry(() => import("./AdminListings-Bj6cOvAN.mjs"), "AdminListings");
var AdminSitsManagement = lazyWithRetry(() => import("./AdminSitsManagement-W7aLNSQi.mjs"), "AdminSitsManagement");
var AdminReviews = lazyWithRetry(() => import("./AdminReviews-DKyVgagE.mjs"), "AdminReviews");
var AdminReviewDisputes = lazyWithRetry(() => import("./AdminReviewDisputes-CeZxCAsu.mjs"), "AdminReviewDisputes");
var AdminReports = lazyWithRetry(() => import("./AdminReports--u4q9WLV.mjs"), "AdminReports");
var AdminVerifications = lazyWithRetry(() => import("./AdminVerifications-K-XObJs8.mjs"), "AdminVerifications");
var AdminEmails = lazyWithRetry(() => import("./AdminEmails-CrMMHJI9.mjs"), "AdminEmails");
var AdminEmailHealth = lazyWithRetry(() => import("./AdminEmailHealth-DD7-9JUL.mjs"), "AdminEmailHealth");
var AdminAlma = lazyWithRetry(() => import("./AdminAlma-59iJNq3K.mjs"), "AdminAlma");
var AdminExperienceVerification = lazyWithRetry(() => import("./AdminExperienceVerification-Doi7id21.mjs"), "AdminExperienceVerification");
var PlancheBadges = lazyWithRetry(() => import("./PlancheBadges-CqE5SQVp.mjs"), "PlancheBadges");
var TestBadgesLongLabels = lazyWithRetry(() => import("./TestBadgesLongLabels-CcEk-Imd.mjs"), "TestBadgesLongLabels");
var TestHeroGallery = lazyWithRetry(() => import("./TestHeroGallery-DRoONVyj.mjs"), "TestHeroGallery");
var TestHeroDistribution = lazyWithRetry(() => import("./TestHeroDistribution-BuwtuGFM.mjs"), "TestHeroDistribution");
var AdminHeroWeights = lazyWithRetry(() => import("./AdminHeroWeights-BuZpN23U.mjs"), "AdminHeroWeights");
var TestErrorBoundary = lazyWithRetry(() => import("./TestErrorBoundary-CytLi20_.mjs"), "TestErrorBoundary");
var TestEmptyStates = lazyWithRetry(() => import("./TestEmptyStates-BgPtKmOa.mjs"), "TestEmptyStates");
var MesCandidatures = lazyWithRetry(() => import("./MesCandidatures-xFt_D7Rc.mjs"), "MesCandidatures");
var ApplicationDetail = lazyWithRetry(() => import("./ApplicationDetail-DGmdQE49.mjs"), "ApplicationDetail");
var PreviewOngoingSitHero = lazyWithRetry(() => import("./PreviewOngoingSitHero-BRNukG5H.mjs"), "PreviewOngoingSitHero");
var PreviewMissionCards = lazyWithRetry(() => import("./PreviewMissionCards-CNqfGqLH.mjs"), "PreviewMissionCards");
var PreviewCockpits = lazyWithRetry(() => import("./PreviewCockpits-ONM_ynBT.mjs"), "PreviewCockpits");
var Unsubscribe = lazyWithRetry(() => import("./Unsubscribe-BSH7ia2k.mjs"), "Unsubscribe");
var EmailDeepLink = lazyWithRetry(() => import("./EmailDeepLink-CkT0iAVa.mjs"), "EmailDeepLink");
var ApplicationQuickAction = lazyWithRetry(() => import("./ApplicationQuickAction-BsSZM-zk.mjs"), "ApplicationQuickAction");
var MissionChooseHelper = lazyWithRetry(() => import("./MissionChooseHelper-CPMGPcYU.mjs"), "MissionChooseHelper");
var MissionQuickCanHelp = lazyWithRetry(() => import("./MissionQuickCanHelp-2P1GYxLN.mjs"), "MissionQuickCanHelp");
var MaLigne = lazyWithRetry(() => import("./MaLigne-CP-YtQUo.mjs"), "MaLigne");
var MaPeriode = lazyWithRetry(() => import("./MaPeriode-0Q3TaDPF.mjs"), "MaPeriode");
var AnnonceNoel = lazyWithRetry(() => import("./AnnonceNoel-DCjnGwK3.mjs"), "AnnonceNoel");
var EmailPreferences = lazyWithRetry(() => import("./EmailPreferences-BLpRKgWm.mjs"), "EmailPreferences");
var CityPage = lazyWithRetry(() => import("./CityPage-DnT_R0u-.mjs"), "CityPage");
var HouseSittingHub = lazyWithRetry(() => import("./HouseSittingHub-BEOKhnej.mjs"), "HouseSittingHub");
var DepartmentsIndex = lazyWithRetry(() => import("./DepartmentsIndex-BLGi1drO.mjs"), "DepartmentsIndex");
var AdminCityPages = lazyWithRetry(() => import("./AdminCityPages-xgHVS2Lj.mjs"), "AdminCityPages");
var FAQ = lazyWithRetry(() => import("./FAQ-OLBOG9Py.mjs"), "FAQ");
var AdminFAQ = lazyWithRetry(() => import("./AdminFAQ-CQVIu_aH.mjs"), "AdminFAQ");
var GuidesListing = lazyWithRetry(() => import("./GuidesListing-DLmEWT3s.mjs"), "GuidesListing");
var GuideDetail = lazyWithRetry(() => import("./GuideDetail-CWiPEAbR.mjs"), "GuideDetail");
var AdminGuides = lazyWithRetry(() => import("./AdminGuides-sYuEMKUi.mjs"), "AdminGuides");
var AdminDepartments = lazyWithRetry(() => import("./AdminDepartments-DHQzcunS.mjs"), "AdminDepartments");
var AdminBreeds = lazyWithRetry(() => import("./AdminBreeds-D2SgQdcx.mjs"), "AdminBreeds");
var AdminLongTailArticles = lazyWithRetry(() => import("./AdminLongTailArticles-BujMO9v0.mjs"), "AdminLongTailArticles");
var Parrainage = lazyWithRetry(() => import("./Parrainage-uZaBrzDy.mjs"), "Parrainage");
var GardiennageQuebec = lazyWithRetry(() => import("./GardiennageQuebec-BYV5Fegh.mjs"), "GardiennageQuebec");
var AlmaTips = lazyWithRetry(() => import("./AlmaTips-CBEF7PAI.mjs"), "AlmaTips");
var AlmaEvolution = lazyWithRetry(() => import("./AlmaEvolution-BDmp2Xaf.mjs"), "AlmaEvolution");
var DepartmentPage = lazyWithRetry(() => import("./DepartmentPage-mP6b5t0_.mjs"), "DepartmentPage");
var Pricing = lazyWithRetry(() => import("./Pricing-Cjdjd5dn.mjs"), "Pricing");
var SmallMissionDetail = lazyWithRetry(() => import("./SmallMissionDetail-CZyvOKpz.mjs"), "SmallMissionDetail");
var MissionsCityPage = lazyWithRetry(() => import("./MissionsCityPage-B0LzASJv.mjs"), "MissionsCityPage");
var CreateSmallMission = lazyWithRetry(() => import("./CreateSmallMission-BA_Rzeqo.mjs"), "CreateSmallMission");
var MentionsLegales = lazyWithRetry(() => import("./MentionsLegales-BT9Eh_Fi.mjs"), "MentionsLegales");
var AdminSmallMissions = lazyWithRetry(() => import("./AdminSmallMissions-DjCvVz42.mjs"), "AdminSmallMissions");
var EntraideHub = lazyWithRetry(() => import("./EntraideHub-B95S8zxb.mjs"), "EntraideHub");
var Sorties = lazyWithRetry(() => import("./Sorties-Cfh5R9_z.mjs"), "Sorties");
var SortieCreate = lazyWithRetry(() => import("./SortieCreate-SFhsbpOE.mjs"), "SortieCreate");
var Publier = lazyWithRetry(() => import("./Publier-Dr_zVNmr.mjs"), "Publier");
var SortieDetail = lazyWithRetry(() => import("./SortieDetail-CP_eixrn.mjs"), "SortieDetail");
var SortiesAlertes = lazyWithRetry(() => import("./SortiesAlertes-iMp76Qry.mjs"), "SortiesAlertes");
var QuestionDetail = lazyWithRetry(() => import("./QuestionDetail-DeZhifDF.mjs"), "QuestionDetail");
var QuestionsHub = lazyWithRetry(() => import("./QuestionsHub-CHjb1-cz.mjs"), "QuestionsHub");
var AdminSubscriptions = lazyWithRetry(() => import("./AdminSubscriptions-Dqsekizf.mjs"), "AdminSubscriptions");
var AdminLegal = lazyWithRetry(() => import("./AdminLegal-shEe77xj.mjs"), "AdminLegal");
var AdminSettings = lazyWithRetry(() => import("./AdminSettings-CWhQ5f3b.mjs"), "AdminSettings");
var AdminContactMessages = lazyWithRetry(() => import("./AdminContactMessages-Bhii9s5h.mjs"), "AdminContactMessages");
var AdminOutings = lazyWithRetry(() => import("./AdminOutings-BmsMdSp9.mjs"), "AdminOutings");
var AdminMutualAidPilot = lazyWithRetry(() => import("./AdminMutualAidPilot-B-te7YlP.mjs"), "AdminMutualAidPilot");
var AdminSkills = lazyWithRetry(() => import("./AdminSkills-VWSGswYR.mjs"), "AdminSkills");
var AdminMassEmails = lazyWithRetry(() => import("./AdminMassEmails-YiZcCEpV.mjs"), "AdminMassEmails");
var AdminMassEmailsStats = lazyWithRetry(() => import("./AdminMassEmailsStats-B4txI4LX.mjs"), "AdminMassEmailsStats");
var AdminNurturing = lazyWithRetry(() => import("./AdminNurturing-Dvr2qu_R.mjs"), "AdminNurturing");
var AdminMessages = lazyWithRetry(() => import("./AdminMessages-Bb3QsrZg.mjs"), "AdminMessages");
var AdminTraffic = lazyWithRetry(() => import("./AdminTraffic-BQljQp_F.mjs"), "AdminTraffic");
var AdminErrors = lazyWithRetry(() => import("./AdminErrors-fLn7Q9VI.mjs"), "AdminErrors");
var AdminDiagnostics = lazyWithRetry(() => import("./AdminDiagnostics-C2AXZTjA.mjs"), "AdminDiagnostics");
var EmergencySitter = lazyWithRetry(() => import("./EmergencySitter-CsucWkiq.mjs"), "EmergencySitter");
var MySubscription = lazyWithRetry(() => import("./MySubscription-Cm58znyV.mjs"), "MySubscription");
var Favorites = lazyWithRetry(() => import("./Favorites-DICtDjOl.mjs"), "Favorites");
var MonSecteur = lazyWithRetry(() => import("./MonSecteur-DBuz8gWF.mjs"), "MonSecteur");
var PublicSitDetail = lazyWithRetry(() => import("./PublicSitDetail-JbDabAeh.mjs"), "PublicSitDetail");
var PublicListings = lazyWithRetry(() => import("./PublicListings-DCd_gH28.mjs"), "PublicListings");
var InternationalListings = lazyWithRetry(() => import("./InternationalListings-C5VdVCSt.mjs"), "InternationalListings");
var DemoSitDetail = lazyWithRetry(() => import("./DemoSitDetail-R7myS1Bj.mjs"), "DemoSitDetail");
var PublicSitterProfile = lazyWithRetry(() => import("./PublicSitterProfile-NpzJLpNU.mjs"), "PublicSitterProfile");
var TestAccordLazy = lazyWithRetry(() => import("./AccordDeGarde-CBCL3IMc.mjs").then((m) => ({ default: m.AccordDeGardePreview })));
var ProfileUnavailable = () => {
	const { refreshProfile, logout } = useAuth();
	const [retrying, setRetrying] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen flex items-center justify-center px-6 bg-background",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-heading text-xl font-semibold text-foreground",
					children: "Votre profil n'a pas pu être chargé"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Vous êtes bien connecté, mais la lecture de votre profil a échoué. Réessayez, puis déconnectez vous et reconnectez vous si le problème persiste. Contactez nous si cela continue."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "min-h-[44px] px-4 rounded-md bg-primary text-primary-foreground text-sm font-medium disabled:opacity-60",
						disabled: retrying,
						onClick: () => {
							setRetrying(true);
							Promise.resolve(refreshProfile()).catch(() => {}).finally(() => setRetrying(false));
						},
						children: retrying ? "Nouvelle tentative..." : "Réessayer"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "min-h-[44px] px-4 rounded-md border border-border text-sm font-medium",
						onClick: () => {
							Promise.resolve(logout()).catch(() => {});
						},
						children: "Se déconnecter"
					})]
				})
			]
		})
	});
};
var AuthTimeout = () => {
	const { logout } = useAuth();
	const navigate = useNavigate$1();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen flex items-center justify-center px-6 bg-background",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-heading text-xl font-semibold text-foreground",
					children: "La vérification prend plus de temps que prévu"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Votre connexion n'a pas pu être vérifiée. Vous pouvez réessayer ou ouvrir la page de connexion."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						onClick: () => window.location.reload(),
						children: "Réessayer"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						onClick: () => {
							Promise.resolve(logout()).finally(() => navigate("/login", { replace: true }));
						},
						children: "Se connecter"
					})]
				})
			]
		})
	});
};
var ProtectedRoute = ({ children }) => {
	const { isAuthenticated, user, hasSession, loading, profileError, authTimeout } = useAuth();
	const location = useLocation$1();
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FallbackSpinner, {});
	if (authTimeout && !user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthTimeout, {});
	if (profileError && !user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfileUnavailable, {});
	if (hasSession && !user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FallbackSpinner, {});
	if (!isAuthenticated) {
		const target = `${location.pathname}${location.search}${location.hash}`;
		const safe = sanitizeRedirect(target) ?? "/dashboard";
		const redirectQuery = safe && safe !== "/dashboard" ? `?redirect=${encodeURIComponent(safe)}` : "";
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, {
			to: `/login${redirectQuery}`,
			replace: true
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
};
var RegisterRedirect = () => {
	const location = useLocation$1();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, {
		to: `/inscription${location.search}${location.hash}`,
		replace: true
	});
};
var RedirectAskQuestion = () => {
	const location = useLocation$1();
	const params = new URLSearchParams(location.search);
	params.set("poser", "1");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, {
		to: `/questions?${params.toString()}`,
		replace: true
	});
};
var RedirectEntraide = () => {
	const location = useLocation$1();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LegacyProjetRedirect, {
		target: "/petites-missions",
		browserTarget: `/petites-missions${location.search}${location.hash}`,
		title: "Entraide et sorties près de chez vous",
		description: "L'entraide et les sorties de Guardiens se trouvent sur la page Entraide & sorties."
	});
};
var DEVENIR_HOME_SITTER_ARTICLE = "/actualites/comment-devenir-home-sitter-france-guide-debutant";
var RedirectDevenirHomeSitter = () => {
	const location = useLocation$1();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LegacyProjetRedirect, {
		target: DEVENIR_HOME_SITTER_ARTICLE,
		browserTarget: `${DEVENIR_HOME_SITTER_ARTICLE}${location.search}${location.hash}`,
		title: "Devenir home sitter en France",
		description: "Le guide pour devenir home sitter se trouve dans le journal de Guardiens."
	});
};
var PublicOnlyRoute = ({ children }) => {
	const { isAuthenticated, user, loading, authTimeout } = useAuth();
	const location = useLocation$1();
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen flex items-center justify-center text-muted-foreground",
		children: "Chargement..."
	});
	if (authTimeout && !user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthTimeout, {});
	if (isAuthenticated) {
		const requested = new URLSearchParams(location.search).get("redirect");
		const destination = sanitizeRedirect(requested) ?? "/dashboard";
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, {
			to: destination,
			replace: true
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
};
var ShellPending = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShellPendingContent, {});
var ShellPendingContent = () => {
	const { authTimeout } = useAuth();
	if (authTimeout) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthTimeout, {});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"aria-busy": "true",
		"aria-live": "polite",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FallbackSpinner, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "sr-only",
			children: "Chargement de votre espace"
		})]
	});
};
var PublicShellRoute = ({ children }) => {
	const shell = useShellMode();
	if (shell === "pending") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShellPending, {});
	if (shell === "app") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppLayout, { children });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen flex flex-col bg-background",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicHeader, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
				id: "main-content",
				className: "flex-1 min-w-0 min-h-[100dvh]",
				children
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicFooter, {})
		]
	});
};
var ParrainageRoute = () => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicShellRoute, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Parrainage, {}) });
};
var NavigateBlogSlug = () => {
	const { slug } = useParams$1();
	const target = `/actualites/${slug}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LegacyProjetRedirect, {
		target,
		title: "Article du journal",
		description: "Cet article se trouve dans le journal de Guardiens."
	});
};
var RedirectActualitesIndex = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LegacyProjetRedirect, {
	target: "/actualites",
	title: "Le journal Guardiens",
	description: "Les articles de Guardiens se trouvent dans le journal."
});
var NavigateGuideSlug = () => {
	const { slug } = useParams$1();
	const target = `/guides/${slug}`;
	const isPrerender = typeof navigator !== "undefined" && /Prerender/i.test(navigator.userAgent);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
		title: "Guide local",
		description: "Cette page a été déplacée vers le guide local correspondant.",
		path: target,
		canonical: `https://guardiens.fr${target}`,
		statusCode: 301,
		prerenderHeader: `Location: https://guardiens.fr${target}`
	}), !isPrerender && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, {
		to: target,
		replace: true
	})] });
};
var RedirectProfil = () => {
	const { id } = useParams$1();
	if (!id) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, {
		to: "/",
		replace: true
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, {
		to: `/gardiens/${id}`,
		replace: true
	});
};
var RedirectProprietaire = () => {
	const { id } = useParams$1();
	if (!id) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, {
		to: "/",
		replace: true
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, {
		to: `/gardiens/${id}?tab=proprio`,
		replace: true
	});
};
/** Routes de recette reservees au developpement (elles n'existaient pas dans le build de production). */
var DevOnly = ({ children }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotFound, {});
//#endregion
export { ArticleDetail as $, Terms as $n, MySubscription as $t, AdminOutings as A, RedirectAskQuestion as An, ForgotPassword as At, AdminSubscriptions as B, SearchPage as Bn, LeaveReview as Bt, AdminListings as C, PublicSitterProfile as Cn, EmailDeepLink as Ct, AdminMessages as D, QuestionsHub as Dn, FAQ as Dt, AdminMassEmailsStats as E, QuestionDetail as En, EntraideHub as Et, AdminReviews as F, Register as Fn, GuidesListing as Ft, AlmaEvolution as G, SitStory as Gn, MentionsLegales as Gt, AdminUsers as H, ShareWalk as Hn, MaLigne as Ht, AdminSettings as I, RegisterRedirect as In, HouseGuide as It, AppLayout as J, Sonner as Jn, Messages as Jt, AlmaTips as K, Sits as Kn, MesAvis as Kt, AdminSitsManagement as L, ResetPassword as Ln, HouseSittingHub as Lt, AdminPrerender as M, RedirectEntraide as Mn, GlobalBottomNav as Mt, AdminReports as N, RedirectProfil as Nn, GradesGuardiens as Nt, AdminMutualAidPilot as O, Recompenses as On, FallbackSpinner as Ot, AdminReviewDisputes as P, RedirectProprietaire as Pn, GuideDetail as Pt, ArrivalRoutes as Q, SortiesAlertes as Qn, MonSecteur as Qt, AdminSkills as R, Ressources as Rn, InternationalListings as Rt, AdminLegal as S, PublicSitDetail as Sn, EditSit as St, AdminMassEmails as T, PwaInstallTracking as Tn, EmergencySitter as Tt, AdminVerifications as U, SitDetail as Un, MaPeriode as Ut, AdminTraffic as V, Settings$1 as Vn, Login as Vt, AdminWalks as W, SitProposal as Wn, MemberOnly as Wt, ApplicationDetail as X, SortieDetail as Xn, MissionQuickCanHelp as Xt, AppShellOnly as Y, SortieCreate as Yn, MissionChooseHelper as Yt, ApplicationQuickAction as Z, Sorties as Zn, MissionsCityPage as Zt, AdminExperienceVerification as _, ProjetsListing as _n, DemoSitDetail as _t, AdminArticles as a, Observatoire as an, TestHeroGallery as ar, AuthorPage as at, AdminHeroWeights as b, PublicOnlyRoute as bn, DevOnly as bt, AdminBreeds as c, ParrainageRoute as cn, VideoCall as cr, BuildInfo as ct, AdminDeletionRequests as d, PreviewMissionCards as dn, optionalLazy as dr, Contact as dt, NavigateBlogSlug as en, TestAccordLazy as er, ArticleEditor as et, AdminDepartments as f, PreviewOngoingSitHero as fn, CookiesPage as ft, AdminErrors as g, ProjetDetail as gn, DashboardRouteShell as gt, AdminEmails as h, Profile as hn, CreateSmallMission as ht, AdminAnalysisRequests as i, Notifications as in, TestHeroDistribution as ir, AuthConfirm as it, AdminOverview as j, RedirectDevenirHomeSitter as jn, GardiennageQuebec as jt, AdminNurturing as k, RedirectActualitesIndex as kn, Favorites as kt, AdminCityPages as l, PlancheBadges as ln, WalkDetail as lr, Cgs as lt, AdminEmailHealth as m, Privacy as mn, CreateSit as mt, AdminAffinity as n, News as nn, TestEmptyStates as nr, AssociationDetail as nt, AdminAssociations as o, OnboardingAffinity as on, Toaster as or, BreedPage as ot, AdminDiagnostics as p, Pricing as pn, CreateProjet as pt, AnnonceNoel as q, SmallMissionDetail as qn, MesCandidatures as qt, AdminAlma as r, NotFound as rn, TestErrorBoundary as rr, AssociationsListing as rt, AdminAudit as s, OwnerProfile as sn, Unsubscribe as sr, BreedsListing as st, About as t, NavigateGuideSlug as tn, TestBadgesLongLabels as tr, ArticleInventaire as tt, AdminContactMessages as u, PreviewCockpits as un, import_react as ur, CityPage as ut, AdminFAQ as v, ProtectedRoute as vn, DepartmentPage as vt, AdminLongTailArticles as w, Publier as wn, EmailPreferences as wt, AdminLayout as x, PublicShellRoute as xn, DuplicateAccountGuard as xt, AdminGuides as y, PublicListings as yn, DepartmentsIndex as yt, AdminSmallMissions as z, SearchOwner as zn, Landing as zt };
