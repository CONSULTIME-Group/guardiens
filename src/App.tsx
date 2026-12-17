import { Suspense, useState } from "react";
import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";
import { optionalLazy } from "@/lib/optionalLazy";

// Lot perf 6 : les deux zones de messages (Radix Toast et sonner) ne partent
// plus avec l'entrée ; elles se montent dès que leur petit fichier arrive,
// demandé au premier rendu, avant toute page. use-toast garde ses messages
// en mémoire jusqu'au montage ; sonner n'affiche que ceux émis après le sien
// (aucun écran n'en émet avant d'avoir chargé sa propre page).
const Toaster = optionalLazy(() => import("@/components/ui/toaster").then((m) => ({ default: m.Toaster })));
const Sonner = optionalLazy(() => import("@/components/ui/sonner").then((m) => ({ default: m.Toaster })));
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { registerAppQueryClient } from "@/lib/appQueryClient";
import ShortLinkRedirect from "@/components/analytics/ShortLinkRedirect";
import { SHORT_LINKS } from "@/lib/shortLinks";
import { BrowserRouter, Route, Routes, Navigate, useParams, useLocation, useNavigate } from "react-router-dom";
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
import { reportError } from "@/lib/errorLogger";
import { sanitizeRedirect } from "@/lib/safeRedirect";
import { Button } from "@/components/ui/button";

// ──── Critical routes (eager) ────
import LangUrlSync from "./components/LangUrlSync";
// Lot P2b : en-tête et pied publics dans l'entrée, ils font le premier écran visiteur.
import PublicHeader from "@/components/layout/PublicHeader";
import PublicFooter from "@/components/layout/PublicFooter";
import { AfterFirstPaint } from "@/components/layout/AfterFirstPaint";
import { useAffinityThresholdsBootstrap } from "@/hooks/useAffinityThresholdsBootstrap";


// ──── Coquilles et composants hors premier écran (lot P2) ────
// Hors du fichier d'entrée : la coquille membre (AppLayout) n'est chargée que
// pour un membre connecté, l'en-tête et le pied publics que pour un visiteur.
// La route suspend jusqu'à leur arrivée (aucun décalage de mise en page).
const AppLayout = lazy(
  () => import("@/components/layout/AppLayout").then((m) => ({ default: m.AppLayout })),
  "AppLayout",
);
const GlobalBottomNav = lazy(() => import("@/components/layout/GlobalBottomNav"), "GlobalBottomNav");
// Lot P2b : traceurs, bandeau cookies et mesure de vitesse réunis dans un
// seul fichier chargé après le premier affichage. Accessoire : un échec de
// chargement ne fait jamais tomber la page (retente une fois, puis rien).
import AfterPaintExtras from "@/components/analytics/AfterPaintExtrasLazy";
import EspaceParamSwitch from "@/components/routing/EspaceParamSwitch";
import EmailClickRedirect from "./pages/EmailClickRedirect";
const PwaInstallTracking = lazy(
  () => import("@/hooks/usePwaInstall").then((m) => ({ default: m.PwaInstallTracking })),
  "PwaInstallTracking",
);
const DuplicateAccountGuard = lazy(() => import("@/components/auth/DuplicateAccountGuard"), "DuplicateAccountGuard");
// Lot J2b : réacceptation des textes (CGU 15.4). Avant la date d'effet, ni
// fichier chargé ni appel réseau : seul le calendrier local est lu.
import LegalReacceptMount from "@/components/legal/LegalReacceptMount";
// Bandeau de diagnostic : outil de l'aperçu de développement, absent du build
// de production (la condition est éliminée à la compilation).
const PreviewDiagnosticBanner = import.meta.env.DEV
  ? lazy(
      () => import("@/components/PreviewDiagnosticBanner").then((m) => ({ default: m.PreviewDiagnosticBanner })),
      "PreviewDiagnosticBanner",
    )
  : null;

// Ces composants ne font rien sans membre connecté : leur code n'est chargé
// que pour un membre (même comportement, aucun fichier pour les visiteurs).
const MemberOnly = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  return user?.id ? <>{children}</> : null;
};
const AppShellOnly = ({ children }: { children: React.ReactNode }) =>
  useShellMode() === "app" ? <>{children}</> : null;

// ──── Lazy-loaded routes ────
const FallbackSpinner = () => (
  <div className="min-h-screen flex items-center justify-center">
    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
  </div>
);

const Landing = lazy(() => import("./pages/Landing"), "Landing");
const Login = lazy(() => import("./pages/Login"), "Login");
const Register = lazy(() => import("./pages/Register"), "Register");
const NotFound = lazy(() => import("./pages/NotFound"), "NotFound");
const AuthConfirm = lazy(() => import("./pages/AuthConfirm"), "AuthConfirm");
// Lot 1, parcours d'arrivée v2 : écrans chargés à la demande, hors entrée.
const ArrivalRoutes = lazy(() => import("./pages/arrival/ArrivalRoutes"));

// Dashboard est lazy : il tire OngoingSitHero, MonAnnonceCard et tout le
// graphe propriétaire (~40Ko de chunks). Inutile sur /login, /landing, etc.
const Dashboard = lazy(() => import("./pages/Dashboard"), "Dashboard");
const DashboardRouteShell = () => (
  <ProtectedRoute>
    <AppLayout>
      <Dashboard />
    </AppLayout>
  </ProtectedRoute>
);

const AdminLayout = lazy(() => import("@/components/admin/AdminLayout").then((m) => ({ default: m.AdminLayout })));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"), "ForgotPassword");
const ResetPassword = lazy(() => import("./pages/ResetPassword"), "ResetPassword");
const BuildInfo = lazy(() => import("./pages/BuildInfo"), "BuildInfo");
const AdminPrerender = lazy(() => import("./pages/AdminPrerender"), "AdminPrerender");
const Profile = lazy(() => import("./pages/Profile"), "Profile");
const SearchPage = lazy(() => import("./pages/SearchPage"), "SearchPage");
const SearchOwner = lazy(() => import("./components/search/SearchOwner"), "SearchOwner");
const Messages = lazy(() => import("./pages/Messages"), "Messages");
const Sits = lazy(() => import("./pages/Sits"), "Sits");
const CreateSit = lazy(() => import("./pages/CreateSit"), "CreateSit");
const SitDetail = lazy(() => import("./pages/SitDetail"), "SitDetail");
const EditSit = lazy(() => import("./pages/EditSit"), "EditSit");
const SitStory = lazy(() => import("./pages/SitStory"), "SitStory");
const SitProposal = lazy(() => import("./pages/SitProposal"), "SitProposal");
const HouseGuide = lazy(() => import("./pages/HouseGuide"), "HouseGuide");
const LeaveReview = lazy(() => import("./pages/LeaveReview"), "LeaveReview");
const VideoCall = lazy(() => import("./pages/VideoCall"), "VideoCall");
const MesAvis = lazy(() => import("./pages/MesAvis"), "MesAvis");
const Notifications = lazy(() => import("./pages/Notifications"), "Notifications");
const Settings = lazy(() => import("./pages/Settings"), "Settings");
const OwnerProfile = lazy(() => import("./pages/OwnerProfile"), "OwnerProfile");
const News = lazy(() => import("./pages/News"), "News");
const ArticleDetail = lazy(() => import("./pages/ArticleDetail"), "ArticleDetail");
const ArticleInventaire = lazy(() => import("./pages/ArticleInventaire"), "ArticleInventaire");
const AdminAnalysisRequests = lazy(() => import("./pages/admin/AdminAnalysisRequests"), "AdminAnalysisRequests");
const AuthorPage = lazy(() => import("./pages/AuthorPage"), "AuthorPage");
const About = lazy(() => import("./pages/About"), "About");
const Observatoire = lazy(() => import("./pages/Observatoire"), "Observatoire");
const BreedsListing = lazy(() => import("./pages/BreedsListing"), "BreedsListing");
const BreedPage = lazy(() => import("./pages/BreedPage"), "BreedPage");
const Contact = lazy(() => import("./pages/Contact"), "Contact");
const Terms = lazy(() => import("./pages/Terms"), "Terms");
const Cgs = lazy(() => import("./pages/Cgs"), "Cgs");
const CookiesPage = lazy(() => import("./pages/Cookies"), "Cookies");
const Privacy = lazy(() => import("./pages/Privacy"), "Privacy");
const AdminArticles = lazy(() => import("./pages/AdminArticles"), "AdminArticles");
const OnboardingAffinity = lazy(() => import("./pages/OnboardingAffinity"), "OnboardingAffinity");
const AssociationsListing = lazy(() => import("./pages/AssociationsListing"), "AssociationsListing");
const Ressources = lazy(() => import("./pages/Ressources"), "Ressources");
const GradesGuardiens = lazy(() => import("./pages/GradesGuardiens"), "GradesGuardiens");
const Recompenses = lazy(() => import("./pages/Recompenses"), "Recompenses");
const ShareWalk = lazy(() => import("./pages/ShareWalk"), "ShareWalk");
const WalkDetail = lazy(() => import("./pages/WalkDetail"), "WalkDetail");
const AdminWalks = lazy(() => import("./pages/admin/AdminWalks"), "AdminWalks");
const ProjetsListing = lazy(() => import("./pages/ProjetsListing"), "ProjetsListing");
const ProjetDetail = lazy(() => import("./pages/ProjetDetail"), "ProjetDetail");
const CreateProjet = lazy(() => import("./pages/CreateProjet"), "CreateProjet");

const AssociationDetail = lazy(() => import("./pages/AssociationDetail"), "AssociationDetail");
const AdminAssociations = lazy(() => import("./pages/admin/AdminAssociations"), "AdminAssociations");
const ArticleEditor = lazy(() => import("./pages/ArticleEditor"), "ArticleEditor");
const AdminOverview = lazy(() => import("./pages/admin/AdminOverview"), "AdminOverview");
const AdminAffinity = lazy(() => import("./pages/admin/AdminAffinity"), "AdminAffinity");
const AdminAudit = lazy(() => import("./pages/admin/AdminAudit"), "AdminAudit");
const AdminDeletionRequests = lazy(() => import("./pages/admin/AdminDeletionRequests"), "AdminDeletionRequests");
const AdminUsers = lazy(() => import("./pages/admin/AdminUsers"), "AdminUsers");
const AdminListings = lazy(() => import("./pages/admin/AdminListings"), "AdminListings");
const AdminSitsManagement = lazy(() => import("./pages/admin/AdminSitsManagement"), "AdminSitsManagement");
const AdminReviews = lazy(() => import("./pages/admin/AdminReviews"), "AdminReviews");
const AdminReviewDisputes = lazy(() => import("./pages/admin/AdminReviewDisputes"), "AdminReviewDisputes");
const AdminReports = lazy(() => import("./pages/admin/AdminReports"), "AdminReports");
const AdminVerifications = lazy(() => import("./pages/admin/AdminVerifications"), "AdminVerifications");
const AdminEmails = lazy(() => import("./pages/admin/AdminEmails"), "AdminEmails");
const AdminEmailHealth = lazy(() => import("./pages/admin/AdminEmailHealth"), "AdminEmailHealth");
const AdminAlma = lazy(() => import("./pages/admin/AdminAlma"), "AdminAlma");
const AdminExperienceVerification = lazy(() => import("./pages/admin/AdminExperienceVerification"), "AdminExperienceVerification");
const PlancheBadges = lazy(() => import("./pages/PlancheBadges"), "PlancheBadges");
const TestBadgesLongLabels = lazy(() => import("./pages/TestBadgesLongLabels"), "TestBadgesLongLabels");
const TestHeroGallery = lazy(() => import("./pages/TestHeroGallery"), "TestHeroGallery");
const TestHeroDistribution = lazy(() => import("./pages/TestHeroDistribution"), "TestHeroDistribution");
const AdminHeroWeights = lazy(() => import("./pages/AdminHeroWeights"), "AdminHeroWeights");
const TestErrorBoundary = lazy(() => import("./pages/TestErrorBoundary"), "TestErrorBoundary");
const TestEmptyStates = lazy(() => import("./pages/TestEmptyStates"), "TestEmptyStates");
const MesCandidatures = lazy(() => import("./pages/MesCandidatures"), "MesCandidatures");
const ApplicationDetail = lazy(() => import("./pages/ApplicationDetail"), "ApplicationDetail");


const PreviewOngoingSitHero = lazy(() => import("./pages/dev/PreviewOngoingSitHero"), "PreviewOngoingSitHero");
const PreviewMissionCards = lazy(() => import("./pages/dev/PreviewMissionCards"), "PreviewMissionCards");
const PreviewCockpits = lazy(() => import("./pages/dev/PreviewCockpits"), "PreviewCockpits");
const Unsubscribe = lazy(() => import("./pages/Unsubscribe"), "Unsubscribe");
// /go : redirection d'e-mail, importée directement (module minuscule, sans
// dépendance hors React Router) pour ne pas dépendre d'un chunk différé.
const EmailDeepLink = lazy(() => import("./pages/EmailDeepLink"), "EmailDeepLink");
const ApplicationQuickAction = lazy(() => import("./pages/ApplicationQuickAction"), "ApplicationQuickAction");
const MissionChooseHelper = lazy(() => import("./pages/MissionChooseHelper"), "MissionChooseHelper");
const MissionQuickCanHelp = lazy(() => import("./pages/MissionQuickCanHelp"), "MissionQuickCanHelp");
const MaLigne = lazy(() => import("./pages/MaLigne"), "MaLigne");
const MaPeriode = lazy(() => import("./pages/MaPeriode"), "MaPeriode");
const AnnonceNoel = lazy(() => import("./pages/AnnonceNoel"), "AnnonceNoel");
const EmailPreferences = lazy(() => import("./pages/EmailPreferences"), "EmailPreferences");
const CityPage = lazy(() => import("./pages/CityPage"), "CityPage");
const HouseSittingHub = lazy(() => import("./pages/HouseSittingHub"), "HouseSittingHub");
const DepartmentsIndex = lazy(() => import("./pages/DepartmentsIndex"), "DepartmentsIndex");
const AdminCityPages = lazy(() => import("./pages/admin/AdminCityPages"), "AdminCityPages");
const FAQ = lazy(() => import("./pages/FAQ"), "FAQ");
const AdminFAQ = lazy(() => import("./pages/admin/AdminFAQ"), "AdminFAQ");
const GuidesListing = lazy(() => import("./pages/GuidesListing"), "GuidesListing");
const GuideDetail = lazy(() => import("./pages/GuideDetail"), "GuideDetail");
const AdminGuides = lazy(() => import("./pages/admin/AdminGuides"), "AdminGuides");
const AdminDepartments = lazy(() => import("./pages/admin/AdminDepartments"), "AdminDepartments");
const AdminBreeds = lazy(() => import("./pages/admin/AdminBreeds"), "AdminBreeds");
const AdminLongTailArticles = lazy(() => import("./pages/admin/AdminLongTailArticles"), "AdminLongTailArticles");
const Parrainage = lazy(() => import("./pages/Parrainage"), "Parrainage");
const GardiennageQuebec = lazy(() => import("./pages/GardiennageQuebec"), "GardiennageQuebec");
const AlmaTips = lazy(() => import("./pages/AlmaTips"), "AlmaTips");
const AlmaEvolution = lazy(() => import("./pages/AlmaEvolution"), "AlmaEvolution");

const DepartmentPage = lazy(() => import("./pages/DepartmentPage"), "DepartmentPage");
const Pricing = lazy(() => import("./pages/Pricing"), "Pricing");

const SmallMissionDetail = lazy(() => import("./pages/SmallMissionDetail"), "SmallMissionDetail");
const MissionsCityPage = lazy(() => import("./pages/MissionsCityPage"), "MissionsCityPage");
const CreateSmallMission = lazy(() => import("./pages/CreateSmallMission"), "CreateSmallMission");
const MentionsLegales = lazy(() => import("./pages/MentionsLegales"), "MentionsLegales");
const AdminSmallMissions = lazy(() => import("./pages/admin/AdminSmallMissions"), "AdminSmallMissions");
const EntraideHub = lazy(() => import("./pages/EntraideHub"), "EntraideHub");
// Lot SORT1 : sorties à places comptées (rubrique « Entraide & sorties »).
const Sorties = lazy(() => import("./pages/Sorties"), "Sorties");
const SortieCreate = lazy(() => import("./pages/SortieCreate"), "SortieCreate");
const Publier = lazy(() => import("./pages/Publier"), "Publier");
const SortieDetail = lazy(() => import("./pages/SortieDetail"), "SortieDetail");
const SortiesAlertes = lazy(() => import("./pages/SortiesAlertes"), "SortiesAlertes");
const QuestionDetail = lazy(() => import("./pages/QuestionDetail"), "QuestionDetail");
const QuestionsHub = lazy(() => import("./pages/QuestionsHub"), "QuestionsHub");
const AdminSubscriptions = lazy(() => import("./pages/admin/AdminSubscriptions"), "AdminSubscriptions");
const AdminLegal = lazy(() => import("./pages/admin/AdminLegal"), "AdminLegal");
const AdminSettings = lazy(() => import("./pages/admin/AdminSettings"), "AdminSettings");
const AdminContactMessages = lazy(() => import("./pages/admin/AdminContactMessages"), "AdminContactMessages");
const AdminOutings = lazy(() => import("./pages/admin/AdminOutings"), "AdminOutings");
const AdminMutualAidPilot = lazy(() => import("./pages/admin/AdminMutualAidPilot"), "AdminMutualAidPilot");
const AdminSkills = lazy(() => import("./pages/admin/AdminSkills"), "AdminSkills");
const AdminMassEmails = lazy(() => import("./pages/admin/AdminMassEmails"), "AdminMassEmails");
const AdminMassEmailsStats = lazy(() => import("./pages/admin/AdminMassEmailsStats"), "AdminMassEmailsStats");
const AdminNurturing = lazy(() => import("./pages/admin/AdminNurturing"), "AdminNurturing");
const AdminMessages = lazy(() => import("./pages/admin/AdminMessages"), "AdminMessages");
const AdminTraffic = lazy(() => import("./pages/admin/AdminTraffic"), "AdminTraffic");
const AdminErrors = lazy(() => import("./pages/admin/AdminErrors"), "AdminErrors");
const AdminDiagnostics = lazy(() => import("./pages/admin/AdminDiagnostics"), "AdminDiagnostics");
const EmergencySitter = lazy(() => import("./pages/EmergencySitter"), "EmergencySitter");
const MySubscription = lazy(() => import("./pages/MySubscription"), "MySubscription");
const Favorites = lazy(() => import("./pages/Favorites"), "Favorites");
const MonSecteur = lazy(() => import("./pages/MonSecteur"), "MonSecteur");
const PublicSitDetail = lazy(() => import("./pages/PublicSitDetail"), "PublicSitDetail");
const PublicListings = lazy(() => import("./pages/PublicListings"), "PublicListings");
const InternationalListings = lazy(() => import("./pages/InternationalListings"), "InternationalListings");
const DemoSitDetail = lazy(() => import("./pages/DemoSitDetail"), "DemoSitDetail");
const PublicSitterProfile = lazy(() => import("./pages/PublicSitterProfile"), "PublicSitterProfile");

const TestAccordLazy = lazy(() =>
  import("./components/gardes/AccordDeGarde").then((m) => ({
    default: m.AccordDeGardePreview,
  }))
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 10 * 60 * 1000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
    mutations: {
      onError: (error) => {
        console.error("[Mutation error]", error);
        reportError(error, { source: "react-query-mutation" });
        // Lot perf 6 : sonner hors de l'entrée, chargé au premier message.
        void import("sonner").then((m) => m.toast.error("Une erreur est survenue. Veuillez réessayer.")).catch(() => {});
      },
    },
  },
});
registerAppQueryClient(queryClient);


// Session valide, profil illisible : écran explicite avec réessai et sortie.
const ProfileUnavailable = () => {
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

const AuthTimeout = () => {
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

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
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
const RegisterRedirect = () => {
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
const RedirectAskQuestion = () => {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  params.set("poser", "1");
  return <Navigate to={`/questions?${params.toString()}`} replace />;
};

const RedirectEntraide = () => {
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
const DEVENIR_HOME_SITTER_ARTICLE = "/actualites/comment-devenir-home-sitter-france-guide-debutant";
const RedirectDevenirHomeSitter = () => {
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

const PublicOnlyRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, user, loading, authTimeout } = useAuth();
  const location = useLocation();
  if (loading) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Chargement...</div>;
  if (authTimeout && !user) return <AuthTimeout />;
  if (isAuthenticated) {
    const requested = new URLSearchParams(location.search).get("redirect");
    const destination = sanitizeRedirect(requested) ?? "/dashboard";
    return <Navigate to={destination} replace />;
  }
  return <>{children}</>;
};


// Écran neutre pendant la vérification d'un token persistant : ni coquille
// publique, ni coquille authentifiée, donc aucune permutation visible.
const ShellPending = () => (
  <ShellPendingContent />
);

const ShellPendingContent = () => {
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
const PublicShellRoute = ({ children }: { children: React.ReactNode }) => {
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

const ParrainageRoute = () => {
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
const NavigateBlogSlug = () => {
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

const RedirectActualitesIndex = () => (
  <LegacyProjetRedirect
    target="/actualites"
    title="Le journal Guardiens"
    description="Les articles de Guardiens se trouvent dans le journal."
  />
);

// Route héritée au singulier : redirection client pour les personnes,
// redirection permanente déclarée aux crawlers via Prerender.
const NavigateGuideSlug = () => {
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


const RedirectProfil = () => {
  const { id } = useParams();
  if (!id) return <Navigate to="/" replace />;
  return <Navigate to={`/gardiens/${id}`} replace />;
};

const RedirectProprietaire = () => {
  const { id } = useParams();
  if (!id) return <Navigate to="/" replace />;
  return <Navigate to={`/gardiens/${id}?tab=proprio`} replace />;
};

const AppRoutes = () => {
  useAffinityThresholdsBootstrap();
  const newsRoute = <PublicShellRoute><News /></PublicShellRoute>;
  return (
  <Suspense fallback={<FallbackSpinner />}>
    <Routes>
      <Route path="/" element={<Landing />} />

      <Route path="/login" element={<PublicOnlyRoute><Login /></PublicOnlyRoute>} />
      {/* Alias français des routes techniques : les libellés de navigation sont
          en français, les chemins historiques en anglais. */}
      <Route path="/connexion" element={<Navigate to="/login" replace />} />
      <Route path="/se-connecter" element={<Navigate to="/login" replace />} />
      <Route path="/profil" element={<Navigate to="/profile" replace />} />
      <Route path="/parametres" element={<Navigate to="/settings" replace />} />
      <Route path="/mot-de-passe-oublie" element={<Navigate to="/forgot-password" replace />} />
      <Route path="/messagerie" element={<Navigate to="/messages" replace />} />
      <Route path="/tableau-de-bord" element={<Navigate to="/dashboard" replace />} />
      <Route path="/register" element={<RegisterRedirect />} />
      {/* Lot SRC3 : liens courts des réseaux sociaux, UTM ajoutés à la redirection. */}
      {Object.keys(SHORT_LINKS).map((slug) => (
        <Route key={slug} path={`/${slug}`} element={<ShortLinkRedirect slug={slug} />} />
      ))}
      <Route path="/inscription" element={<PublicOnlyRoute><Register /></PublicOnlyRoute>} />
      <Route path="/auth/confirm" element={<AuthConfirm />} />
      {/* Lot X2 : anciens liens de /devenir-home-sitter (404 au 13/10/2026). */}
      <Route path="/auth" element={<RegisterRedirect />} />
      <Route path="/gardes" element={<Navigate to="/annonces" replace />} />
      <Route path="/forgot-password" element={<PublicOnlyRoute><ForgotPassword /></PublicOnlyRoute>} />
      <Route path="/reset-password" element={<ResetPassword />} />
      
      <Route path="/conseils" element={<PublicShellRoute><AlmaTips /></PublicShellRoute>} />
      <Route path="/alma" element={<PublicShellRoute><AlmaEvolution /></PublicShellRoute>} />
      {/* Liste des actualités, page 1 et pages suivantes (lot SEO-4) : même élément, même écran. */}
      <Route path="/actualites" element={newsRoute} />
      <Route path="/actualites/page/:page" element={newsRoute} />
      <Route path="/actualites/inventaire-guardiens-france" element={<PublicShellRoute><ArticleInventaire /></PublicShellRoute>} />
      <Route path="/actualites/:slug" element={<PublicShellRoute><ArticleDetail /></PublicShellRoute>} />
      <Route path="/auteurs/:slug" element={<AuthorPage />} />
      <Route path="/articles" element={<RedirectActualitesIndex />} />
      <Route path="/articles/:slug" element={<NavigateBlogSlug />} />
      <Route path="/blog" element={<RedirectActualitesIndex />} />
      <Route path="/blog/:slug" element={<NavigateBlogSlug />} />

      {/* Legacy footer/marketing redirects — évite les 404 issus d'anciens liens indexés */}
      <Route path="/observatoire" element={<Navigate to="/observatoire-garde-animaux" replace />} />
      {/* Annuaire des professionnels retiré : ces URL ont été soumises au crawl,
          elles pointent vers la recherche, qui porte l'intention la plus proche. */}
      <Route path="/pros-animaliers" element={<Navigate to="/search" replace />} />
      <Route path="/pros" element={<Navigate to="/search" replace />} />
      <Route path="/pros/categorie/:catSlug" element={<Navigate to="/search" replace />} />
      <Route path="/pros/categorie/:catSlug/:villeSlug" element={<Navigate to="/search" replace />} />
      <Route path="/pros/:slug" element={<Navigate to="/search" replace />} />
      <Route path="/mon-profil" element={<Navigate to="/profile" replace />} />
      <Route path="/a-propos" element={<About />} />
      <Route path="/observatoire-garde-animaux" element={<PublicShellRoute><Observatoire /></PublicShellRoute>} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/cgu" element={<Terms />} />
      <Route path="/cgs" element={<Cgs />} />
      <Route path="/cookies" element={<CookiesPage />} />
      <Route path="/confidentialite" element={<Privacy />} />
      <Route path="/mentions-legales" element={<MentionsLegales />} />
      <Route path="/faq" element={<FAQ />} />
      <Route path="/guides" element={<PublicShellRoute><GuidesListing /></PublicShellRoute>} />
      <Route path="/guides/:slug" element={<PublicShellRoute><GuideDetail /></PublicShellRoute>} />
      <Route path="/guides/:slug/balades/:walkSlug" element={<PublicShellRoute><WalkDetail /></PublicShellRoute>} />
      <Route path="/balades/partager" element={<ProtectedRoute><ShareWalk /></ProtectedRoute>} />
      <Route path="/guide" element={<Navigate to="/guides" replace />} />
      <Route path="/guide/:slug" element={<NavigateGuideSlug />} />
      <Route path="/gardiennage-maison-quebec" element={<PublicShellRoute><GardiennageQuebec /></PublicShellRoute>} />
      <Route path="/house-sitting" element={<PublicShellRoute><HouseSittingHub /></PublicShellRoute>} />
      <Route path="/house-sitting/:slug" element={<PublicShellRoute><CityPage /></PublicShellRoute>} />
      <Route path="/races" element={<PublicShellRoute><BreedsListing /></PublicShellRoute>} />
      <Route path="/races/:slug" element={<PublicShellRoute><BreedPage /></PublicShellRoute>} />
      <Route path="/departement" element={<PublicShellRoute><DepartmentsIndex /></PublicShellRoute>} />
      <Route path="/departements" element={<Navigate to="/departement" replace />} />
      <Route path="/departement/:slug" element={<PublicShellRoute><DepartmentPage /></PublicShellRoute>} />

      <Route path="/tarifs" element={<Pricing />} />
      <Route path="/test-accord" element={<div className="p-6 bg-background min-h-screen"><TestAccordLazy /></div>} />
      <Route path="/gardien-urgence" element={<EmergencySitter />} />
      <Route path="/petites-missions" element={<PublicShellRoute><EntraideHub /></PublicShellRoute>} />
      <Route path="/petites-missions/creer" element={<ProtectedRoute><CreateSmallMission /></ProtectedRoute>} />
      <Route path="/petites-missions/nouveau" element={<Navigate to="/petites-missions/creer" replace />} />
      <Route path="/petites-missions/lyon" element={<MissionsCityPage citySlug="lyon" />} />
      <Route path="/petites-missions/marseille" element={<MissionsCityPage citySlug="marseille" />} />
      <Route path="/petites-missions/strasbourg" element={<MissionsCityPage citySlug="strasbourg" />} />
      <Route path="/petites-missions/paris" element={<MissionsCityPage citySlug="paris" />} />
      <Route path="/petites-missions/toulouse" element={<MissionsCityPage citySlug="toulouse" />} />
      <Route path="/petites-missions/lille" element={<MissionsCityPage citySlug="lille" />} />
      <Route path="/petites-missions/annecy" element={<MissionsCityPage citySlug="annecy" />} />
      <Route path="/petites-missions/nice" element={<MissionsCityPage citySlug="nice" />} />
      <Route path="/petites-missions/nantes" element={<MissionsCityPage citySlug="nantes" />} />
      <Route path="/petites-missions/saint-etienne" element={<MissionsCityPage citySlug="saint-etienne" />} />
      <Route path="/petites-missions/rennes" element={<MissionsCityPage citySlug="rennes" />} />
      <Route path="/petites-missions/montpellier" element={<MissionsCityPage citySlug="montpellier" />} />
      <Route path="/petites-missions/grenoble" element={<MissionsCityPage citySlug="grenoble" />} />
      <Route path="/petites-missions/bordeaux" element={<MissionsCityPage citySlug="bordeaux" />} />
      <Route path="/petites-missions/:id" element={<SmallMissionDetail />} />
      <Route path="/questions" element={<PublicShellRoute><QuestionsHub /></PublicShellRoute>} />
      <Route path="/sorties" element={<PublicShellRoute><Sorties /></PublicShellRoute>} />
      <Route path="/sorties/proposer" element={<ProtectedRoute><SortieCreate /></ProtectedRoute>} />
      <Route path="/publier" element={<ProtectedRoute><AppLayout><Publier /></AppLayout></ProtectedRoute>} />
      <Route path="/sorties/alertes" element={<PublicShellRoute><SortiesAlertes /></PublicShellRoute>} />
      <Route path="/sorties/:slug" element={<PublicShellRoute><SortieDetail /></PublicShellRoute>} />
      <Route path="/questions/nouvelle" element={<RedirectAskQuestion />} />
      <Route path="/questions/:id" element={<PublicShellRoute><QuestionDetail /></PublicShellRoute>} />
      <Route path="/profil/:id" element={<RedirectProfil />} />
      <Route path="/proprietaires/:id" element={<RedirectProprietaire />} />
      <Route path="/annonces" element={<PublicListings />}/>
      <Route path="/annonces/international" element={<PublicShellRoute><InternationalListings /></PublicShellRoute>} />
      <Route path="/annonces/demo/:slug" element={<DemoSitDetail />} />
      <Route path="/annonces/:id" element={<PublicSitDetail />} />
      <Route path="/gardiens/:id" element={<PublicSitterProfile />} />
      <Route path="/onboarding/affinity" element={<ProtectedRoute><OnboardingAffinity /></ProtectedRoute>} />
      <Route path="/bienvenue" element={<ArrivalRoutes g={ProtectedRoute} />} />
      <Route path="/arrivee/*" element={<ArrivalRoutes g={ProtectedRoute} />} />

      <Route path="/projets" element={<PublicShellRoute><ProjetsListing /></PublicShellRoute>} />
      <Route path="/projets/publier" element={<ProtectedRoute><CreateProjet /></ProtectedRoute>} />

      <Route path="/projets/:slug" element={<PublicShellRoute><ProjetDetail /></PublicShellRoute>} />
      <Route path="/associations" element={<PublicShellRoute><AssociationsListing /></PublicShellRoute>} />
      <Route path="/ressources" element={<PublicShellRoute><Ressources /></PublicShellRoute>} />
      <Route path="/grades" element={<PublicShellRoute><GradesGuardiens /></PublicShellRoute>} />
      <Route path="/associations/:slug" element={<PublicShellRoute><AssociationDetail /></PublicShellRoute>} />
      <Route element={<AdminLayout />}>
        <Route path="/admin/build-info" element={<BuildInfo />} />
        <Route path="/admin/prerender" element={<AdminPrerender />} />
        <Route path="/admin" element={<AdminOverview />} />
        <Route path="/admin/audit" element={<AdminAudit />} />
        <Route path="/admin/demandes-suppression" element={<AdminDeletionRequests />} />
        <Route path="/admin/subscriptions" element={<AdminSubscriptions />} />
        <Route path="/admin/users" element={<AdminUsers />} />
        <Route path="/admin/listings" element={<AdminListings />} />
        <Route path="/admin/sits-management" element={<AdminSitsManagement />} />
        <Route path="/admin/reviews" element={<AdminReviews />} />
        <Route path="/admin/review-disputes" element={<AdminReviewDisputes />} />
        <Route path="/admin/reports" element={<AdminReports />} />
        <Route path="/admin/verifications" element={<AdminVerifications />} />
        <Route path="/admin/associations" element={<AdminAssociations />} />
        <Route path="/admin/emails" element={<AdminEmailHealth />} />
        <Route path="/admin/emails-transactionnels" element={<AdminEmails />} />
        <Route path="/admin/alma" element={<AdminAlma />} />
        <Route path="/admin/affinity" element={<AdminAffinity />} />
        <Route path="/admin/experiences" element={<AdminExperienceVerification />} />
        <Route path="/admin/articles" element={<AdminArticles />} />
        <Route path="/admin/articles/:id" element={<ArticleEditor />} />
        <Route path="/admin/city-pages" element={<AdminCityPages />} />
        <Route path="/admin/guides" element={<AdminGuides />} />
        <Route path="/admin/analysis-requests" element={<AdminAnalysisRequests />} />
        <Route path="/admin/departments" element={<AdminDepartments />} />
        <Route path="/admin/breeds" element={<AdminBreeds />} />
        <Route path="/admin/articles-longue-traine" element={<AdminLongTailArticles />} />

        <Route path="/admin/faq" element={<AdminFAQ />} />
        <Route path="/admin/small-missions" element={<AdminSmallMissions />} />
        <Route path="/admin/sorties" element={<AdminOutings />} />
        <Route path="/admin/balades" element={<AdminWalks />} />
        <Route path="/admin/legal" element={<AdminLegal />} />
        <Route path="/admin/settings" element={<AdminSettings />} />
        <Route path="/admin/contact-messages" element={<AdminContactMessages />} />
        <Route path="/admin/traffic" element={<AdminTraffic />} />
        <Route path="/admin/lifecycle" element={<Navigate to="/admin/nurturing" replace />} />
        <Route path="/admin/pilotage-entraide" element={<AdminMutualAidPilot />} />
        <Route path="/admin/hero-weights" element={<AdminHeroWeights />} />
        <Route path="/admin/skills" element={<AdminSkills />} />
        <Route path="/admin/envois-groupes" element={<AdminMassEmails />} />
        <Route path="/admin/envois-groupes/stats" element={<AdminMassEmailsStats />} />
        <Route path="/admin/nurturing" element={<AdminNurturing />} />
        <Route path="/admin/messages" element={<AdminMessages />} />
        <Route path="/admin/errors" element={<AdminErrors />} />
        <Route path="/admin/diagnostics" element={<AdminDiagnostics />} />
      </Route>
      {/* App routes */}
      <Route path="/dashboard" element={<DashboardRouteShell />} />
      {/* /search et /recherche-gardiens sont publics (consultables sans connexion, vague 40) */}
      <Route path="/search" element={<PublicShellRoute><SearchPage /></PublicShellRoute>} />
      <Route path="/recherche" element={<PublicShellRoute><SearchPage /></PublicShellRoute>} />
      <Route path="/recherche-gardiens" element={<PublicShellRoute><SearchOwner /></PublicShellRoute>} />
      <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        <Route path="/profile" element={<Profile />} />

        <Route path="/messages" element={<Messages />} />
        <Route path="/messages/:conversationId" element={<Messages />} />
        <Route path="/appel/:callId" element={<VideoCall />} />

        <Route path="/sits" element={<Sits />} />
        <Route path="/mes-candidatures" element={<MesCandidatures />} />
        <Route path="/candidatures/:id" element={<ApplicationDetail />} />

        <Route path="/sits/create" element={<CreateSit />} />
        <Route path="/sits/:id" element={<SitDetail />} />
        <Route path="/sits/:id/edit" element={<EditSit />} />
        <Route path="/sits/:id/raconter" element={<SitStory />} />
        <Route path="/propositions/:id" element={<SitProposal />} />
        <Route path="/review/:sitId" element={<LeaveReview />} />
        <Route path="/mes-avis" element={<MesAvis />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/house-guide/:propertyId" element={<HouseGuide />} />
        <Route path="/owner-profile" element={<OwnerProfile />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/mon-abonnement" element={<MySubscription />} />
        <Route path="/favoris" element={<Favorites />} />
        <Route path="/mon-secteur" element={<MonSecteur />} />
        <Route path="/recompenses" element={<Recompenses />} />
      </Route>
      <Route path="/planche-badges" element={<PlancheBadges />} />
      {import.meta.env.DEV && (
        <>
          <Route path="/test/badges-long-labels" element={<TestBadgesLongLabels />} />
          <Route path="/test/hero-gallery" element={<TestHeroGallery />} />
          <Route path="/test/hero-distribution" element={<TestHeroDistribution />} />
          <Route path="/test/error-boundary" element={<TestErrorBoundary />} />
          <Route path="/test/empty-states" element={<TestEmptyStates />} />
          <Route path="/dev/preview/ongoing-sit-hero" element={<PreviewOngoingSitHero />} />
          <Route path="/dev/preview/mission-cards" element={<PreviewMissionCards />} />
          <Route path="/dev/preview/cockpits" element={<PreviewCockpits />} />
        </>
      )}
      <Route path="/unsubscribe" element={<Unsubscribe />} />
      <Route path="/go" element={<EmailClickRedirect />} />
      <Route path="/acces" element={<EmailDeepLink />} />
      <Route path="/candidature/reponse" element={<ApplicationQuickAction />} />
      <Route path="/entraide" element={<RedirectEntraide />} />
      <Route path="/entraide/je-peux" element={<MissionQuickCanHelp />} />
      <Route path="/entraide/choisir" element={<MissionChooseHelper />} />
      <Route path="/ma-ligne" element={<MaLigne />} />
      <Route path="/ma-ligne/:token" element={<MaLigne />} />
      <Route path="/ma-periode" element={<MaPeriode />} />
      <Route path="/ma-periode/:token" element={<MaPeriode />} />
      <Route path="/annonce-noel/:token" element={<AnnonceNoel />} />

      <Route path="/email-preferences" element={<EmailPreferences />} />
      {/* Compatibilité: les emails déjà envoyés contiennent /preferences-email (chemin inversé). */}
      <Route path="/preferences-email" element={<Navigate to="/email-preferences" replace />} />
      <Route path="/parrainage" element={<ParrainageRoute />} />
      <Route path="/devenir-home-sitter" element={<RedirectDevenirHomeSitter />} />
      <Route path="*" element={<NotFound />} />

    </Routes>
  </Suspense>
  );
};

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <>
          <AuthProvider>
            <MemberOnly>
              <Suspense fallback={null}>
                <PwaInstallTracking />
              </Suspense>
            </MemberOnly>
            <SkipToContent />
            <Suspense fallback={null}>
              <Toaster />
              <Sonner />
            </Suspense>
            <BrowserRouter>
              <ScrollToTop />
              <ScrollLockGuard />
              <RefCapture />
              <EspaceParamSwitch />
              <LangUrlSync />
              <OfflineBanner />
              {PreviewDiagnosticBanner && (
                <Suspense fallback={null}>
                  <PreviewDiagnosticBanner />
                </Suspense>
              )}
              <MemberOnly>
                <Suspense fallback={null}>
                  <DuplicateAccountGuard />
                </Suspense>
                <LegalReacceptMount />
              </MemberOnly>
              <ChromeVisibilityProvider>
                <AppRoutes />
                {/* Barre de navigation basse montée une seule fois, pour toutes
                    les routes, y compris celles hors coquille applicative. */}
                <AppShellOnly>
                  <Suspense fallback={null}>
                    <GlobalBottomNav />
                  </Suspense>
                </AppShellOnly>
              </ChromeVisibilityProvider>
              <AfterFirstPaint>
                <Suspense fallback={null}>
                  {/* Traceurs, bandeau de consentement (lot C1 : GA4 après accord seulement), mesure de vitesse. */}
                  <AfterPaintExtras />
                </Suspense>
              </AfterFirstPaint>
            </BrowserRouter>
          </AuthProvider>
        </>
      </ThemeProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
