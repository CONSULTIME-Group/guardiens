import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { a as useLocation$1, c as useSearchParams, i as Outlet$1, o as useNavigate$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as lazyWithRetry } from "./lazyWithRetry-B5uZHtWX.mjs";
import { t as ChevronRight } from "../_libs/lucide-react34.mjs";
import { t as House } from "../_libs/lucide-react84.mjs";
import { n as AppTopBar, t as AppShellProvider } from "./AppTopBar-Bn0yVFum.mjs";
import { t as prefetchMemberSearch } from "./bootSchedule-CmmYdXCF.mjs";
import { r as useFeatureFlag, t as getFlag } from "./useFeatureFlag-DL25ql65.mjs";
import { a as buildGoogleReviewWhisper, t as AlmaProvider, u as useAlma } from "./AlmaContext-3ziw3f-P.mjs";
import { i as googleReviewDoneKey, n as GOOGLE_REVIEW_PANEL_MESSAGE, r as GOOGLE_REVIEW_PEEK, t as GOOGLE_REVIEW_NOTIFICATION_TYPE } from "./googleReview-Bxs5RQE-.mjs";
import { t as afterIdle } from "./weatherCache-Cau8pem8.mjs";
import { r as isArrivalV2Account } from "./arrivalFlag-BLIb7mBX.mjs";
import { n as useChromeVisibility } from "./ChromeVisibility-CwQs55Sr.mjs";
import { n as Sidebar } from "./Navigation-DzbujD5T.mjs";
import { r as isMessagesFullHeight, t as MESSAGES_FULL_HEIGHT_RE } from "./messagesInbox-DDXH2_KB.mjs";
import { t as useArrivalV2Account } from "./useArrivalV2Account-CvTQ1mAm.mjs";
import { i as isGateOpenProfileFocus, n as isAffinityOnboardingSnoozed, o as useAffinityOnboardingStatus, r as isGateAlwaysOpenPath } from "./onboardingGateRules-BNUoTaKK.mjs";
import { a as rememberPublishIntent, r as isPublishPath } from "./postOnboardingIntent-DXCAwzu7.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AppLayout-DxqRqrMK.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Mapping des segments d'URL vers des labels lisibles.
*/
var SEGMENT_LABELS = {
	dashboard: "Accueil",
	"mon-abonnement": "Mon accès",
	annonces: "Annonces",
	sits: "Mes annonces",
	create: "Nouvelle annonce",
	edit: "Modifier",
	raconter: "La journée",
	messages: "Messages",
	notifications: "Notifications",
	"petites-missions": "Conseils & coups de main",
	creer: "Créer",
	"gardien-urgence": "Gardien d'urgence",
	actualites: "Le journal",
	guides: "Guides",
	tarifs: "Tarifs",
	faq: "FAQ",
	contact: "Contact",
	recherche: "Recherche",
	"recherche-gardiens": "Recherche gardiens",
	search: "Recherche",
	"house-sitting": "House-sitting",
	departement: "Département",
	gardiens: "Gardien",
	"owner-profile": "Profil propriétaire",
	profile: "Mon profil",
	favoris: "Mes favoris",
	"mes-avis": "Mes avis",
	settings: "Paramètres",
	recompenses: "Centre de récompenses",
	"house-guide": "Guide de la maison",
	review: "Laisser un avis",
	inscription: "Inscription",
	"mon-espace": "Mon espace pro",
	associations: "Associations"
};
var UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
var HIDDEN_ROUTES = [
	"/",
	"/login",
	"/inscription"
];
/** Pages qui portent leur propre fil d'Ariane, avec des libellés lisibles. */
var HIDDEN_PATTERNS = [/^\/guides\/[^/]+\/balades\/[^/]+\/?$/, MESSAGES_FULL_HEIGHT_RE];
var Breadcrumbs = () => {
	const { pathname } = useLocation$1();
	if (HIDDEN_ROUTES.includes(pathname) || HIDDEN_PATTERNS.some((re) => re.test(pathname))) return null;
	const segments = pathname.split("/").filter(Boolean);
	if (segments.length < 2) return null;
	const crumbs = segments.map((seg, i) => {
		const path = "/" + segments.slice(0, i + 1).join("/");
		const isUuid = UUID_RE.test(seg);
		return {
			path,
			label: SEGMENT_LABELS[seg] || (isUuid ? "Détail" : decodeURIComponent(seg).replace(/-/g, " ")),
			isLast: i === segments.length - 1
		};
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
		"aria-label": "Fil d'Ariane",
		className: "hidden md:flex items-center gap-1 text-xs text-muted-foreground px-4 py-2 overflow-x-auto",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/",
			className: "hover:text-foreground transition-colors shrink-0",
			"aria-label": "Accueil",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(House, { className: "h-3.5 w-3.5" })
		}), crumbs.map(({ path, label, isLast }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "flex items-center gap-1 shrink-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-3 w-3" }), isLast ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-foreground font-medium truncate max-w-[180px]",
				"aria-current": "page",
				children: label
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: path,
				className: "hover:text-foreground transition-colors truncate max-w-[140px]",
				children: label
			})]
		}, path))]
	});
};
/**
* Lot ALMA3 (10/11/2026) : Alma invite à donner son avis sur Google.
*
* Composant invisible monté avec le dock. Sur l'accueil seulement (/dashboard),
* pour un membre qui a reçu l'invitation dans la cloche (notification
* google_review_invite : membres qui ont utilisé Guardiens, sans tri par
* satisfaction), une seule fois par membre et par navigateur
* (localStorage alma_google_review_shown:{membre}, posé quand le murmure
* est affiché). Aucune lecture pour un membre qui l'a déjà vu.
*/
var TYPE = "community_google_review";
function alreadyShown(userId) {
	try {
		return window.localStorage.getItem(googleReviewDoneKey(userId)) === "1";
	} catch {
		return true;
	}
}
function AlmaGoogleReviewWhisper() {
	const { user, activeRole } = useAuth();
	const { queueWhisper, canEmit, currentWhisper } = useAlma();
	const { pathname } = useLocation$1();
	const userId = user?.id ?? null;
	const queuedRef = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		if (!userId || queuedRef.current) return;
		if (pathname !== "/dashboard") return;
		if (alreadyShown(userId)) return;
		if (!canEmit(TYPE)) return;
		let cancelled = false;
		(async () => {
			const { data, error } = await supabase.from("notifications").select("id").eq("user_id", userId).eq("type", GOOGLE_REVIEW_NOTIFICATION_TYPE).limit(1);
			if (cancelled || error || !data || data.length === 0 || queuedRef.current) return;
			const { data: popupSeen } = await supabase.from("google_review_prompts").select("user_id").eq("user_id", userId).maybeSingle();
			if (cancelled || popupSeen || queuedRef.current) return;
			queuedRef.current = true;
			queueWhisper(buildGoogleReviewWhisper({
				audience: activeRole === "owner" ? "owner" : "sitter",
				surface: activeRole === "owner" ? "owner_dashboard" : "sitter_dashboard",
				peek: GOOGLE_REVIEW_PEEK,
				panelMessage: GOOGLE_REVIEW_PANEL_MESSAGE
			}));
		})();
		return () => {
			cancelled = true;
		};
	}, [
		userId,
		pathname,
		activeRole,
		canEmit,
		queueWhisper
	]);
	(0, import_react.useEffect)(() => {
		if (!userId || currentWhisper?.type !== TYPE) return;
		try {
			window.localStorage.setItem(googleReviewDoneKey(userId), "1");
		} catch {}
	}, [userId, currentWhisper?.type]);
	return null;
}
/**
* Garde-fou global : redirige l'utilisateur connecté vers /onboarding/affinity
* tant que le flag `mandatory_affinity_onboarding` est ON et qu'il lui manque
* un des champs requis.
*
* Monté à l'intérieur d'AppLayout : ne touche pas les pages publiques
* (Landing, /gardiens/:id, /annonces/:id, /login, /inscription…)
* qui utilisent d'autres layouts. Pas de boucle : ignore la route
* /onboarding/affinity elle-même.
*/
/**
* Lot ONB3 (25/11/2026) : un compte à double rôle va vers l'écran du jeu qui
* manque. Gardien incomplet : G2 (`/arrivee/garder`). Gardien complet et
* propriétaire incomplet : P3 (`/arrivee/affinites`). Avant, il partait
* toujours vers G2 ; G2 et G3 n'écrivent que sitter_profiles, le jeu
* propriétaire restait vide et la porte le renvoyait vers G2 sans fin
* (11 comptes inscrits depuis le 01/11, un membre a terminé G3 17 fois).
* `r` est déjà encodé.
*/
function gateArrivalTarget(s, r) {
	if (!s.needsSitter && s.needsOwner) return `/arrivee/affinites?redirect=${r}`;
	return `/arrivee/garder?flow=sitter&next=${r}`;
}
var OnboardingGate = () => {
	const { user, loading } = useAuth();
	const location = useLocation$1();
	const navigate = useNavigate$1();
	const { enabled, appliesSince, loading: flagLoading } = useFeatureFlag("mandatory_affinity_onboarding");
	const status = useAffinityOnboardingStatus();
	(0, import_react.useEffect)(() => {
		if (!user || location.pathname.startsWith("/arrivee/")) return;
		try {
			const pending = localStorage.getItem("guardiens_arrival_n1_pending");
			if (pending && matchMedia("(display-mode: standalone)").matches) navigate(pending, { replace: true });
		} catch {}
	}, [
		user,
		location.pathname,
		navigate
	]);
	(0, import_react.useEffect)(() => {
		if (loading || flagLoading || status.loading) return;
		if (!user || !enabled || !status.needsOnboarding) return;
		if (!appliesSince) return;
		if (!status.profileCreatedAt) return;
		if (new Date(status.profileCreatedAt).getTime() < new Date(appliesSince).getTime()) return;
		const path = location.pathname;
		if (isGateAlwaysOpenPath(path) || isPublishPath(path)) return;
		if (isGateOpenProfileFocus(path, location.search)) return;
		if (isAffinityOnboardingSnoozed()) return;
		const redirect = `${location.pathname}${location.search}${location.hash}`;
		rememberPublishIntent(redirect);
		const fallback = `/onboarding/affinity?redirect=${encodeURIComponent(redirect)}`;
		let cancelled = false;
		getFlag("arrival_v2").then((arrival) => {
			if (cancelled) return;
			if (!isArrivalV2Account(arrival, status.profileCreatedAt)) {
				navigate(fallback, { replace: true });
				return;
			}
			const r = encodeURIComponent(redirect);
			if (user.role === "owner") {
				navigate(status.needsPostal ? `/arrivee/vous?next=${r}` : `/arrivee/affinites?redirect=${r}`, { replace: true });
				return;
			}
			const flow = status.needsSitter || status.needsOwner ? "sitter" : "entraide";
			navigate(status.needsPostal ? `/arrivee/vous?flow=${flow}&next=${r}` : gateArrivalTarget(status, r), { replace: true });
		});
		return () => {
			cancelled = true;
		};
	}, [
		loading,
		flagLoading,
		status.loading,
		status.needsOnboarding,
		status.needsPostal,
		status.needsSitter,
		status.needsOwner,
		status.profileCreatedAt,
		user,
		enabled,
		appliesSince,
		location,
		navigate
	]);
	return null;
};
/**
* Met à jour `profiles.last_seen_at` toutes les 60 s tant que la fenêtre est visible.
* À utiliser une seule fois (dans AppLayout par ex.).
*/
var usePresenceHeartbeat = () => {
	const { user } = useAuth();
	(0, import_react.useEffect)(() => {
		if (!user) return;
		const ping = async () => {
			if (document.visibilityState !== "visible") return;
			try {
				await supabase.rpc("mark_user_seen");
			} catch {}
		};
		ping();
		const interval = setInterval(ping, 6e4);
		const onVis = () => {
			if (document.visibilityState === "visible") ping();
		};
		document.addEventListener("visibilitychange", onVis);
		return () => {
			clearInterval(interval);
			document.removeEventListener("visibilitychange", onVis);
		};
	}, [user]);
};
var AlmaDock = lazyWithRetry(() => import("./AlmaDock-iFKd7iTd.mjs").then((m) => ({ default: m.AlmaDock })));
var OnboardingModal = lazyWithRetry(() => import("./OnboardingModal-DUZAE19_.mjs"));
var InstallAppWelcome = lazyWithRetry(() => import("./InstallAppWelcome-BYhk0BMq.mjs"));
var GoogleReviewPopup = lazyWithRetry(() => import("./GoogleReviewPopup-CmsnjHzv.mjs"));
var KeysWelcome = lazyWithRetry(() => import("./KeysWelcome-CnqDUe_G.mjs"));
/**
* Zone principale du shell. Quand un ecran plein cadre (fil de messagerie)
* demande le retrait de la barre basse, on supprime aussi la reserve d'espace
* qui lui etait destinee, en ne gardant que la zone sure du materiel.
*/
var ShellMain = ({ children }) => {
	const { bottomNavHidden, topBarHidden } = useChromeVisibility();
	const fullHeight = isMessagesFullHeight(useLocation$1().pathname);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		id: "main-content",
		role: "main",
		className: `flex-1 min-w-0 overflow-x-clip ${bottomNavHidden ? "pb-[env(safe-area-inset-bottom)] md:pb-0" : fullHeight ? "md:pb-0" : "md:pb-24"}`,
		children: [!topBarHidden && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppTopBar, {}), children]
	});
};
var AppLayout = ({ children }) => {
	const { user, refreshProfile, activeRole } = useAuth();
	usePresenceHeartbeat();
	const [searchParams, setSearchParams] = useSearchParams();
	const location = useLocation$1();
	const [dismissed, setDismissed] = (0, import_react.useState)(false);
	const [idleReady, setIdleReady] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		let alive = true;
		afterIdle(2e3).then(() => {
			if (alive) setIdleReady(true);
		});
		return () => {
			alive = false;
		};
	}, []);
	(0, import_react.useEffect)(() => {
		if (!user?.id || !activeRole) return;
		prefetchMemberSearch(location.pathname, activeRole === "sitter" ? "sitter" : "owner");
	}, [user?.id, activeRole]);
	const [mobileHeader, setMobileHeader] = (0, import_react.useState)(() => typeof window !== "undefined" && typeof window.matchMedia === "function" ? window.matchMedia("(max-width: 767.98px)").matches : false);
	(0, import_react.useLayoutEffect)(() => {
		if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
		const query = window.matchMedia("(max-width: 767.98px)");
		const update = () => setMobileHeader(query.matches);
		update();
		query.addEventListener("change", update);
		return () => query.removeEventListener("change", update);
	}, []);
	const isTour = searchParams.get("tour") === "true";
	const needsMinimal = user && !user.onboardingMinimalCompleted;
	const needsOnboarding = user && !user.onboardingCompleted && !user.onboardingDismissedAt;
	const isSitCreateTunnel = location.pathname.startsWith("/sits/create");
	const arrivalV2 = useArrivalV2Account(user?.id);
	const isArrivalPath = location.pathname.startsWith("/bienvenue") || location.pathname.startsWith("/arrivee/");
	const showOnboarding = !dismissed && !isSitCreateTunnel && arrivalV2.ready && !arrivalV2.isV2 && !isArrivalPath && (isTour || needsMinimal || needsOnboarding);
	const [onboardingMounted, setOnboardingMounted] = (0, import_react.useState)(false);
	(0, import_react.useLayoutEffect)(() => {
		if (showOnboarding) setOnboardingMounted(true);
	}, [showOnboarding]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppShellProvider, {
		value: true,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlmaProvider, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OnboardingGate, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex min-h-screen bg-background",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sidebar, { showHeaderBells: !mobileHeader }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ShellMain, { children: [
					idleReady && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
						fallback: null,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InstallAppWelcome, { paused: !!showOnboarding }, user?.id ?? "signed-out")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "hidden md:block",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Breadcrumbs, {})
					}),
					children ?? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet$1, {})
				] }),
				onboardingMounted && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
					fallback: null,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OnboardingModal, {
						open: !!showOnboarding,
						onClose: () => {
							setDismissed(true);
							setSearchParams({});
							Promise.resolve(refreshProfile()).catch(() => {});
						},
						onMinimalComplete: () => {
							Promise.resolve(refreshProfile()).catch(() => {});
						}
					})
				}),
				idleReady && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_react.Suspense, {
					fallback: null,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaDock, {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaGoogleReviewWhisper, {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoogleReviewPopup, { paused: !!showOnboarding }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeysWelcome, { paused: !!showOnboarding })
					]
				})
			]
		})] })
	});
};
//#endregion
export { AppLayout };
