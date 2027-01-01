/**
 * Pieces communes des routes (migration TanStack Start, 19/12/2026) : pages chargees a la
 * demande, gardes d'acces et redirections qui vivaient dans src/App.tsx. Chaque fichier de
 * src/routes/ importe d'ici ce qu'il rend.
 */
import { Suspense, useState, type ReactNode } from "react";
import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";
import { optionalLazy } from "@/lib/optionalLazy";

// Lot perf 6 : les deux zones de messages (Radix Toast et sonner) ne partent
// plus avec l'entrée ; elles se montent dès que leur petit fichier arrive,
// demandé au premier rendu, avant toute page. use-toast garde ses messages
// en mémoire jusqu'au montage ; sonner n'affiche que ceux émis après le sien
// (aucun écran n'en émet avant d'avoir chargé sa propre page).
export const Toaster = optionalLazy(() => import("@/components/ui/toaster").then((m) => ({ default: m.Toaster })));
export const Sonner = optionalLazy(() => import("@/components/ui/sonner").then((m) => ({ default: m.Toaster })));
import ShortLinkRedirect from "@/components/analytics/ShortLinkRedirect";
import { SHORT_LINKS } from "@/lib/shortLinks";
import { Navigate, useParams, useLocation, useNavigate } from "@/lib/router-compat";
import { Loader2 } from "lucide-react";
import PageMeta from "@/components/PageMeta";
import LegacyProjetRedirect from "@/components/seo/LegacyProjetRedirect";

import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import SkipToContent from "@/components/layout/SkipToContent";
import OfflineBanner from "@/components/layout/OfflineBanner";
import ScrollToTop from "@/components/layout/ScrollToTop";
import ScrollLockGuard from "@/components/layout/ScrollLockGuard";
import RefCapture from "@/components/referral/RefCapture";
import { useShellMode } from "@/components/layout/useShellMode";
import { ChromeVisibilityProvider } from "@/components/layout/ChromeVisibility";
// CookieConsent retiré (mesure d'audience exemptée CNIL)
import { sanitizeRedirect } from "@/lib/safeRedirect";
import { Button } from "@/components/ui/button";

// ──── Critical routes (eager) ────
import LangUrlSync from "@/components/LangUrlSync";
// Lot P2b : en-tête et pied publics dans l'entrée, ils font le premier écran visiteur.
import PublicHeader from "@/components/layout/PublicHeader";
import PublicFooter from "@/components/layout/PublicFooter";
import { AfterFirstPaint } from "@/components/layout/AfterFirstPaint";
import { useAffinityThresholdsBootstrap } from "@/hooks/useAffinityThresholdsBootstrap";


// ──── Coquilles et composants hors premier écran (lot P2) ────
// Hors du fichier d'entrée : la coquille membre (AppLayout) n'est chargée que
// pour un membre connecté, l'en-tête et le pied publics que pour un visiteur.
// La route suspend jusqu'à leur arrivée (aucun décalage de mise en page).
export const AppLayout = lazy(
  () => import("@/components/layout/AppLayout").then((m) => ({ default: m.AppLayout })),
  "AppLayout",
);
// Lot ENQ1c : chargé pour un membre connecté seulement, hors du démarrage des visiteurs.
export const MemberSurveyMount = lazy(() => import("@/components/survey/MemberSurveyMount"), "MemberSurveyMount");
export const GlobalBottomNav = lazy(() => import("@/components/layout/GlobalBottomNav"), "GlobalBottomNav");
// Lot P2b : traceurs, bandeau cookies et mesure de vitesse réunis dans un
// seul fichier chargé après le premier affichage. Accessoire : un échec de
// chargement ne fait jamais tomber la page (retente une fois, puis rien).
import AfterPaintExtras from "@/components/analytics/AfterPaintExtrasLazy";
import EspaceParamSwitch from "@/components/routing/EspaceParamSwitch";
import EmailClickRedirect from "@/pages/EmailClickRedirect";
export const PwaInstallTracking = lazy(
  () => import("@/hooks/usePwaInstall").then((m) => ({ default: m.PwaInstallTracking })),
  "PwaInstallTracking",
);
export const DuplicateAccountGuard = lazy(() => import("@/components/auth/DuplicateAccountGuard"), "DuplicateAccountGuard");
// Lot J2b : réacceptation des textes (CGU 15.4). Avant la date d'effet, ni
// fichier chargé ni appel réseau : seul le calendrier local est lu.
import LegalReacceptMount from "@/components/legal/LegalReacceptMount";
// Bandeau de diagnostic : outil de l'aperçu de développement, absent du build
// de production (la condition est éliminée à la compilation).
export const PreviewDiagnosticBanner = import.meta.env.DEV
  ? lazy(
      () => import("@/components/PreviewDiagnosticBanner").then((m) => ({ default: m.PreviewDiagnosticBanner })),
      "PreviewDiagnosticBanner",
    )
  : null;

// Ces composants ne font rien sans membre connecté : leur code n'est chargé
// que pour un membre (même comportement, aucun fichier pour les visiteurs).
export const MemberOnly = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  return user?.id ? <>{children}</> : null;
};
export const AppShellOnly = ({ children }: { children: React.ReactNode }) =>
  useShellMode() === "app" ? <>{children}</> : null;

// ──── Lazy-loaded routes ────
export const FallbackSpinner = () => (
  <div className="min-h-screen flex items-center justify-center">
    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
  </div>
);

export const Landing = lazy(() => import("@/pages/Landing"), "Landing");
export const Login = lazy(() => import("@/pages/Login"), "Login");
export const Register = lazy(() => import("@/pages/Register"), "Register");
export const NotFound = lazy(() => import("@/pages/NotFound"), "NotFound");
export const AuthConfirm = lazy(() => import("@/pages/AuthConfirm"), "AuthConfirm");
// Lot 1, parcours d'arrivée v2 : écrans chargés à la demande, hors entrée.
export const ArrivalRoutes = lazy(() => import("@/pages/arrival/ArrivalRoutes"));

// Dashboard est lazy : il tire OngoingSitHero, MonAnnonceCard et tout le
// graphe propriétaire (~40Ko de chunks). Inutile sur /login, /landing, etc.
export const Dashboard = lazy(() => import("@/pages/Dashboard"), "Dashboard");
export const DashboardRouteShell = () => (
  <ProtectedRoute>
    <AppLayout>
      <Dashboard />
    </AppLayout>
  </ProtectedRoute>
);

export const AdminLayout = lazy(() => import("@/components/admin/AdminLayout").then((m) => ({ default: m.AdminLayout })));
export const ForgotPassword = lazy(() => import("@/pages/ForgotPassword"), "ForgotPassword");
export const ResetPassword = lazy(() => import("@/pages/ResetPassword"), "ResetPassword");
export const Profile = lazy(() => import("@/pages/Profile"), "Profile");
export const SearchPage = lazy(() => import("@/pages/SearchPage"), "SearchPage");
export const SitterSearch = lazy(() => import("@/pages/SitterSearch"), "SitterSearch");
export const Messages = lazy(() => import("@/pages/Messages"), "Messages");
export const Sits = lazy(() => import("@/pages/Sits"), "Sits");
export const CreateSit = lazy(() => import("@/pages/CreateSit"), "CreateSit");
export const SitDetail = lazy(() => import("@/pages/SitDetail"), "SitDetail");
export const EditSit = lazy(() => import("@/pages/EditSit"), "EditSit");
export const SitStory = lazy(() => import("@/pages/SitStory"), "SitStory");
export const SitProposal = lazy(() => import("@/pages/SitProposal"), "SitProposal");
export const HouseGuide = lazy(() => import("@/pages/HouseGuide"), "HouseGuide");
export const LeaveReview = lazy(() => import("@/pages/LeaveReview"), "LeaveReview");
export const VideoCall = lazy(() => import("@/pages/VideoCall"), "VideoCall");
export const MesAvis = lazy(() => import("@/pages/MesAvis"), "MesAvis");
export const Notifications = lazy(() => import("@/pages/Notifications"), "Notifications");
export const Settings = lazy(() => import("@/pages/Settings"), "Settings");
export const OwnerProfile = lazy(() => import("@/pages/OwnerProfileEntry"), "OwnerProfileEntry");
export const News = lazy(() => import("@/pages/News"), "News");
export const ArticleDetail = lazy(() => import("@/pages/ArticleDetail"), "ArticleDetail");
export const ArticleInventaire = lazy(() => import("@/pages/ArticleInventaire"), "ArticleInventaire");
export const AdminAnalysisRequests = lazy(() => import("@/pages/admin/AdminAnalysisRequests"), "AdminAnalysisRequests");
export const AuthorPage = lazy(() => import("@/pages/AuthorPage"), "AuthorPage");
export const About = lazy(() => import("@/pages/About"), "About");
export const Observatoire = lazy(() => import("@/pages/Observatoire"), "Observatoire");
export const BreedsListing = lazy(() => import("@/pages/BreedsListing"), "BreedsListing");
export const BreedPage = lazy(() => import("@/pages/BreedPage"), "BreedPage");
export const Contact = lazy(() => import("@/pages/Contact"), "Contact");
export const Terms = lazy(() => import("@/pages/Terms"), "Terms");
export const Cgs = lazy(() => import("@/pages/Cgs"), "Cgs");
export const CookiesPage = lazy(() => import("@/pages/Cookies"), "Cookies");
export const Privacy = lazy(() => import("@/pages/Privacy"), "Privacy");
export const AdminArticles = lazy(() => import("@/pages/AdminArticles"), "AdminArticles");
export const OnboardingAffinity = lazy(() => import("@/pages/OnboardingAffinity"), "OnboardingAffinity");
export const AssociationsListing = lazy(() => import("@/pages/AssociationsListing"), "AssociationsListing");
export const Ressources = lazy(() => import("@/pages/Ressources"), "Ressources");
export const GradesGuardiens = lazy(() => import("@/pages/GradesGuardiens"), "GradesGuardiens");
export const Recompenses = lazy(() => import("@/pages/Recompenses"), "Recompenses");
export const ShareWalk = lazy(() => import("@/pages/ShareWalk"), "ShareWalk");
export const WalkDetail = lazy(() => import("@/pages/WalkDetail"), "WalkDetail");
export const ProjetsListing = lazy(() => import("@/pages/ProjetsListing"), "ProjetsListing");
export const ProjetDetail = lazy(() => import("@/pages/ProjetDetail"), "ProjetDetail");
export const CreateProjet = lazy(() => import("@/pages/CreateProjet"), "CreateProjet");

export const AssociationDetail = lazy(() => import("@/pages/AssociationDetail"), "AssociationDetail");
export const AdminAssociations = lazy(() => import("@/pages/admin/AdminAssociations"), "AdminAssociations");
export const ArticleEditor = lazy(() => import("@/pages/ArticleEditor"), "ArticleEditor");
export const AdminOverview = lazy(() => import("@/pages/admin/AdminOverview"), "AdminOverview");
export const AdminAffinity = lazy(() => import("@/pages/admin/AdminAffinity"), "AdminAffinity");
export const AdminAudit = lazy(() => import("@/pages/admin/AdminAudit"), "AdminAudit");
export const AdminDeletionRequests = lazy(() => import("@/pages/admin/AdminDeletionRequests"), "AdminDeletionRequests");
export const AdminUsers = lazy(() => import("@/pages/admin/AdminUsers"), "AdminUsers");
export const AdminListings = lazy(() => import("@/pages/admin/AdminListings"), "AdminListings");
export const AdminSitsManagement = lazy(() => import("@/pages/admin/AdminSitsManagement"), "AdminSitsManagement");
export const AdminReviews = lazy(() => import("@/pages/admin/AdminReviews"), "AdminReviews");
export const AdminReviewDisputes = lazy(() => import("@/pages/admin/AdminReviewDisputes"), "AdminReviewDisputes");
export const AdminReports = lazy(() => import("@/pages/admin/AdminReports"), "AdminReports");
export const AdminVerifications = lazy(() => import("@/pages/admin/AdminVerifications"), "AdminVerifications");
export const AdminEmails = lazy(() => import("@/pages/admin/AdminEmails"), "AdminEmails");
export const AdminEmailsHome = lazy(() => import("@/pages/admin/AdminEmailsHome"), "AdminEmailsHome");
export const AdminContents = lazy(() => import("@/pages/admin/AdminContents"), "AdminContents");
export const AdminEmailHealth = lazy(() => import("@/pages/admin/AdminEmailHealth"), "AdminEmailHealth");
export const AdminEmailImpact = lazy(() => import("@/pages/admin/AdminEmailImpact"), "AdminEmailImpact");
export const AdminAlma = lazy(() => import("@/pages/admin/AdminAlma"), "AdminAlma");
export const AdminExperienceVerification = lazy(() => import("@/pages/admin/AdminExperienceVerification"), "AdminExperienceVerification");
export const PlancheBadges = lazy(() => import("@/pages/PlancheBadges"), "PlancheBadges");
export const TestBadgesLongLabels = lazy(() => import("@/pages/TestBadgesLongLabels"), "TestBadgesLongLabels");
export const TestHeroGallery = lazy(() => import("@/pages/TestHeroGallery"), "TestHeroGallery");
export const TestHeroDistribution = lazy(() => import("@/pages/TestHeroDistribution"), "TestHeroDistribution");
export const TestErrorBoundary = lazy(() => import("@/pages/TestErrorBoundary"), "TestErrorBoundary");
export const TestEmptyStates = lazy(() => import("@/pages/TestEmptyStates"), "TestEmptyStates");
export const MesCandidatures = lazy(() => import("@/pages/MesCandidatures"), "MesCandidatures");
export const ApplicationDetail = lazy(() => import("@/pages/ApplicationDetail"), "ApplicationDetail");


export const PreviewOngoingSitHero = lazy(() => import("@/pages/dev/PreviewOngoingSitHero"), "PreviewOngoingSitHero");
export const PreviewMissionCards = lazy(() => import("@/pages/dev/PreviewMissionCards"), "PreviewMissionCards");
export const PreviewCockpits = lazy(() => import("@/pages/dev/PreviewCockpits"), "PreviewCockpits");
export const Unsubscribe = lazy(() => import("@/pages/Unsubscribe"), "Unsubscribe");
// /go : redirection d'e-mail, importée directement (module minuscule, sans
// dépendance hors React Router) pour ne pas dépendre d'un chunk différé.
export const EmailDeepLink = lazy(() => import("@/pages/EmailDeepLink"), "EmailDeepLink");
export const MesEnvies = lazy(() => import("@/pages/MesEnvies"), "MesEnvies");
export const DraftReply = lazy(() => import("@/pages/DraftReply"), "DraftReply");
export const ApplicationQuickAction = lazy(() => import("@/pages/ApplicationQuickAction"), "ApplicationQuickAction");
export const MissionChooseHelper = lazy(() => import("@/pages/MissionChooseHelper"), "MissionChooseHelper");
export const MissionQuickCanHelp = lazy(() => import("@/pages/MissionQuickCanHelp"), "MissionQuickCanHelp");
export const MaLigne = lazy(() => import("@/pages/MaLigne"), "MaLigne");
export const MaPeriode = lazy(() => import("@/pages/MaPeriode"), "MaPeriode");
export const AnnonceNoel = lazy(() => import("@/pages/AnnonceNoel"), "AnnonceNoel");
export const EmailPreferences = lazy(() => import("@/pages/EmailPreferences"), "EmailPreferences");
// Lot ENQ4 : formulaire public de l'enquête et page de résultats de l'admin.
/** Lot ALM11 : Alma accueille les visiteurs (/commencer). */
export const VisitorPrepPage = lazy(() => import("@/pages/VisitorPrepPage"), "VisitorPrepPage");
export const PublicSurveyPage = lazy(() => import("@/pages/PublicSurveyPage"), "PublicSurveyPage");
export const AdminTools = lazy(() => import("@/pages/admin/AdminTools"), "AdminTools");
export const AdminMemberChecks = lazy(() => import("@/pages/admin/AdminMemberChecks"), "AdminMemberChecks");
export const AdminEnvies = lazy(() => import("@/pages/admin/AdminEnvies"), "AdminEnvies");
export const AdminSurvey = lazy(() => import("@/pages/admin/AdminSurvey"), "AdminSurvey");
export const CityPage = lazy(() => import("@/pages/CityPage"), "CityPage");
export const HouseSittingHub = lazy(() => import("@/pages/HouseSittingHub"), "HouseSittingHub");
export const DepartmentsIndex = lazy(() => import("@/pages/DepartmentsIndex"), "DepartmentsIndex");
export const AdminCityPages = lazy(() => import("@/pages/admin/AdminCityPages"), "AdminCityPages");
export const FAQ = lazy(() => import("@/pages/FAQ"), "FAQ");
export const AdminFAQ = lazy(() => import("@/pages/admin/AdminFAQ"), "AdminFAQ");
export const GuidesListing = lazy(() => import("@/pages/GuidesListing"), "GuidesListing");
export const GuideDetail = lazy(() => import("@/pages/GuideDetail"), "GuideDetail");
export const AdminGuides = lazy(() => import("@/pages/admin/AdminGuides"), "AdminGuides");
export const AdminDepartments = lazy(() => import("@/pages/admin/AdminDepartments"), "AdminDepartments");
export const AdminBreeds = lazy(() => import("@/pages/admin/AdminBreeds"), "AdminBreeds");
export const AdminLongTailArticles = lazy(() => import("@/pages/admin/AdminLongTailArticles"), "AdminLongTailArticles");
export const Parrainage = lazy(() => import("@/pages/Parrainage"), "Parrainage");
export const GardiennageQuebec = lazy(() => import("@/pages/GardiennageQuebec"), "GardiennageQuebec");
export const AlmaTips = lazy(() => import("@/pages/AlmaTips"), "AlmaTips");
export const AlmaPage = lazy(() => import("@/pages/AlmaPage"), "AlmaPage");

export const DepartmentPage = lazy(() => import("@/pages/DepartmentPage"), "DepartmentPage");
export const Pricing = lazy(() => import("@/pages/Pricing"), "Pricing");

export const SmallMissionDetail = lazy(() => import("@/pages/SmallMissionDetail"), "SmallMissionDetail");
export const MissionsCityPage = lazy(() => import("@/pages/MissionsCityPage"), "MissionsCityPage");
export const CreateSmallMission = lazy(() => import("@/pages/CreateSmallMission"), "CreateSmallMission");
export const MentionsLegales = lazy(() => import("@/pages/MentionsLegales"), "MentionsLegales");
export const AdminSmallMissions = lazy(() => import("@/pages/admin/AdminSmallMissions"), "AdminSmallMissions");
export const EntraideHub = lazy(() => import("@/pages/EntraideHub"), "EntraideHub");
// Lot SORT1 : sorties à places comptées (rubrique « Entraide & sorties »).
// Lot PER2 : rubrique, fiche d'une sortie, page d'une ville ou d'une activité.
export const SortiesAiguillage = lazy(() => import("@/pages/SortiesAiguillage"), "SortiesAiguillage");
export const PerronRoom = lazy(() => import("@/pages/PerronRoom"), "PerronRoom");
export const SortieCreate = lazy(() => import("@/pages/SortieCreate"), "SortieCreate");
export const Publier = lazy(() => import("@/pages/Publier"), "Publier");
export const AssociationsAlertes = lazy(() => import("@/pages/AssociationsAlertes"), "AssociationsAlertes");
export const SortiesAlertes = lazy(() => import("@/pages/SortiesAlertes"), "SortiesAlertes");
export const QuestionDetail = lazy(() => import("@/pages/QuestionDetail"), "QuestionDetail");
export const QuestionsHub = lazy(() => import("@/pages/QuestionsHub"), "QuestionsHub");
export const AdminSubscriptions = lazy(() => import("@/pages/admin/AdminSubscriptions"), "AdminSubscriptions");
export const AdminLegal = lazy(() => import("@/pages/admin/AdminLegal"), "AdminLegal");
export const AdminSettings = lazy(() => import("@/pages/admin/AdminSettings"), "AdminSettings");
export const AdminContactMessages = lazy(() => import("@/pages/admin/AdminContactMessages"), "AdminContactMessages");
export const AdminSkills = lazy(() => import("@/pages/admin/AdminSkills"), "AdminSkills");
export const AdminMassEmails = lazy(() => import("@/pages/admin/AdminMassEmails"), "AdminMassEmails");
export const AdminMassEmailsStats = lazy(() => import("@/pages/admin/AdminMassEmailsStats"), "AdminMassEmailsStats");
export const AdminNurturing = lazy(() => import("@/pages/admin/AdminNurturing"), "AdminNurturing");
export const AdminMessages = lazy(() => import("@/pages/admin/AdminMessages"), "AdminMessages");
export const AdminTraffic = lazy(() => import("@/pages/admin/AdminTraffic"), "AdminTraffic");
export const AdminErrors = lazy(() => import("@/pages/admin/AdminErrors"), "AdminErrors");
export const AdminDiagnostics = lazy(() => import("@/pages/admin/AdminDiagnostics"), "AdminDiagnostics");
export const EmergencySitter = lazy(() => import("@/pages/EmergencySitter"), "EmergencySitter");
export const MySubscription = lazy(() => import("@/pages/MySubscription"), "MySubscription");
export const Favorites = lazy(() => import("@/pages/Favorites"), "Favorites");
export const MonSecteur = lazy(() => import("@/pages/MonSecteur"), "MonSecteur");
export const PublicSitDetail = lazy(() => import("@/pages/PublicSitDetail"), "PublicSitDetail");
export const PublicListings = lazy(() => import("@/pages/PublicListings"), "PublicListings");
export const InternationalListings = lazy(() => import("@/pages/InternationalListings"), "InternationalListings");
export const DemoSitDetail = lazy(() => import("@/pages/DemoSitDetail"), "DemoSitDetail");
export const PublicSitterProfile = lazy(() => import("@/pages/PublicSitterProfile"), "PublicSitterProfile");

export const TestAccordLazy = lazy(() =>
  import("@/components/gardes/AccordDeGarde").then((m) => ({
    default: m.AccordDeGardePreview,
  }))
);




// Session valide, profil illisible : écran explicite avec réessai et sortie.
export const ProfileUnavailable = () => {
  const { refreshProfile, logout } = useAuth();
  const [retrying, setRetrying] = useState(false);
  return (
    <div className="min-h-screen flex items-center justify-center px-6 bg-background">
      <div className="max-w-md text-center space-y-4">
        <h1 className="font-heading text-xl font-semibold text-foreground">
          Votre profil n'a pas pu être chargé
        </h1>
        <p className="text-sm text-muted-foreground">
          Vous êtes bien connecté, mais la lecture de votre profil a échoué. Réessayez, puis
          déconnectez vous et reconnectez vous si le problème persiste. Contactez nous si cela
          continue.
        </p>
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            className="min-h-[44px] px-4 rounded-md bg-primary text-primary-foreground text-sm font-medium disabled:opacity-60"
            disabled={retrying}
            onClick={() => {
              setRetrying(true);
              void Promise.resolve(refreshProfile())
                .catch(() => {})
                .finally(() => setRetrying(false));
            }}
          >
            {retrying ? "Nouvelle tentative..." : "Réessayer"}
          </button>
          <button
            type="button"
            className="min-h-[44px] px-4 rounded-md border border-border text-sm font-medium"
            onClick={() => {
              void Promise.resolve(logout()).catch(() => {});
            }}
          >
            Se déconnecter
          </button>
        </div>
      </div>
    </div>
  );
};

export const AuthTimeout = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  return (
    <div className="min-h-screen flex items-center justify-center px-6 bg-background">
      <div className="max-w-md text-center space-y-4">
        <h1 className="font-heading text-xl font-semibold text-foreground">
          La vérification prend plus de temps que prévu
        </h1>
        <p className="text-sm text-muted-foreground">
          Votre connexion n'a pas pu être vérifiée. Vous pouvez réessayer ou ouvrir la page de connexion.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Button type="button" onClick={() => window.location.reload()}>
            Réessayer
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              void Promise.resolve(logout()).finally(() => navigate("/login", { replace: true }));
            }}
          >
            Se connecter
          </Button>
        </div>
      </div>
    </div>
  );
};

export const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, user, hasSession, loading, profileError, authTimeout } = useAuth();
  const location = useLocation();
  if (loading) return <FallbackSpinner />;
  if (authTimeout && !user) return <AuthTimeout />;
  // Échec avéré de lecture du profil : message explicite et actionnable, jamais
  // un retour muet au formulaire. Un simple délai réseau ne déclenche pas cet
  // écran, il laisse la coquille en chargement.
  if (profileError && !user) return <ProfileUnavailable />;
  if (hasSession && !user) return <FallbackSpinner />;
  if (!isAuthenticated) {
    // Preserve the originally requested URL so the user is returned
    // to it after a successful login/signup.
    const target = `${location.pathname}${location.search}${location.hash}`;
    const safe = sanitizeRedirect(target) ?? "/dashboard";
    const redirectQuery = safe && safe !== "/dashboard"
      ? `?redirect=${encodeURIComponent(safe)}`
      : "";
    return <Navigate to={`/login${redirectQuery}`} replace />;
  }
  return <>{children}</>;
};

// Redirige /register vers /inscription en préservant query string + hash
// (utile pour les liens externes : Facebook Ads, parrainage ?ref=, UTM, etc.)
export const RegisterRedirect = () => {
  const location = useLocation();
  return <Navigate to={`/inscription${location.search}${location.hash}`} replace />;
};

// Lot BAS1 (16/11/2026) : /entraide répondait par la page 404, la rubrique
// vit sur /petites-missions. Paramètres et ancre conservés.
// Lot ES4 (16/11/2026) : /entraide rendait une 404 aux robots (Prerender suivait la
// redirection côté client sans code HTTP). 301 déclaré à Prerender, paramètres gardés
// pour le navigateur seulement.
// Lot QDC1 (08/12/2026) : poser une question se fait dans la feuille de /questions ;
// les paramètres de l'email (utm) suivent.
export const RedirectAskQuestion = () => {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  params.set("poser", "1");
  return <Navigate to={`/questions?${params.toString()}`} replace />;
};

export const RedirectEntraide = () => {
  const location = useLocation();
  return (
    <LegacyProjetRedirect
      target="/petites-missions"
      browserTarget={`/petites-missions${location.search}${location.hash}`}
      title="Entraide et sorties près de chez vous"
      description="L'entraide et les sorties de Guardiens se trouvent sur la page Entraide & sorties."
    />
  );
};

// Lot DHS1 (29/11/2026) : /devenir-home-sitter doublait l'article « Devenir home sitter
// en France » sur la même requête (GSC du 24/11 : 325 impressions en position 68,7 contre
// 1 863 en 40,9 pour l'article). 301 déclaré à Prerender vers l'article, paramètres
// gardés pour le navigateur seulement.
export const DEVENIR_HOME_SITTER_ARTICLE = "/actualites/comment-devenir-home-sitter-france-guide-debutant";
export const RedirectDevenirHomeSitter = () => {
  const location = useLocation();
  return (
    <LegacyProjetRedirect
      target={DEVENIR_HOME_SITTER_ARTICLE}
      browserTarget={`${DEVENIR_HOME_SITTER_ARTICLE}${location.search}${location.hash}`}
      title="Devenir home sitter en France"
      description="Le guide pour devenir home sitter se trouve dans le journal de Guardiens."
    />
  );
};

/** Lot ACC6 : `accueil` (page /inscription) fait passer un compte neuf par l'accueil avant sa destination. */
const ApresInscription = lazy(() => import("@/components/accueil/ApresInscription"), "ApresInscription");

export const PublicOnlyRoute = ({ children, accueil = false }: { children: React.ReactNode; accueil?: boolean }) => {
  const { isAuthenticated, user, loading, authTimeout, profileError } = useAuth();
  const location = useLocation();
  if (loading) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Chargement...</div>;
  if (authTimeout && !user) return <AuthTimeout />;
  // Lot ACC7 : email confirmé dans un autre onglet, la session arrive avant le profil. L'écran reste en place
  // le temps de le lire ; profil illisible, la personne entre quand même.
  if (accueil && isAuthenticated && !user && !profileError) return <>{children}</>;
  if (isAuthenticated) {
    const requested = new URLSearchParams(location.search).get("redirect");
    const destination = sanitizeRedirect(requested) ?? "/dashboard";
    if (accueil && user) return <Suspense fallback={null}><ApresInscription userId={user.id} destination={destination} /></Suspense>;
    return <Navigate to={destination} replace />;
  }
  return <>{children}</>;
};


// Écran neutre pendant la vérification d'un token persistant : ni coquille
// publique, ni coquille authentifiée, donc aucune permutation visible.
export const ShellPending = () => (
  <ShellPendingContent />
);

export const ShellPendingContent = () => {
  const { authTimeout } = useAuth();
  if (authTimeout) return <AuthTimeout />;
  return (
    <div aria-busy="true" aria-live="polite">
      <FallbackSpinner />
      <span className="sr-only">Chargement de votre espace</span>
    </div>
  );
};

// Coquille publique complète (PublicHeader + PublicFooter) pour les visiteurs
// non connectés sur les pages de contenu/SEO. Les repères sémantiques sont
// frères : header (banner), main (contenu), footer (contentinfo).
// Pour les utilisateurs connectés : AppLayout (sidebar).
export const PublicShellRoute = ({ children }: { children: React.ReactNode }) => {
  const shell = useShellMode();
  if (shell === "pending") return <ShellPending />;
  if (shell === "app") return <AppLayout>{children}</AppLayout>;
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <PublicHeader />
      {/* Lot RCH13 : le contenu occupe au moins la hauteur de l'écran, le pied
          de page démarre sous la ligne de flottaison et ne saute plus quand
          la page se remplit (CLS 0,8 relevé sur /sorties le 13/12/2026). */}
      <main id="main-content" className="flex-1 min-w-0 min-h-[100dvh]">{children}</main>
      <PublicFooter />
    </div>
  );
};

export const ParrainageRoute = () => {
  return (
    <PublicShellRoute>
      <Parrainage />
    </PublicShellRoute>
  );
};


// Lot SEO-NI1 (04/12/2026, audit claude/audit-non-indexees-04-decembre-2026.md) :
// /blog et /articles redirigeaient côté client seulement, Prerender servait 200 avec une
// canonique vers /actualites. 301 déclaré à Prerender, même mécanisme que les autres
// anciennes adresses.
export const NavigateBlogSlug = () => {
  const { slug } = useParams();
  const target = `/actualites/${slug}`;
  return (
    <LegacyProjetRedirect
      target={target}
      title="Article du journal"
      description="Cet article se trouve dans le journal de Guardiens."
    />
  );
};

export const RedirectActualitesIndex = () => (
  <LegacyProjetRedirect
    target="/actualites"
    title="Le journal Guardiens"
    description="Les articles de Guardiens se trouvent dans le journal."
  />
);

// Route héritée au singulier : redirection client pour les personnes,
// redirection permanente déclarée aux crawlers via Prerender.
export const NavigateGuideSlug = () => {
  const { slug } = useParams();
  const target = `/guides/${slug}`;
  const isPrerender =
    typeof navigator !== "undefined" && /Prerender/i.test(navigator.userAgent);
  return (
    <>
      <PageMeta
        title="Guide local"
        description="Cette page a été déplacée vers le guide local correspondant."
        path={target}
        canonical={`https://guardiens.fr${target}`}
        statusCode={301}
        prerenderHeader={`Location: https://guardiens.fr${target}`}
      />
      {!isPrerender && <Navigate to={target} replace />}
    </>
  );
};


export const RedirectProfil = () => {
  const { id } = useParams();
  if (!id) return <Navigate to="/" replace />;
  return <Navigate to={`/gardiens/${id}`} replace />;
};

export const RedirectProprietaire = () => {
  const { id } = useParams();
  if (!id) return <Navigate to="/" replace />;
  return <Navigate to={`/gardiens/${id}?tab=proprio`} replace />;
};

export {
  Suspense, Navigate, PageMeta, LegacyProjetRedirect, ShortLinkRedirect, SHORT_LINKS,
  PublicHeader, PublicFooter, AfterFirstPaint, AfterPaintExtras, EspaceParamSwitch, EmailClickRedirect,
  LangUrlSync, LegalReacceptMount, ErrorBoundary, SkipToContent, OfflineBanner, ScrollToTop, ScrollLockGuard,
  RefCapture, ChromeVisibilityProvider, AuthProvider, ThemeProvider, useAffinityThresholdsBootstrap,
};
export type { ReactNode };

/** Routes de recette reservees au developpement (elles n'existaient pas dans le build de production). */
export const DevOnly = ({ children }: { children: ReactNode }) =>
  import.meta.env.DEV ? <>{children}</> : <NotFound />;
