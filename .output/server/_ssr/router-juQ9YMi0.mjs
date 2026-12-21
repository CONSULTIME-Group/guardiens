import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { a as readHead, i as readClientDehydratedState, r as markHydrationDone, t as getSsrStore } from "./sink-OAbZut0p.mjs";
import { c as useRouter, n as Outlet } from "../_libs/@tanstack/react-router~server-CubwBCh8~router-juQ9YMi0~_villeSlug-BlAlffy1~stats-Nymi~cgeir9gd+[...].mjs";
import { a as createFileRoute, i as lazyRouteComponent, n as HeadContent, o as createRootRouteWithContext, r as createRouter, t as Scripts } from "../_libs/@tanstack/react-router~router-juQ9YMi0+[...].mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { a as useLocation$1, c as useSearchParams } from "./router-compat-DEGK96FF.mjs";
import { i as supabase, r as installStorageFallback } from "./client-Bv9QVBNY.mjs";
import { n as applyLook } from "./lookPreview-BVTqDLEb.mjs";
import { a as loadLanguage, n as SUPPORTED_LANGS, o as useTranslation, t as LANG_STORAGE_KEY } from "./react-DN1aXhBb.mjs";
import { a as registerAppQueryClient } from "./appQueryClient-4f2i5rmK.mjs";
import { r as initConsent } from "./cookieConsent-B_6Kwywx.mjs";
import { n as QueryClientProvider } from "../_libs/tanstack__react-query2.mjs";
import { n as hydrate } from "../_libs/tanstack__query-core3.mjs";
import { t as QueryClient } from "../_libs/tanstack__query-core5.mjs";
import { m as useAuth, t as AuthProvider } from "./AuthContext-DiC29hUm.mjs";
import { n as reloadOnceForStaleChunk } from "./staleChunk-BYtTq_5m.mjs";
import { t as lazyWithRetry } from "./lazyWithRetry-B5uZHtWX.mjs";
import { o as applySeasonDressing } from "./seasonDressing-B0pn6uBm.mjs";
import { n as applySeasonalFavicon } from "./BrandWordmark-EL25SVuh.mjs";
import { t as WifiOff } from "../_libs/lucide-react164.mjs";
import { n as prefetchRouteChunk, r as runAfterFirstPaint } from "./bootSchedule-CmmYdXCF.mjs";
import { n as installGlobalErrorLogger, r as reportError } from "./errorLogger-Da5MGSie.mjs";
import { t as installGlobalErrorHandlers } from "./logger-Yp1Jdho3.mjs";
import { i as initPwaInstall } from "./pwa-install-CRaQ23e4.mjs";
import { t as ChromeVisibilityProvider } from "./ChromeVisibility-CwQs55Sr.mjs";
import { i as reacceptCheckDue } from "./legalVersions-Cy4tGIvB.mjs";
import { t as ThemeProvider } from "./ThemeContext-DxC87_Po.mjs";
import { t as ErrorBoundary } from "./ErrorBoundary-VIOYTXQ4.mjs";
import { Jn as Sonner, Mt as GlobalBottomNav, Ot as FallbackSpinner, Tn as PwaInstallTracking, Wt as MemberOnly, Y as AppShellOnly, dr as optionalLazy, or as Toaster, rn as NotFound, ur as import_react$1, xt as DuplicateAccountGuard } from "./route-kit-CcUWchpE.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/router-juQ9YMi0.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var styles_default = "/assets/styles-BT4j2jBw.css";
/**
* Garde anti crash « Node.removeChild: The node to be removed is not a child
* of this node ».
*
* Cause : les traducteurs intégrés au navigateur (Firefox, Chrome, extensions)
* remplacent les noeuds texte de la page. React garde une référence vers les
* anciens noeuds ; au démontage il tente de les retirer d'un parent qui ne les
* contient plus, l'exception remonte jusqu'à l'ErrorBoundary et l'écran passe
* en page d'erreur alors que le contenu est correct.
*
* Correctif retenu : rendre `removeChild` et `insertBefore` tolérants quand
* l'invariant est déjà rompu, exactement comme le fait la parade officielle
* documentée par l'équipe React. On ne modifie rien d'autre : tout appel
* cohérent garde le comportement natif.
*/
function installDomTranslationGuard() {
	if (typeof Node === "undefined" || typeof window === "undefined") return;
	const w = window;
	if (w.__domTranslationGuard) return;
	w.__domTranslationGuard = true;
	const originalRemoveChild = Node.prototype.removeChild;
	Node.prototype.removeChild = function(child) {
		if (child.parentNode !== this) return child;
		return originalRemoveChild.call(this, child);
	};
	const originalInsertBefore = Node.prototype.insertBefore;
	Node.prototype.insertBefore = function(newNode, referenceNode) {
		if (referenceNode && referenceNode.parentNode !== this) return this.appendChild(newNode);
		return originalInsertBefore.call(this, newNode, referenceNode);
	};
}
function guardRealtimeConnect(client) {
	const rt = client?.realtime;
	if (!rt || typeof rt.connect !== "function" || rt.__guardiensGuarded) return false;
	const original = rt.connect.bind(rt);
	rt.connect = (...args) => {
		try {
			return original(...args);
		} catch (error) {
			console.warn("[realtime] connexion impossible, la page continue sans temps réel", error);
			return;
		}
	};
	rt.__guardiensGuarded = true;
	return true;
}
/**
* Demarrage cote navigateur, repris de l'ancien src/main.tsx (migration TanStack Start).
* Appele une fois, avant le premier rendu React, depuis src/routes/__root.tsx.
* Rien ne s'execute cote serveur.
*/
var LATE_META_PATH = /^\/(gardiens|projets|departement|house-sitting|petites-missions|races|associations|guides|annonces|actualites)(\/|$)/;
var booted = false;
function runClientBoot() {
	if (typeof window === "undefined" || booted) return;
	booted = true;
	installDomTranslationGuard();
	installStorageFallback();
	guardRealtimeConnect(supabase);
	initPwaInstall();
	try {
		applySeasonDressing();
		applyLook();
	} catch {}
	try {
		applySeasonalFavicon();
	} catch {}
	prefetchRouteChunk(window.location.pathname);
	try {
		const ls = localStorage;
		if (!/^(ERROR|WARN|SILENT)$/i.test(ls.getItem("loglevel") || "")) ls.setItem("loglevel", "ERROR");
		ls.removeItem("debug");
	} catch {}
	if (LATE_META_PATH.test(window.location.pathname)) {
		window.prerenderMetaPending = true;
		window.prerenderReady = false;
	}
	const markPrerenderReady = () => {
		if (window.location.pathname.startsWith("/annonces")) return;
		if (window.prerenderMetaPending) return;
		window.prerenderReady = true;
	};
	setTimeout(markPrerenderReady, 1e4);
	installGlobalErrorHandlers();
	installGlobalErrorLogger();
	window.addEventListener("vite:preloadError", (e) => {
		if (reloadOnceForStaleChunk()) e.preventDefault();
	});
	initConsent();
}
function reportLovableError(error, context = {}) {
	if (typeof window === "undefined") return;
	window.__lovableEvents?.captureException?.(error, {
		source: "react_error_boundary",
		route: window.location.pathname,
		...context
	}, {
		mechanism: "react_error_boundary",
		handled: false,
		severity: "error"
	});
	const stack = error instanceof Error ? error.stack : void 0;
	window.__lovableReportRuntimeError?.({
		message: describeThrown(error),
		...stack !== void 0 && { stack },
		filename: window.location.pathname
	});
}
var MAX_SERIALIZED_LENGTH = 2e3;
function describeThrown(error) {
	if (error instanceof Response) return `Response ${error.status}${error.url ? ` at ${error.url}` : ""}`;
	if (error instanceof Error) return error.message;
	if (typeof error === "string") return error;
	const { message } = error ?? {};
	if (typeof message === "string" && message.length > 0) return message;
	try {
		return JSON.stringify(error)?.slice(0, MAX_SERIALIZED_LENGTH) ?? String(error);
	} catch {
		return String(error);
	}
}
var SkipToContent = () => {
	const { t } = useTranslation();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
		href: "#main-content",
		className: "fixed -top-14 left-2 z-[9999] inline-flex min-h-11 min-w-11 items-center px-4 py-2 rounded-md bg-primary text-primary-foreground outline-none ring-2 ring-ring focus:top-2",
		children: t("a11y.skip_to_content")
	});
};
var OfflineBanner = () => {
	const { t } = useTranslation();
	const [offline, setOffline] = (0, import_react.useState)(typeof navigator !== "undefined" && navigator.onLine === false);
	(0, import_react.useEffect)(() => {
		const goOffline = () => setOffline(true);
		const goOnline = () => setOffline(false);
		window.addEventListener("offline", goOffline);
		window.addEventListener("online", goOnline);
		return () => {
			window.removeEventListener("offline", goOffline);
			window.removeEventListener("online", goOnline);
		};
	}, []);
	if (!offline) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		role: "alert",
		className: "fixed top-0 inset-x-0 z-[9999] flex items-center justify-center gap-2 bg-destructive text-destructive-foreground text-sm py-2 px-4 animate-in slide-in-from-top",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WifiOff, { className: "h-4 w-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("a11y.offline") })]
	});
};
/**
* Scroll handling sur changement de route :
* - PUSH / REPLACE : scroll en haut (nouvelle page).
* - POP (back navigateur) : on laisse le navigateur restaurer la position.
* Évite le flash désagréable « tout en haut » lorsque l'utilisateur revient en arrière.
*/
var ScrollToTop = () => {
	const { pathname } = useLocation$1();
	const popRef = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		const onPop = () => {
			popRef.current = true;
		};
		window.addEventListener("popstate", onPop);
		return () => window.removeEventListener("popstate", onPop);
	}, []);
	(0, import_react.useEffect)(() => {
		if (popRef.current) {
			popRef.current = false;
			return;
		}
		window.scrollTo({
			top: 0,
			left: 0,
			behavior: "instant"
		});
	}, [pathname]);
	return null;
};
/**
* Filet de sécurité contre les verrous de défilement orphelins.
*
* Radix pose `data-scroll-locked` et `overflow: hidden` sur le body à
* l'ouverture d'une couche (dialogue, menu, popover) et ne les retire qu'à
* la fermeture. Une couche démontée alors qu'elle est encore ouverte laisse
* donc le body verrouillé jusqu'au rechargement de la page.
*
* À chaque changement de chemin, on vérifie qu'aucune couche n'est ouverte,
* et si c'est bien le cas on libère le body. Cela rend le symptôme
* impossible, y compris pour les couches non identifiées.
*/
var OPEN_LAYER_SELECTOR = [
	"[data-state=\"open\"][role=\"dialog\"]",
	"[role=\"alertdialog\"]",
	"[data-radix-popper-content-wrapper]"
].join(",");
var releaseScrollLockIfIdle = () => {
	if (typeof document === "undefined") return false;
	if (document.querySelector(OPEN_LAYER_SELECTOR)) return false;
	const body = document.body;
	if (!body) return false;
	body.removeAttribute("data-scroll-locked");
	body.style.removeProperty("pointer-events");
	body.style.removeProperty("overflow");
	return true;
};
var ScrollLockGuard = () => {
	const { pathname } = useLocation$1();
	(0, import_react.useEffect)(() => {
		releaseScrollLockIfIdle();
	}, [pathname]);
	return null;
};
/**
* Capture globale du paramètre ?ref= de parrainage.
* À chaque changement d'URL, si un code est présent et qu'aucune valeur
* n'est déjà stockée, on l'écrit dans sessionStorage pour que l'inscription
* par email ou Google puisse le rattacher, quelle que soit la page d'entrée.
* Pas de rendu, pas d'appel réseau.
*/
function RefCapture() {
	const location = useLocation$1();
	(0, import_react.useEffect)(() => {
		try {
			const ref = new URLSearchParams(location.search).get("ref");
			if (!ref) return;
			if (sessionStorage.getItem("guardiens_ref")) return;
			sessionStorage.setItem("guardiens_ref", ref);
		} catch {}
	}, [location.search]);
	return null;
}
/**
* Choix de langue explicite de l'utilisateur.
*
* L'URL reste la source de vérité au rendu (`?lang=xx`), mais le choix
* explicite est mémorisé pour survivre à une navigation vers un lien interne
* qui ne porte pas le paramètre.
*
* Une seule clé existe dans tout le produit, définie dans
* `src/lib/langStorageKey.ts`, et c'est aussi celle que lit le détecteur
* i18next (lookupLocalStorage). Depuis le 17/08/2026, le français est la
* seule langue supportée : cette mémoire ne peut donc contenir que « fr ».
*/
var STORAGE_KEY = LANG_STORAGE_KEY;
var isSupportedLang = (value) => !!value && SUPPORTED_LANGS.includes(value);
function getStoredLang() {
	if (typeof window === "undefined") return null;
	try {
		const raw = window.localStorage.getItem(STORAGE_KEY);
		return isSupportedLang(raw) ? raw : null;
	} catch {
		return null;
	}
}
function setStoredLang(lang) {
	if (typeof window === "undefined") return;
	try {
		window.localStorage.setItem(STORAGE_KEY, lang);
	} catch {}
}
var LangUrlSync = () => {
	const { pathname, search, hash } = useLocation$1();
	const { i18n } = useTranslation();
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		const raw = new URLSearchParams(search).get("lang")?.toLowerCase();
		const apply = async (target) => {
			await loadLanguage(target);
			if (cancelled) return;
			if (i18n.language !== target) await i18n.changeLanguage(target);
		};
		if (isSupportedLang(raw)) {
			setStoredLang(raw);
			apply(raw);
		} else if (raw) apply("fr");
		else {
			const stored = getStoredLang();
			if (stored) apply(stored);
		}
		if (typeof document !== "undefined") {
			const code = isSupportedLang(i18n.language) ? i18n.language : "fr";
			if (document.documentElement.getAttribute("lang") !== code) document.documentElement.setAttribute("lang", code);
		}
		return () => {
			cancelled = true;
		};
	}, [
		pathname,
		search,
		hash,
		i18n,
		i18n.language
	]);
	return null;
};
/**
* Monte ses enfants quand le navigateur a du temps libre après le premier
* affichage (lot P2). Rien n'est supprimé, seulement reporté de quelques
* centaines de millisecondes au plus (2 s maximum).
*/
function AfterFirstPaint({ children }) {
	const [ready, setReady] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		let alive = true;
		runAfterFirstPaint(() => {
			if (alive) setReady(true);
		});
		return () => {
			alive = false;
		};
	}, []);
	return ready ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children }) : null;
}
/**
* Charge les seuils de matching affinité (feature_flags) uniquement pour un
* utilisateur authentifié, puis les pousse dans le module
* `src/lib/affinityScore.ts` via `setAffinityThresholds`.
*
* À monter au niveau racine (App.tsx). Silencieux en cas d'erreur réseau :
* on garde les valeurs par défaut codées en dur dans `affinityScore.ts`,
* ce qui évite tout freeze visuel du discovery.
* Défauts réels : 3 critères communs, 35 % de score minimum.
*/
var KEYS = ["affinity_min_common_criteria", "affinity_min_score_percent"];
function useAffinityThresholdsBootstrap() {
	const { user } = useAuth();
	(0, import_react.useEffect)(() => {
		if (!user?.id) return;
		let cancelled = false;
		runAfterFirstPaint(() => void (async () => {
			const { data, error } = await supabase.from("feature_flags").select("key, value_int, enabled").in("key", KEYS);
			if (cancelled || error || !data) return;
			const patch = {};
			for (const row of data) {
				if (row.enabled === false || row.value_int == null) continue;
				if (row.key === "affinity_min_common_criteria") patch.minCommonCriteria = row.value_int;
				if (row.key === "affinity_min_score_percent") patch.minScorePercent = row.value_int;
			}
			const { setAffinityThresholds } = await import("./affinityScore-BKfYB9ND.mjs").then((n) => n.t).then((n) => n.t);
			if (!cancelled) setAffinityThresholds(patch);
		})());
		return () => {
			cancelled = true;
		};
	}, [user?.id]);
}
/**
* Chargement paresseux et facultatif d'AfterPaintExtras (lot P2b) : un échec
* de chargement ne fait jamais tomber la page (une nouvelle tentative, puis
* rien), contrairement à lazyWithRetry qui recharge la page.
* Lot F2 : un module résolu à vide (fichier périmé après publication) compte
* comme un échec (src/lib/optionalLazy.ts).
*/
var AfterPaintExtrasLazy_default = optionalLazy(() => import("./AfterPaintExtras-BTJk5kMP.mjs"));
/**
* Lots L1 et L3 : ?espace=gardien ou ?espace=proprietaire, proposé par Alma,
* fait passer dans l'espace demandé, sur n'importe quelle page. La bascule ne
* vaut que pour un compte qui possède déjà cet espace ; elle n'active jamais
* un espace à la place du membre. Le paramètre est retiré ensuite.
*/
function EspaceParamSwitch() {
	const { user, activeRole, switchRole } = useAuth();
	const [searchParams, setSearchParams] = useSearchParams();
	const espace = searchParams.get("espace");
	(0, import_react.useEffect)(() => {
		if (!espace || !user) return;
		const role = user.role;
		if (espace === "gardien" && (role === "both" || role === "sitter") && activeRole !== "sitter") switchRole("sitter", "lien");
		if (espace === "proprietaire" && (role === "both" || role === "owner") && activeRole !== "owner") switchRole("owner", "lien");
		const next = new URLSearchParams(searchParams);
		next.delete("espace");
		setSearchParams(next, { replace: true });
	}, [
		espace,
		user,
		activeRole,
		switchRole,
		searchParams,
		setSearchParams
	]);
	return null;
}
/**
* Lot J2b : point de montage de la porte de réacceptation (App.tsx, membre
* connecté). Avant la plus proche date d'effet d'une version à réaccepter,
* calculée localement au jour de Paris, rien n'est chargé ni appelé : les
* budgets de lectures P1b et P3 restent identiques. Ensuite, la porte est
* chargée à la demande par lazyWithRetry (lot F2).
*/
var LegalReacceptGate = lazyWithRetry(() => import("./LegalReacceptGate-CWAp0PAO.mjs"), "LegalReacceptGate");
var LegalReacceptMount = () => reacceptCheckDue() ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
	fallback: null,
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LegalReacceptGate, {})
}) : null;
/** Scripts et styles en ligne repris tels quels de l'ancien index.html (migration TanStack Start). */
var PRERENDER_READY_SCRIPT = "// Prerender.io : bloque la capture tant que PageMeta n'a pas fini d'injecter\n      // le canonical et les meta SEO côté DOM. PageMeta bascule à true à la fin\n      // de son useEffect. Un fallback dans main.tsx couvre les pages sans PageMeta.\n      window.prerenderReady = false;";
var PREVIEW_NOINDEX_SCRIPT = "// Empêche l'indexation du domaine de preview Lovable. Domaine canonique = guardiens.fr.\n      (function () {\n        try {\n          var h = window.location.hostname;\n          if (h === 'guardiens.lovable.app' || h.endsWith('.lovable.app')) {\n            var m = document.createElement('meta');\n            m.name = 'robots';\n            m.content = 'noindex, nofollow';\n            document.head.appendChild(m);\n            var g = document.createElement('meta');\n            g.name = 'googlebot';\n            g.content = 'noindex, nofollow';\n            document.head.appendChild(g);\n            // Canonical forcé vers le domaine prod\n            var existing = document.querySelector('link[rel=\"canonical\"]');\n            if (existing) existing.removeAttribute('rel');\n            var c = document.createElement('link');\n            c.rel = 'canonical';\n            c.href = 'https://guardiens.fr' + window.location.pathname + window.location.search;\n            document.head.appendChild(c);\n          }\n        } catch (e) {}\n      })();";
var BOOTSTRAP_CANONICAL_SCRIPT = "// Canonique de bootstrap : posée dès le parse HTML, avant le boot React,\n      // pour qu'un agent qui n'exécute pas l'application (Prerender.io en\n      // échec, quota dépassé, crawler sans rendu) reçoive quand même une\n      // canonique auto-référente. PageMeta la remplace au montage : son\n      // upsert supprime toutes les balises link[rel=\"canonical\"] existantes\n      // avant d'écrire la sienne, donc jamais de doublon.\n      // La normalisation ci-dessous reproduit à l'identique normalizePathname\n      // de src/lib/seo.ts. Toute évolution de l'une doit être reportée dans\n      // l'autre (verrou : src/test/bootstrap-canonical.test.tsx).\n      // Placé après le script de preview .lovable.app : sur ces domaines une\n      // canonique existe déjà et ce script ne fait rien.\n      (function () {\n        try {\n          if (document.querySelector('link[rel=\"canonical\"]')) return;\n          var basePath = (window.location.pathname || \"/\").split(/[?#]/)[0] || \"/\";\n          var normalized = (\"/\" + basePath).replace(/\\/+/g, \"/\");\n          if (normalized !== \"/\") {\n            normalized = normalized.replace(/\\/+$/g, \"\");\n          }\n          var c = document.createElement(\"link\");\n          c.rel = \"canonical\";\n          c.href = \"https://guardiens.fr\" + normalized;\n          c.setAttribute(\"data-bootstrap-canonical\", \"true\");\n          document.head.appendChild(c);\n        } catch (e) {}\n      })();";
var SEASON_HERO_PRELOAD_SCRIPT = "(function () {\n        var winter = false;\n        try {\n          var key = \"guardiens_dressing_preview\";\n          var asked = new URLSearchParams(window.location.search).get(\"saison\");\n          var preview = null;\n          try {\n            if (asked === \"hiver\" || asked === \"off\") window.sessionStorage.setItem(key, asked);\n            preview = window.sessionStorage.getItem(key);\n          } catch (e) {}\n          if (preview === \"hiver\") winter = true;\n          else if (preview !== \"off\") {\n            var parts = new Intl.DateTimeFormat(\"fr-FR\", { timeZone: \"Europe/Paris\", month: \"numeric\", day: \"numeric\" }).formatToParts(new Date());\n            var month = 0, day = 0;\n            for (var i = 0; i < parts.length; i++) {\n              if (parts[i].type === \"month\") month = Number(parts[i].value);\n              if (parts[i].type === \"day\") day = Number(parts[i].value);\n            }\n            winter = month === 12 || month === 1 || month === 2 || (month === 3 && day <= 21);\n          }\n        } catch (e) {}\n        try {\n          if (winter) document.documentElement.setAttribute(\"data-season\", \"hiver\");\n          if (window.location.pathname !== \"/\") return;\n          var add = function (media, type, href, srcset) {\n            var link = document.createElement(\"link\");\n            link.rel = \"preload\";\n            link.as = \"image\";\n            link.type = type;\n            link.media = media;\n            link.href = href;\n            link.setAttribute(\"imagesrcset\", srcset);\n            link.setAttribute(\"imagesizes\", \"100vw\");\n            link.setAttribute(\"fetchpriority\", \"high\");\n            document.head.appendChild(link);\n          };\n          if (winter) {\n            add(\"(max-width: 767px)\", \"image/webp\", \"/saison/hero/v3/hiver-garde-portrait-752.webp\", \"/saison/hero/v3/hiver-garde-portrait-480.webp 480w, /saison/hero/v3/hiver-garde-portrait-752.webp 752w\");\n            add(\"(min-width: 768px)\", \"image/webp\", \"/saison/hero/v3/hiver-garde-1344.webp\", \"/saison/hero/v3/hiver-garde-960.webp 960w, /saison/hero/v3/hiver-garde-1344.webp 1344w\");\n          } else {\n            add(\"(max-width: 767px)\", \"image/avif\", \"/hero-portrait-750.avif\", \"/hero-portrait-480.avif 480w, /hero-portrait-750.avif 750w, /hero-portrait-1080.avif 1080w\");\n            add(\"(min-width: 768px)\", \"image/avif\", \"/hero-paysage-960.avif\", \"/hero-paysage-640.avif 640w, /hero-paysage-960.avif 960w, /hero-paysage-1280.avif 1280w, /hero-paysage-1920.avif 1920w\");\n          }\n        } catch (e) {}\n      })();";
var BOOT_HERO_SCRIPT = "// Lot P5 : #boot-hero ne sert qu'aux visiteurs de l'accueil. Retiré tout\n      // de suite ailleurs ou si une session existe ; garde-fou 15 s.\n      // Lot SAIS2 : sa photo est posée ici, celle de la saison ou celle de\n      // toujours (mêmes sources que le préchargement et que le vrai hero), et\n      // seulement quand le fond sert : plus aucun téléchargement hors accueil.\n      (function () {\n        var b = document.getElementById(\"boot-hero\");\n        if (!b) return;\n        // Lot SSR-B : masque sans retirer le noeud. React hydrate ce div : le retirer avant\n        // l'hydratation la faisait echouer sur toutes les pages hors accueil.\n        function rm() { b.style.display = 'none'; b.innerHTML = ''; }\n        try {\n          var keep = window.location.pathname === \"/\";\n          if (keep) {\n            for (var i = 0; i < localStorage.length; i++) {\n              var k = localStorage.key(i);\n              if (k && /^sb-.*-auth-token$/.test(k)) { keep = false; break; }\n            }\n          }\n          if (!keep) { rm(); return; }\n          var winter = document.documentElement.getAttribute(\"data-season\") === \"hiver\";\n          b.insertAdjacentHTML(\"afterbegin\", winter\n            ? '<picture>'\n              + '<source media=\"(max-width: 767px)\" type=\"image/webp\" srcset=\"/saison/hero/v3/hiver-garde-portrait-480.webp 480w, /saison/hero/v3/hiver-garde-portrait-752.webp 752w\" sizes=\"100vw\" />'\n              + '<source type=\"image/webp\" srcset=\"/saison/hero/v3/hiver-garde-960.webp 960w, /saison/hero/v3/hiver-garde-1344.webp 1344w\" sizes=\"100vw\" />'\n              + '<img src=\"/saison/hero/v3/hiver-garde-1344.webp\" alt=\"\" loading=\"eager\" fetchpriority=\"high\" width=\"1344\" height=\"752\" sizes=\"100vw\" decoding=\"async\" />'\n              + '</picture>'\n            : '<picture>'\n              + '<source media=\"(max-width: 767px)\" type=\"image/avif\" srcset=\"/hero-portrait-480.avif 480w, /hero-portrait-750.avif 750w, /hero-portrait-1080.avif 1080w\" sizes=\"100vw\" />'\n              + '<source media=\"(max-width: 767px)\" type=\"image/webp\" srcset=\"/hero-portrait-480.webp 480w, /hero-portrait-750.webp 750w, /hero-portrait-1080.webp 1080w\" sizes=\"100vw\" />'\n              + '<source type=\"image/avif\" srcset=\"/hero-paysage-640.avif 640w, /hero-paysage-960.avif 960w, /hero-paysage-1280.avif 1280w, /hero-paysage-1920.avif 1920w\" sizes=\"100vw\" />'\n              + '<source type=\"image/webp\" srcset=\"/hero-paysage-640.webp 640w, /hero-paysage-960.webp 960w, /hero-paysage-1280.webp 1280w, /hero-paysage-1920.webp 1920w\" sizes=\"100vw\" />'\n              + '<img src=\"/hero-paysage-1280.webp\" alt=\"\" loading=\"eager\" fetchpriority=\"high\" width=\"1920\" height=\"1075\" sizes=\"100vw\" decoding=\"async\" />'\n              + '</picture>');\n        } catch (e) { rm(); return; }\n        setTimeout(rm, 15000);\n      })();";
var BOOT_HERO_STYLE = "/* Lot P5 : fond du hero de l'accueil peint avant React (#boot-hero).\n         Même place que la photo du vrai hero : sous PublicHeader (76,8 px\n         mesurés à 125 %), hauteur 100svh. Lot HOME11d : 1 px plus haut,\n         sous l'en-tête (z-index 45 contre 50), pour que la photo de React\n         ne soit jamais plus grande que lui (sinon le LCP passe à l'hydratation).\n         Retiré par Landing. */\n      #boot-hero{position:absolute;top:76px;left:0;right:0;height:max(calc(100vh - 168px),571px);height:max(calc(100svh - 168px),571px);overflow:hidden;z-index:45;pointer-events:none;background:#faf8f5}\n      #boot-hero img{position:absolute;top:0;left:0;width:100%;height:100%;object-fit:cover;object-position:top}\n      #boot-hero div{position:absolute;top:0;left:0;right:0;bottom:0;background:linear-gradient(to bottom,rgba(0,0,0,.8) 0%,rgba(0,0,0,.6) 45%,rgba(0,0,0,.25) 65%)}\n      /* Lot HOME1 : au-delà de 768 px, photo paysage et voile de gauche à droite,\n         comme le vrai hero (hauteur 100svh moins l'en-tête et la bande des chiffres). */\n      @media (min-width:768px){\n        #boot-hero{height:max(calc(100vh - 204px),641px);height:max(calc(100svh - 204px),641px)}\n        #boot-hero img{object-position:center}\n        #boot-hero div{background:linear-gradient(to right,rgba(0,0,0,.95) 0%,rgba(0,0,0,.75) 45%,rgba(0,0,0,.25) 100%)}\n      }\n      /* Lot SAIS2 : la photo d'hiver se cadre par le bas au téléphone, comme dans le vrai hero. */\n      html[data-season=\"hiver\"] #boot-hero img{object-position:bottom}\n      @media (min-width:768px){html[data-season=\"hiver\"] #boot-hero img{object-position:center}html[data-season=\"hiver\"] #boot-hero div{background:linear-gradient(to right,rgba(0,0,0,.85) 0%,rgba(0,0,0,.55) 45%,rgba(0,0,0,.1) 100%)}}";
var NOSCRIPT_HTML = "<p><strong>Garde de maison et d'animaux, entraide et sorties | Guardiens</strong></p>\n      <p>Faites garder maison et animaux par un gardien proche, rendez-vous service, sortez ensemble, partout en France. Guardiens est gratuit.</p>\n      <nav>\n        <a href=\"/tarifs\">Tarifs</a> |\n        <a href=\"/faq\">FAQ</a> |\n        <a href=\"/actualites\">Le journal</a> |\n        <a href=\"/guides\">Guides locaux</a> |\n        <a href=\"/petites-missions\">Entraide</a> |\n        <a href=\"/projets\">Projets participatifs</a> |\n        <a href=\"/gardien-urgence\">Gardiens d'urgence</a> |\n        <a href=\"/contact\">Contact</a>\n      </nav>\n      <p>Guardiens met en relation des propriétaires et des gardiens pour la garde de maison et d'animaux, partout en France, et réunit l'entraide du quotidien entre particuliers. Vous publiez votre annonce, les gardiens à proximité vous écrivent, vous échangez et vous choisissez ; la rencontre est facultative. Guardiens est gratuit, pour les propriétaires comme pour les gardiens.</p>";
var SITE_TITLE = "Garde de maison et d'animaux, entraide et sorties | Guardiens";
var SITE_DESCRIPTION = "Faites garder maison et animaux par un gardien proche, rendez-vous service, sortez ensemble, partout en France. Guardiens est gratuit.";
var OG_IMAGE = "https://guardiens.fr/og-default.jpg";
var OG_URL = "https://guardiens.fr";
var OG_IMAGE_ALT = "Un golden retriever assis dans un jardin fleuri devant une maison en pierre, au soleil couchant";
var MEMBER_BOOT_SCRIPT = "(function(){try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&/^sb-.*-auth-token$/.test(k)){var d=document.documentElement;d.setAttribute('data-member-boot','1');setTimeout(function(){d.removeAttribute('data-member-boot')},4000);break;}}}catch(e){}})();";
var MEMBER_BOOT_STYLE = "html[data-member-boot] body{visibility:hidden}";
runClientBoot();
var SUPABASE_ORIGIN = "https://erhccyqevdyevpyctsjj.supabase.co";
var metaKey = (m) => m.title !== void 0 ? "title" : m.name ? `n:${m.name}` : m.property ? `p:${m.property}` : null;
/**
* Lot SSR-B : quand le serveur connait les balises de la page (relevees par PageMeta et par
* Head a la passe precedente), elles remplacent les valeurs par defaut du site. Meme jeu de
* balises que les effets de ces deux composants dans le navigateur. PageMeta l'emporte sur
* Head pour une meme balise.
*/
function withPageMeta(defaults, head) {
	if (!head) return defaults;
	const page = head.meta;
	const overrides = page ? [
		{ title: page.title },
		{
			name: "robots",
			content: page.robots
		},
		{
			name: "description",
			content: page.description
		},
		{
			property: "og:title",
			content: page.title
		},
		{
			property: "og:description",
			content: page.description
		},
		{
			property: "og:url",
			content: page.ogUrl
		},
		{
			property: "og:image",
			content: page.image
		},
		{
			property: "og:image:secure_url",
			content: page.image
		},
		{
			property: "og:type",
			content: page.type
		},
		{
			name: "twitter:title",
			content: page.title
		},
		{
			name: "twitter:description",
			content: page.description
		},
		{
			name: "twitter:image",
			content: page.image
		},
		...page.imageAlt ? [{
			property: "og:image:alt",
			content: page.imageAlt
		}, {
			name: "twitter:image:alt",
			content: page.imageAlt
		}] : [],
		...page.extraMeta.map((m) => ({
			[m.attr]: m.key,
			content: m.content
		})),
		...page.publishedAt ? [{
			property: "article:published_time",
			content: page.publishedAt
		}] : [],
		...page.author ? [{
			property: "article:author",
			content: page.author
		}] : []
	] : [];
	const taken = new Set(overrides.map(metaKey));
	for (const tag of head.extras) {
		const entry = tag.kind === "title" ? { title: tag.text } : tag.kind === "meta" && tag.attrs.content !== void 0 ? tag.attrs : null;
		if (!entry) continue;
		const key = metaKey(entry);
		if (!key || taken.has(key)) continue;
		taken.add(key);
		overrides.push(entry);
	}
	if (page && !page.imageAlt) {
		taken.add("p:og:image:alt");
		taken.add("n:twitter:image:alt");
	}
	return [...defaults.filter((m) => !taken.has(metaKey(m))), ...overrides];
}
/** Donnees structurees de la page : celles de PageMeta, puis celles de Head (un exemplaire par cle ou par texte). */
function pageJsonLd(head) {
	if (!head) return [];
	const out = (head.meta?.jsonLd ?? []).map((block) => JSON.stringify(block));
	const keys = /* @__PURE__ */ new Map();
	for (const tag of head.extras) {
		if (tag.kind !== "script" || tag.attrs.type !== "application/ld+json") continue;
		const key = tag.attrs["data-head-key"];
		if (key && keys.has(key)) {
			out[keys.get(key)] = tag.text;
			continue;
		}
		if (out.includes(tag.text)) continue;
		if (key) keys.set(key, out.length);
		out.push(tag.text);
	}
	return out.map((text) => text.replace(/</g, "\\u003c"));
}
function pageLinks(head) {
	if (!head) return [];
	const links = [];
	if (head.meta?.canonical) links.push({
		rel: "canonical",
		href: head.meta.canonical
	});
	for (const tag of head.extras) {
		if (tag.kind !== "link") continue;
		if (tag.attrs.rel === "canonical" && head.meta) continue;
		links.push(tag.attrs);
	}
	return links;
}
var Route$207 = createRootRouteWithContext()({
	head: ({ matches }) => {
		const pageHead = readHead(matches[matches.length - 1]?.pathname);
		return {
			meta: withPageMeta([
				{
					name: "google",
					content: "notranslate"
				},
				{
					name: "google-site-verification",
					content: "cJRwkNCqEB75-Xv50L0Vuw8wqjpIv-hLapCDuVcCjaw"
				},
				{
					name: "msvalidate.01",
					content: "A9009F9BCAB68B9AB7920896CDC39742"
				},
				{ charSet: "utf-8" },
				{
					name: "viewport",
					content: "width=device-width, initial-scale=1.0, viewport-fit=cover"
				},
				{ title: SITE_TITLE },
				{
					name: "description",
					content: SITE_DESCRIPTION
				},
				{
					name: "theme-color",
					content: "#2d6a4f"
				},
				{
					name: "mobile-web-app-capable",
					content: "yes"
				},
				{
					name: "apple-mobile-web-app-capable",
					content: "yes"
				},
				{
					name: "apple-mobile-web-app-status-bar-style",
					content: "default"
				},
				{
					name: "apple-mobile-web-app-title",
					content: "Guardiens"
				},
				{
					property: "og:title",
					content: SITE_TITLE
				},
				{
					property: "og:description",
					content: SITE_DESCRIPTION
				},
				{
					property: "og:image",
					content: OG_IMAGE
				},
				{
					property: "og:image:width",
					content: "1200"
				},
				{
					property: "og:image:height",
					content: "630"
				},
				{
					property: "og:image:alt",
					content: OG_IMAGE_ALT
				},
				{
					property: "og:url",
					content: OG_URL
				},
				{
					property: "og:type",
					content: "website"
				},
				{
					property: "og:site_name",
					content: "Guardiens"
				},
				{
					property: "og:locale",
					content: "fr_FR"
				},
				{
					name: "twitter:card",
					content: "summary_large_image"
				},
				{
					name: "twitter:title",
					content: SITE_TITLE
				},
				{
					name: "twitter:description",
					content: SITE_DESCRIPTION
				},
				{
					name: "twitter:image",
					content: OG_IMAGE
				},
				{
					name: "twitter:image:alt",
					content: OG_IMAGE_ALT
				},
				{
					name: "author",
					content: "Guardiens"
				},
				{
					name: "geo.region",
					content: "FR"
				},
				{
					name: "geo.placename",
					content: "France"
				}
			], pageHead),
			links: [
				{
					rel: "stylesheet",
					href: styles_default
				},
				{
					rel: "manifest",
					href: "/manifest.json"
				},
				{
					rel: "icon",
					href: "/favicon.ico",
					sizes: "any"
				},
				{
					rel: "icon",
					href: "/favicon.svg",
					type: "image/svg+xml"
				},
				{
					rel: "apple-touch-icon",
					sizes: "180x180",
					href: "/icons/icon-180.png"
				},
				{
					rel: "apple-touch-icon",
					href: "/icons/icon-192.png"
				},
				{
					rel: "preload",
					href: "/fonts/outfit-latin.woff2",
					as: "font",
					type: "font/woff2",
					crossOrigin: "anonymous"
				},
				{
					rel: "preload",
					href: "/fonts/playfair-latin.woff2",
					as: "font",
					type: "font/woff2",
					crossOrigin: "anonymous"
				},
				{
					rel: "preconnect",
					href: SUPABASE_ORIGIN
				},
				{
					rel: "preconnect",
					href: SUPABASE_ORIGIN,
					crossOrigin: "anonymous"
				},
				{
					rel: "dns-prefetch",
					href: SUPABASE_ORIGIN
				},
				...pageLinks(pageHead)
			],
			styles: [{ children: BOOT_HERO_STYLE }, { children: MEMBER_BOOT_STYLE }],
			scripts: [
				{ children: MEMBER_BOOT_SCRIPT },
				{ children: PRERENDER_READY_SCRIPT },
				{ children: PREVIEW_NOINDEX_SCRIPT },
				{ children: BOOTSTRAP_CANONICAL_SCRIPT },
				{ children: SEASON_HERO_PRELOAD_SCRIPT },
				...pageJsonLd(pageHead).map((children) => ({
					type: "application/ld+json",
					children
				}))
			]
		};
	},
	shellComponent: RootShell,
	component: RootComponent,
	notFoundComponent: RootNotFound,
	errorComponent: RootError
});
function RootShell({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "fr",
		translate: "no",
		"data-look": "pinceau",
		suppressHydrationWarning: true,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("head", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				id: "root",
				children
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				id: "boot-hero",
				"aria-hidden": "true",
				suppressHydrationWarning: true,
				dangerouslySetInnerHTML: { __html: "<div></div>" }
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", { dangerouslySetInnerHTML: { __html: BOOT_HERO_SCRIPT } }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("noscript", { dangerouslySetInnerHTML: { __html: NOSCRIPT_HTML } }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})
		] })]
	});
}
function AppOutlet() {
	useAffinityThresholdsBootstrap();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react$1.Suspense, {
		fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FallbackSpinner, {}),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {})
	});
}
function RootComponent() {
	const { queryClient } = Route$207.useRouteContext();
	(0, import_react.useEffect)(() => {
		markHydrationDone();
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorBoundary, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QueryClientProvider, {
		client: queryClient,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThemeProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AuthProvider, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MemberOnly, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react$1.Suspense, {
				fallback: null,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PwaInstallTracking, {})
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkipToContent, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_react$1.Suspense, {
				fallback: null,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sonner, {})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScrollToTop, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScrollLockGuard, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefCapture, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EspaceParamSwitch, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LangUrlSync, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OfflineBanner, {}),
			null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(MemberOnly, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react$1.Suspense, {
				fallback: null,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DuplicateAccountGuard, {})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LegalReacceptMount, {})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ChromeVisibilityProvider, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppOutlet, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppShellOnly, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react$1.Suspense, {
				fallback: null,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GlobalBottomNav, {})
			}) })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AfterFirstPaint, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react$1.Suspense, {
				fallback: null,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AfterPaintExtrasLazy_default, {})
			}) })
		] }) })
	}) });
}
function RootNotFound() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react$1.Suspense, {
		fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FallbackSpinner, {}),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotFound, {})
	});
}
function RootError({ error, reset }) {
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		console.error(error);
		reportLovableError(error, { boundary: "tanstack_root_error_component" });
	}, [error]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen flex items-center justify-center px-6 bg-background",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-heading text-xl font-semibold text-foreground",
					children: "Cette page n'a pas pu s'afficher"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Une erreur est survenue pendant le chargement. Vous pouvez réessayer ou revenir à l'accueil."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "min-h-[44px] px-4 rounded-md bg-primary text-primary-foreground text-sm font-medium",
						onClick: () => {
							router.invalidate();
							reset();
						},
						children: "Réessayer"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/",
						className: "min-h-[44px] inline-flex items-center px-4 rounded-md border border-border text-sm font-medium text-foreground",
						children: "Retour à l'accueil"
					})]
				})
			]
		})
	});
}
var $$splitComponentImporter$205 = () => import("./routes-CZ3f574I.mjs");
var Route$206 = createFileRoute("/")({ component: lazyRouteComponent($$splitComponentImporter$205, "component") });
var $$splitComponentImporter$204 = () => import("../_admin-XJO0J6T9.mjs");
var Route$205 = createFileRoute("/_admin")({
	ssr: false,
	component: lazyRouteComponent($$splitComponentImporter$204, "component")
});
var $$splitComponentImporter$203 = () => import("../_member-C9dqrlec.mjs");
var Route$204 = createFileRoute("/_member")({
	ssr: false,
	component: lazyRouteComponent($$splitComponentImporter$203, "component")
});
var $$splitComponentImporter$202 = () => import("./a-propos-CjsExDfu.mjs");
var Route$203 = createFileRoute("/a-propos/")({ component: lazyRouteComponent($$splitComponentImporter$202, "component") });
var $$splitComponentImporter$201 = () => import("./acces-CJUtBqKc.mjs");
var Route$202 = createFileRoute("/acces/")({ component: lazyRouteComponent($$splitComponentImporter$201, "component") });
var $$splitComponentImporter$200 = () => import("./actualites-D-AxPK5h.mjs");
var Route$201 = createFileRoute("/actualites/")({ component: lazyRouteComponent($$splitComponentImporter$200, "component") });
var $$splitComponentImporter$199 = () => import("./alma-CsuefbVi.mjs");
var Route$200 = createFileRoute("/alma/")({ component: lazyRouteComponent($$splitComponentImporter$199, "component") });
var $$splitComponentImporter$198 = () => import("./annonces-CydKhmIW.mjs");
var Route$199 = createFileRoute("/annonces/")({ component: lazyRouteComponent($$splitComponentImporter$198, "component") });
var $$splitComponentImporter$197 = () => import("../_-BQZGtJzG.mjs");
var Route$198 = createFileRoute("/arrivee/$")({ component: lazyRouteComponent($$splitComponentImporter$197, "component") });
var $$splitComponentImporter$196 = () => import("./articles-DLbjKdwt.mjs");
var Route$197 = createFileRoute("/articles/")({ component: lazyRouteComponent($$splitComponentImporter$196, "component") });
var $$splitComponentImporter$195 = () => import("./associations-DvtpXAIY.mjs");
var Route$196 = createFileRoute("/associations/")({ component: lazyRouteComponent($$splitComponentImporter$195, "component") });
var $$splitComponentImporter$194 = () => import("./auth-BaM3TLI9.mjs");
var Route$195 = createFileRoute("/auth/")({ component: lazyRouteComponent($$splitComponentImporter$194, "component") });
var $$splitComponentImporter$193 = () => import("./balades-BtUK0ky0.mjs");
var Route$194 = createFileRoute("/balades/")({ component: lazyRouteComponent($$splitComponentImporter$193, "component") });
var $$splitComponentImporter$192 = () => import("./bienvenue-k-XP1Q0M.mjs");
var Route$193 = createFileRoute("/bienvenue/")({ component: lazyRouteComponent($$splitComponentImporter$192, "component") });
var $$splitComponentImporter$191 = () => import("./blog-DgPBtJdX.mjs");
var Route$192 = createFileRoute("/blog/")({ component: lazyRouteComponent($$splitComponentImporter$191, "component") });
var $$splitComponentImporter$190 = () => import("./cgs-B-iHJqhj.mjs");
var Route$191 = createFileRoute("/cgs/")({ component: lazyRouteComponent($$splitComponentImporter$190, "component") });
var $$splitComponentImporter$189 = () => import("./cgu-DuxzQJSP.mjs");
var Route$190 = createFileRoute("/cgu/")({ component: lazyRouteComponent($$splitComponentImporter$189, "component") });
var $$splitComponentImporter$188 = () => import("./confidentialite-CfPCBFY6.mjs");
var Route$189 = createFileRoute("/confidentialite/")({ component: lazyRouteComponent($$splitComponentImporter$188, "component") });
var $$splitComponentImporter$187 = () => import("./connexion-BQgzQwdZ.mjs");
var Route$188 = createFileRoute("/connexion/")({ component: lazyRouteComponent($$splitComponentImporter$187, "component") });
var $$splitComponentImporter$186 = () => import("./conseils-BgrPw5t6.mjs");
var Route$187 = createFileRoute("/conseils/")({ component: lazyRouteComponent($$splitComponentImporter$186, "component") });
var $$splitComponentImporter$185 = () => import("./contact-C9_kNW1U.mjs");
var Route$186 = createFileRoute("/contact/")({ component: lazyRouteComponent($$splitComponentImporter$185, "component") });
var $$splitComponentImporter$184 = () => import("./cookies-B1XeVQ8i.mjs");
var Route$185 = createFileRoute("/cookies/")({ component: lazyRouteComponent($$splitComponentImporter$184, "component") });
var $$splitComponentImporter$183 = () => import("./dashboard-DT51ieV6.mjs");
var Route$184 = createFileRoute("/dashboard/")({ component: lazyRouteComponent($$splitComponentImporter$183, "component") });
var $$splitComponentImporter$182 = () => import("./departement-CFq0toFr.mjs");
var Route$183 = createFileRoute("/departement/")({ component: lazyRouteComponent($$splitComponentImporter$182, "component") });
var $$splitComponentImporter$181 = () => import("./departements-CqoYomXM.mjs");
var Route$182 = createFileRoute("/departements/")({ component: lazyRouteComponent($$splitComponentImporter$181, "component") });
var $$splitComponentImporter$180 = () => import("./devenir-home-sitter-yxl9rU2J.mjs");
var Route$181 = createFileRoute("/devenir-home-sitter/")({ component: lazyRouteComponent($$splitComponentImporter$180, "component") });
var $$splitComponentImporter$179 = () => import("./email-preferences-tL0S0WQV.mjs");
var Route$180 = createFileRoute("/email-preferences/")({ component: lazyRouteComponent($$splitComponentImporter$179, "component") });
var $$splitComponentImporter$178 = () => import("./entraide-Bwa5ojh1.mjs");
var Route$179 = createFileRoute("/entraide/")({ component: lazyRouteComponent($$splitComponentImporter$178, "component") });
var $$splitComponentImporter$177 = () => import("./faq-DdKsUuFz.mjs");
var Route$178 = createFileRoute("/faq/")({ component: lazyRouteComponent($$splitComponentImporter$177, "component") });
var $$splitComponentImporter$176 = () => import("./fb-CXi5H6sB.mjs");
var Route$177 = createFileRoute("/fb/")({ component: lazyRouteComponent($$splitComponentImporter$176, "component") });
var $$splitComponentImporter$175 = () => import("./forgot-password-DvUq6x1-.mjs");
var Route$176 = createFileRoute("/forgot-password/")({ component: lazyRouteComponent($$splitComponentImporter$175, "component") });
var $$splitComponentImporter$174 = () => import("./gardes-DVRyiomR.mjs");
var Route$175 = createFileRoute("/gardes/")({ component: lazyRouteComponent($$splitComponentImporter$174, "component") });
var $$splitComponentImporter$173 = () => import("./gardien-urgence-UAdt8lu2.mjs");
var Route$174 = createFileRoute("/gardien-urgence/")({ component: lazyRouteComponent($$splitComponentImporter$173, "component") });
var $$splitComponentImporter$172 = () => import("./gardiennage-maison-quebec-BC40n6Tc.mjs");
var Route$173 = createFileRoute("/gardiennage-maison-quebec/")({ component: lazyRouteComponent($$splitComponentImporter$172, "component") });
var $$splitComponentImporter$171 = () => import("./go-Dwy07K-r.mjs");
var Route$172 = createFileRoute("/go/")({ component: lazyRouteComponent($$splitComponentImporter$171, "component") });
var $$splitComponentImporter$170 = () => import("./grades-QHdFPVCn.mjs");
var Route$171 = createFileRoute("/grades/")({ component: lazyRouteComponent($$splitComponentImporter$170, "component") });
var $$splitComponentImporter$169 = () => import("./guide-XGvuSLsY.mjs");
var Route$170 = createFileRoute("/guide/")({ component: lazyRouteComponent($$splitComponentImporter$169, "component") });
var $$splitComponentImporter$168 = () => import("./guides-BPskUnlf.mjs");
var Route$169 = createFileRoute("/guides/")({ component: lazyRouteComponent($$splitComponentImporter$168, "component") });
var $$splitComponentImporter$167 = () => import("./house-sitting-FlzHDZyo.mjs");
var Route$168 = createFileRoute("/house-sitting/")({ component: lazyRouteComponent($$splitComponentImporter$167, "component") });
var $$splitComponentImporter$166 = () => import("./ig-DT5RvX_G.mjs");
var Route$167 = createFileRoute("/ig/")({ component: lazyRouteComponent($$splitComponentImporter$166, "component") });
var $$splitComponentImporter$165 = () => import("./inscription-icHxWQgb.mjs");
var Route$166 = createFileRoute("/inscription/")({ component: lazyRouteComponent($$splitComponentImporter$165, "component") });
var $$splitComponentImporter$164 = () => import("./login-DJBJmXaj.mjs");
var Route$165 = createFileRoute("/login/")({ component: lazyRouteComponent($$splitComponentImporter$164, "component") });
var $$splitComponentImporter$163 = () => import("./ma-ligne-CBdNQN4p.mjs");
var Route$164 = createFileRoute("/ma-ligne/")({ component: lazyRouteComponent($$splitComponentImporter$163, "component") });
var $$splitComponentImporter$162 = () => import("./ma-periode-BClkpIQW.mjs");
var Route$163 = createFileRoute("/ma-periode/")({ component: lazyRouteComponent($$splitComponentImporter$162, "component") });
var $$splitComponentImporter$161 = () => import("./mentions-legales-BUKxefnK.mjs");
var Route$162 = createFileRoute("/mentions-legales/")({ component: lazyRouteComponent($$splitComponentImporter$161, "component") });
var $$splitComponentImporter$160 = () => import("./messagerie-Da1V6pUm.mjs");
var Route$161 = createFileRoute("/messagerie/")({ component: lazyRouteComponent($$splitComponentImporter$160, "component") });
var $$splitComponentImporter$159 = () => import("./mon-profil-CM1fCair.mjs");
var Route$160 = createFileRoute("/mon-profil/")({ component: lazyRouteComponent($$splitComponentImporter$159, "component") });
var $$splitComponentImporter$158 = () => import("./mot-de-passe-oublie-D_ZBDHq_.mjs");
var Route$159 = createFileRoute("/mot-de-passe-oublie/")({ component: lazyRouteComponent($$splitComponentImporter$158, "component") });
var $$splitComponentImporter$157 = () => import("./observatoire-garde-animaux-kyQv7bFY.mjs");
var Route$158 = createFileRoute("/observatoire-garde-animaux/")({ component: lazyRouteComponent($$splitComponentImporter$157, "component") });
var $$splitComponentImporter$156 = () => import("./observatoire-BmxC4s4u.mjs");
var Route$157 = createFileRoute("/observatoire/")({ component: lazyRouteComponent($$splitComponentImporter$156, "component") });
var $$splitComponentImporter$155 = () => import("./parametres-Be_QNyc9.mjs");
var Route$156 = createFileRoute("/parametres/")({ component: lazyRouteComponent($$splitComponentImporter$155, "component") });
var $$splitComponentImporter$154 = () => import("./parrainage-iKeBRwcQ.mjs");
var Route$155 = createFileRoute("/parrainage/")({ component: lazyRouteComponent($$splitComponentImporter$154, "component") });
var $$splitComponentImporter$153 = () => import("./petites-missions-CB_rBqSA.mjs");
var Route$154 = createFileRoute("/petites-missions/")({ component: lazyRouteComponent($$splitComponentImporter$153, "component") });
var $$splitComponentImporter$152 = () => import("./planche-badges-E4Qws9OY.mjs");
var Route$153 = createFileRoute("/planche-badges/")({ component: lazyRouteComponent($$splitComponentImporter$152, "component") });
var $$splitComponentImporter$151 = () => import("./preferences-email-Cfm0R3nv.mjs");
var Route$152 = createFileRoute("/preferences-email/")({ component: lazyRouteComponent($$splitComponentImporter$151, "component") });
var $$splitComponentImporter$150 = () => import("./profil-CwFk2t5Z.mjs");
var Route$151 = createFileRoute("/profil/")({ component: lazyRouteComponent($$splitComponentImporter$150, "component") });
var $$splitComponentImporter$149 = () => import("./projets-BtwBGSmW.mjs");
var Route$150 = createFileRoute("/projets/")({ component: lazyRouteComponent($$splitComponentImporter$149, "component") });
var $$splitComponentImporter$148 = () => import("./pros-animaliers-DZSXVI3s.mjs");
var Route$149 = createFileRoute("/pros-animaliers/")({ component: lazyRouteComponent($$splitComponentImporter$148, "component") });
var $$splitComponentImporter$147 = () => import("./pros-6xFAo2GK.mjs");
var Route$148 = createFileRoute("/pros/")({ component: lazyRouteComponent($$splitComponentImporter$147, "component") });
var $$splitComponentImporter$146 = () => import("./publier-BhMJ_OzT.mjs");
var Route$147 = createFileRoute("/publier/")({ component: lazyRouteComponent($$splitComponentImporter$146, "component") });
var $$splitComponentImporter$145 = () => import("./questions-DbWTaxzd.mjs");
var Route$146 = createFileRoute("/questions/")({ component: lazyRouteComponent($$splitComponentImporter$145, "component") });
var $$splitComponentImporter$144 = () => import("./races-BEr9ieyV.mjs");
var Route$145 = createFileRoute("/races/")({ component: lazyRouteComponent($$splitComponentImporter$144, "component") });
var $$splitComponentImporter$143 = () => import("./recherche-gardiens-BHB_Xreq.mjs");
var Route$144 = createFileRoute("/recherche-gardiens/")({ component: lazyRouteComponent($$splitComponentImporter$143, "component") });
var $$splitComponentImporter$142 = () => import("./recherche-c94mT2X9.mjs");
var Route$143 = createFileRoute("/recherche/")({ component: lazyRouteComponent($$splitComponentImporter$142, "component") });
var $$splitComponentImporter$141 = () => import("./register-CvMUTVKA.mjs");
var Route$142 = createFileRoute("/register/")({ component: lazyRouteComponent($$splitComponentImporter$141, "component") });
var $$splitComponentImporter$140 = () => import("./reset-password-n1vI6qXx.mjs");
var Route$141 = createFileRoute("/reset-password/")({ component: lazyRouteComponent($$splitComponentImporter$140, "component") });
var $$splitComponentImporter$139 = () => import("./ressources-Iik9jIN6.mjs");
var Route$140 = createFileRoute("/ressources/")({ component: lazyRouteComponent($$splitComponentImporter$139, "component") });
var $$splitComponentImporter$138 = () => import("./se-connecter-DOVXirt0.mjs");
var Route$139 = createFileRoute("/se-connecter/")({ component: lazyRouteComponent($$splitComponentImporter$138, "component") });
var $$splitComponentImporter$137 = () => import("./search-CK_mEehi.mjs");
var Route$138 = createFileRoute("/search/")({ component: lazyRouteComponent($$splitComponentImporter$137, "component") });
var $$splitComponentImporter$136 = () => import("./sorties-Cy_VHsux.mjs");
var Route$137 = createFileRoute("/sorties/")({ component: lazyRouteComponent($$splitComponentImporter$136, "component") });
var $$splitComponentImporter$135 = () => import("./tableau-de-bord-BH9vNNAI.mjs");
var Route$136 = createFileRoute("/tableau-de-bord/")({ component: lazyRouteComponent($$splitComponentImporter$135, "component") });
var $$splitComponentImporter$134 = () => import("./tarifs-Cg6_sGhC.mjs");
var Route$135 = createFileRoute("/tarifs/")({ component: lazyRouteComponent($$splitComponentImporter$134, "component") });
var $$splitComponentImporter$133 = () => import("./test-accord-Dmx3ezHw.mjs");
var Route$134 = createFileRoute("/test-accord/")({ component: lazyRouteComponent($$splitComponentImporter$133, "component") });
var $$splitComponentImporter$132 = () => import("./tiktok-BNjrFlW6.mjs");
var Route$133 = createFileRoute("/tiktok/")({ component: lazyRouteComponent($$splitComponentImporter$132, "component") });
var $$splitComponentImporter$131 = () => import("./unsubscribe-C_O4_ih_.mjs");
var Route$132 = createFileRoute("/unsubscribe/")({ component: lazyRouteComponent($$splitComponentImporter$131, "component") });
var $$splitComponentImporter$130 = () => import("./yt-Bc9UYeGS.mjs");
var Route$131 = createFileRoute("/yt/")({ component: lazyRouteComponent($$splitComponentImporter$130, "component") });
var $$splitComponentImporter$129 = () => import("./admin-D3N2sWnL.mjs");
var Route$130 = createFileRoute("/_admin/admin/")({ component: lazyRouteComponent($$splitComponentImporter$129, "component") });
var $$splitComponentImporter$128 = () => import("./favoris-D-uDvBJq.mjs");
var Route$129 = createFileRoute("/_member/favoris/")({ component: lazyRouteComponent($$splitComponentImporter$128, "component") });
var $$splitComponentImporter$127 = () => import("./mes-avis-CYDG120U.mjs");
var Route$128 = createFileRoute("/_member/mes-avis/")({ component: lazyRouteComponent($$splitComponentImporter$127, "component") });
var $$splitComponentImporter$126 = () => import("./mes-candidatures-Cd3BYOnG.mjs");
var Route$127 = createFileRoute("/_member/mes-candidatures/")({ component: lazyRouteComponent($$splitComponentImporter$126, "component") });
var $$splitComponentImporter$125 = () => import("./messages-ne5nqG8H.mjs");
var Route$126 = createFileRoute("/_member/messages/")({ component: lazyRouteComponent($$splitComponentImporter$125, "component") });
var $$splitComponentImporter$124 = () => import("./mon-abonnement-Dr5CIfkm.mjs");
var Route$125 = createFileRoute("/_member/mon-abonnement/")({ component: lazyRouteComponent($$splitComponentImporter$124, "component") });
var $$splitComponentImporter$123 = () => import("./mon-secteur-Cr7IBShn.mjs");
var Route$124 = createFileRoute("/_member/mon-secteur/")({ component: lazyRouteComponent($$splitComponentImporter$123, "component") });
var $$splitComponentImporter$122 = () => import("./notifications-rSmLBRpR.mjs");
var Route$123 = createFileRoute("/_member/notifications/")({ component: lazyRouteComponent($$splitComponentImporter$122, "component") });
var $$splitComponentImporter$121 = () => import("./owner-profile-BWzasw_V.mjs");
var Route$122 = createFileRoute("/_member/owner-profile/")({ component: lazyRouteComponent($$splitComponentImporter$121, "component") });
var $$splitComponentImporter$120 = () => import("./profile-Dp5ouR3K.mjs");
var Route$121 = createFileRoute("/_member/profile/")({ component: lazyRouteComponent($$splitComponentImporter$120, "component") });
var $$splitComponentImporter$119 = () => import("./recompenses-Dv8ygIx5.mjs");
var Route$120 = createFileRoute("/_member/recompenses/")({ component: lazyRouteComponent($$splitComponentImporter$119, "component") });
var $$splitComponentImporter$118 = () => import("./settings-B_IfrsY_.mjs");
var Route$119 = createFileRoute("/_member/settings/")({ component: lazyRouteComponent($$splitComponentImporter$118, "component") });
var $$splitComponentImporter$117 = () => import("./sits-CREXP3ab.mjs");
var Route$118 = createFileRoute("/_member/sits/")({ component: lazyRouteComponent($$splitComponentImporter$117, "component") });
var $$splitComponentImporter$116 = () => import("../_slug-By1CQbjz.mjs");
var Route$117 = createFileRoute("/actualites/$slug/")({ component: lazyRouteComponent($$splitComponentImporter$116, "component") });
var $$splitComponentImporter$115 = () => import("./inventaire-guardiens-france-CauD4ljX.mjs");
var Route$116 = createFileRoute("/actualites/inventaire-guardiens-france/")({ component: lazyRouteComponent($$splitComponentImporter$115, "component") });
var $$splitComponentImporter$114 = () => import("../_token-iW_zbUgf.mjs");
var Route$115 = createFileRoute("/annonce-noel/$token/")({ component: lazyRouteComponent($$splitComponentImporter$114, "component") });
var $$splitComponentImporter$113 = () => import("../_id-BsbX0wNf.mjs");
var Route$114 = createFileRoute("/annonces/$id/")({ component: lazyRouteComponent($$splitComponentImporter$113, "component") });
var $$splitComponentImporter$112 = () => import("./international-9jDvzNMM.mjs");
var Route$113 = createFileRoute("/annonces/international/")({ component: lazyRouteComponent($$splitComponentImporter$112, "component") });
var $$splitComponentImporter$111 = () => import("../_slug-Dfh8qNgC.mjs");
var Route$112 = createFileRoute("/articles/$slug/")({ component: lazyRouteComponent($$splitComponentImporter$111, "component") });
var $$splitComponentImporter$110 = () => import("../_slug-D_Tyzsov.mjs");
var Route$111 = createFileRoute("/associations/$slug/")({ component: lazyRouteComponent($$splitComponentImporter$110, "component") });
var $$splitComponentImporter$109 = () => import("../_slug-DI2mwp9w.mjs");
var Route$110 = createFileRoute("/auteurs/$slug/")({ component: lazyRouteComponent($$splitComponentImporter$109, "component") });
var $$splitComponentImporter$108 = () => import("./confirm-q3_Hz5GW.mjs");
var Route$109 = createFileRoute("/auth/confirm/")({ component: lazyRouteComponent($$splitComponentImporter$108, "component") });
var $$splitComponentImporter$107 = () => import("./partager-BjS4AlZ_.mjs");
var Route$108 = createFileRoute("/balades/partager/")({ component: lazyRouteComponent($$splitComponentImporter$107, "component") });
var $$splitComponentImporter$106 = () => import("../_slug-SzOmeGbC.mjs");
var Route$107 = createFileRoute("/blog/$slug/")({ component: lazyRouteComponent($$splitComponentImporter$106, "component") });
var $$splitComponentImporter$105 = () => import("./reponse-CpKLYCRp.mjs");
var Route$106 = createFileRoute("/candidature/reponse/")({ component: lazyRouteComponent($$splitComponentImporter$105, "component") });
var $$splitComponentImporter$104 = () => import("../_slug-leAkFIfQ.mjs");
var Route$105 = createFileRoute("/departement/$slug/")({ component: lazyRouteComponent($$splitComponentImporter$104, "component") });
var $$splitComponentImporter$103 = () => import("./choisir-BxgG9Tc5.mjs");
var Route$104 = createFileRoute("/entraide/choisir/")({ component: lazyRouteComponent($$splitComponentImporter$103, "component") });
var $$splitComponentImporter$102 = () => import("./je-peux-BtUvXpTN.mjs");
var Route$103 = createFileRoute("/entraide/je-peux/")({ component: lazyRouteComponent($$splitComponentImporter$102, "component") });
var $$splitComponentImporter$101 = () => import("../_id-cIYHBGEr.mjs");
var Route$102 = createFileRoute("/gardiens/$id/")({ component: lazyRouteComponent($$splitComponentImporter$101, "component") });
var $$splitComponentImporter$100 = () => import("../_slug-CH9wxvlP.mjs");
var Route$101 = createFileRoute("/guide/$slug/")({ component: lazyRouteComponent($$splitComponentImporter$100, "component") });
var $$splitComponentImporter$99 = () => import("../_slug-BDVRl5Rm.mjs");
var Route$100 = createFileRoute("/guides/$slug/")({ component: lazyRouteComponent($$splitComponentImporter$99, "component") });
var $$splitComponentImporter$98 = () => import("../_slug-inA8El-w.mjs");
var Route$99 = createFileRoute("/house-sitting/$slug/")({ component: lazyRouteComponent($$splitComponentImporter$98, "component") });
var $$splitComponentImporter$97 = () => import("../_token-Bh3-4Xn5.mjs");
var Route$98 = createFileRoute("/ma-ligne/$token/")({ component: lazyRouteComponent($$splitComponentImporter$97, "component") });
var $$splitComponentImporter$96 = () => import("../_token-BHe_0Gaa.mjs");
var Route$97 = createFileRoute("/ma-periode/$token/")({ component: lazyRouteComponent($$splitComponentImporter$96, "component") });
var $$splitComponentImporter$95 = () => import("./affinity-C_Rndnda.mjs");
var Route$96 = createFileRoute("/onboarding/affinity/")({ component: lazyRouteComponent($$splitComponentImporter$95, "component") });
var $$splitComponentImporter$94 = () => import("../_id-BIN9sVkw.mjs");
var Route$95 = createFileRoute("/petites-missions/$id/")({ component: lazyRouteComponent($$splitComponentImporter$94, "component") });
var $$splitComponentImporter$93 = () => import("./annecy-De3zqAIu.mjs");
var Route$94 = createFileRoute("/petites-missions/annecy/")({ component: lazyRouteComponent($$splitComponentImporter$93, "component") });
var $$splitComponentImporter$92 = () => import("./bordeaux-CALJ0ydt.mjs");
var Route$93 = createFileRoute("/petites-missions/bordeaux/")({ component: lazyRouteComponent($$splitComponentImporter$92, "component") });
var $$splitComponentImporter$91 = () => import("./creer-BFnU9FM1.mjs");
var Route$92 = createFileRoute("/petites-missions/creer/")({ component: lazyRouteComponent($$splitComponentImporter$91, "component") });
var $$splitComponentImporter$90 = () => import("./grenoble-Cwg6l-_y.mjs");
var Route$91 = createFileRoute("/petites-missions/grenoble/")({ component: lazyRouteComponent($$splitComponentImporter$90, "component") });
var $$splitComponentImporter$89 = () => import("./lille-By6pzSYD.mjs");
var Route$90 = createFileRoute("/petites-missions/lille/")({ component: lazyRouteComponent($$splitComponentImporter$89, "component") });
var $$splitComponentImporter$88 = () => import("./lyon-7FuYNwfY.mjs");
var Route$89 = createFileRoute("/petites-missions/lyon/")({ component: lazyRouteComponent($$splitComponentImporter$88, "component") });
var $$splitComponentImporter$87 = () => import("./marseille-CNV6B56R.mjs");
var Route$88 = createFileRoute("/petites-missions/marseille/")({ component: lazyRouteComponent($$splitComponentImporter$87, "component") });
var $$splitComponentImporter$86 = () => import("./montpellier-D4t2l1U6.mjs");
var Route$87 = createFileRoute("/petites-missions/montpellier/")({ component: lazyRouteComponent($$splitComponentImporter$86, "component") });
var $$splitComponentImporter$85 = () => import("./nantes-BewugbO6.mjs");
var Route$86 = createFileRoute("/petites-missions/nantes/")({ component: lazyRouteComponent($$splitComponentImporter$85, "component") });
var $$splitComponentImporter$84 = () => import("./nice-DKhQLbzC.mjs");
var Route$85 = createFileRoute("/petites-missions/nice/")({ component: lazyRouteComponent($$splitComponentImporter$84, "component") });
var $$splitComponentImporter$83 = () => import("./nouveau-DWnvu2ng.mjs");
var Route$84 = createFileRoute("/petites-missions/nouveau/")({ component: lazyRouteComponent($$splitComponentImporter$83, "component") });
var $$splitComponentImporter$82 = () => import("./paris-DjOPBNWq.mjs");
var Route$83 = createFileRoute("/petites-missions/paris/")({ component: lazyRouteComponent($$splitComponentImporter$82, "component") });
var $$splitComponentImporter$81 = () => import("./rennes-C2xOuXmd.mjs");
var Route$82 = createFileRoute("/petites-missions/rennes/")({ component: lazyRouteComponent($$splitComponentImporter$81, "component") });
var $$splitComponentImporter$80 = () => import("./saint-etienne-B1bdu5dF.mjs");
var Route$81 = createFileRoute("/petites-missions/saint-etienne/")({ component: lazyRouteComponent($$splitComponentImporter$80, "component") });
var $$splitComponentImporter$79 = () => import("./strasbourg-DsVu2OyR.mjs");
var Route$80 = createFileRoute("/petites-missions/strasbourg/")({ component: lazyRouteComponent($$splitComponentImporter$79, "component") });
var $$splitComponentImporter$78 = () => import("./toulouse-DkkHnwTR.mjs");
var Route$79 = createFileRoute("/petites-missions/toulouse/")({ component: lazyRouteComponent($$splitComponentImporter$78, "component") });
var $$splitComponentImporter$77 = () => import("../_id-CYx89hGO.mjs");
var Route$78 = createFileRoute("/profil/$id/")({ component: lazyRouteComponent($$splitComponentImporter$77, "component") });
var $$splitComponentImporter$76 = () => import("../_slug-BMrkAP6Q.mjs");
var Route$77 = createFileRoute("/projets/$slug/")({ component: lazyRouteComponent($$splitComponentImporter$76, "component") });
var $$splitComponentImporter$75 = () => import("./publier-BNLHH3q2.mjs");
var Route$76 = createFileRoute("/projets/publier/")({ component: lazyRouteComponent($$splitComponentImporter$75, "component") });
var $$splitComponentImporter$74 = () => import("../_id-CL1VzDJ0.mjs");
var Route$75 = createFileRoute("/proprietaires/$id/")({ component: lazyRouteComponent($$splitComponentImporter$74, "component") });
var $$splitComponentImporter$73 = () => import("../_slug-Dgj-JIDN.mjs");
var Route$74 = createFileRoute("/pros/$slug/")({ component: lazyRouteComponent($$splitComponentImporter$73, "component") });
var $$splitComponentImporter$72 = () => import("../_id-CYbBpU25.mjs");
var Route$73 = createFileRoute("/questions/$id/")({ component: lazyRouteComponent($$splitComponentImporter$72, "component") });
var $$splitComponentImporter$71 = () => import("./nouvelle-CuyRHKqS.mjs");
var Route$72 = createFileRoute("/questions/nouvelle/")({ component: lazyRouteComponent($$splitComponentImporter$71, "component") });
var $$splitComponentImporter$70 = () => import("../_slug-CgV0Zq0R.mjs");
var Route$71 = createFileRoute("/races/$slug/")({ component: lazyRouteComponent($$splitComponentImporter$70, "component") });
var $$splitComponentImporter$69 = () => import("../_slug-U9QlxKhE.mjs");
var Route$70 = createFileRoute("/sorties/$slug/")({ component: lazyRouteComponent($$splitComponentImporter$69, "component") });
var $$splitComponentImporter$68 = () => import("./alertes-D1UUabD7.mjs");
var Route$69 = createFileRoute("/sorties/alertes/")({ component: lazyRouteComponent($$splitComponentImporter$68, "component") });
var $$splitComponentImporter$67 = () => import("./proposer-BcuCN2WJ.mjs");
var Route$68 = createFileRoute("/sorties/proposer/")({ component: lazyRouteComponent($$splitComponentImporter$67, "component") });
var $$splitComponentImporter$66 = () => import("./badges-long-labels-BXFRqDCd.mjs");
var Route$67 = createFileRoute("/test/badges-long-labels/")({ component: lazyRouteComponent($$splitComponentImporter$66, "component") });
var $$splitComponentImporter$65 = () => import("./empty-states-hbEm_4M8.mjs");
var Route$66 = createFileRoute("/test/empty-states/")({ component: lazyRouteComponent($$splitComponentImporter$65, "component") });
var $$splitComponentImporter$64 = () => import("./error-boundary-CVdCeTWP.mjs");
var Route$65 = createFileRoute("/test/error-boundary/")({ component: lazyRouteComponent($$splitComponentImporter$64, "component") });
var $$splitComponentImporter$63 = () => import("./hero-distribution-T3GIKMq8.mjs");
var Route$64 = createFileRoute("/test/hero-distribution/")({ component: lazyRouteComponent($$splitComponentImporter$63, "component") });
var $$splitComponentImporter$62 = () => import("./hero-gallery-CMsp845H.mjs");
var Route$63 = createFileRoute("/test/hero-gallery/")({ component: lazyRouteComponent($$splitComponentImporter$62, "component") });
var $$splitComponentImporter$61 = () => import("./affinity-GspQigJm.mjs");
var Route$62 = createFileRoute("/_admin/admin/affinity/")({ component: lazyRouteComponent($$splitComponentImporter$61, "component") });
var $$splitComponentImporter$60 = () => import("./alma-Dh9W1z8Q.mjs");
var Route$61 = createFileRoute("/_admin/admin/alma/")({ component: lazyRouteComponent($$splitComponentImporter$60, "component") });
var $$splitComponentImporter$59 = () => import("./analysis-requests-DQOZnE8V.mjs");
var Route$60 = createFileRoute("/_admin/admin/analysis-requests/")({ component: lazyRouteComponent($$splitComponentImporter$59, "component") });
var $$splitComponentImporter$58 = () => import("./articles-longue-traine-K-hmxqBh.mjs");
var Route$59 = createFileRoute("/_admin/admin/articles-longue-traine/")({ component: lazyRouteComponent($$splitComponentImporter$58, "component") });
var $$splitComponentImporter$57 = () => import("./articles-DaQU97aG.mjs");
var Route$58 = createFileRoute("/_admin/admin/articles/")({ component: lazyRouteComponent($$splitComponentImporter$57, "component") });
var $$splitComponentImporter$56 = () => import("./associations-BKU1onCA.mjs");
var Route$57 = createFileRoute("/_admin/admin/associations/")({ component: lazyRouteComponent($$splitComponentImporter$56, "component") });
var $$splitComponentImporter$55 = () => import("./audit-BrhcuQGs.mjs");
var Route$56 = createFileRoute("/_admin/admin/audit/")({ component: lazyRouteComponent($$splitComponentImporter$55, "component") });
var $$splitComponentImporter$54 = () => import("./balades-DM9MzkNj.mjs");
var Route$55 = createFileRoute("/_admin/admin/balades/")({ component: lazyRouteComponent($$splitComponentImporter$54, "component") });
var $$splitComponentImporter$53 = () => import("./breeds-C2SEOUdN.mjs");
var Route$54 = createFileRoute("/_admin/admin/breeds/")({ component: lazyRouteComponent($$splitComponentImporter$53, "component") });
var $$splitComponentImporter$52 = () => import("./build-info-BQWYVbpa.mjs");
var Route$53 = createFileRoute("/_admin/admin/build-info/")({ component: lazyRouteComponent($$splitComponentImporter$52, "component") });
var $$splitComponentImporter$51 = () => import("./city-pages-_6cVdpnr.mjs");
var Route$52 = createFileRoute("/_admin/admin/city-pages/")({ component: lazyRouteComponent($$splitComponentImporter$51, "component") });
var $$splitComponentImporter$50 = () => import("./contact-messages-B3ffh92m.mjs");
var Route$51 = createFileRoute("/_admin/admin/contact-messages/")({ component: lazyRouteComponent($$splitComponentImporter$50, "component") });
var $$splitComponentImporter$49 = () => import("./demandes-suppression-BYuyvY2R.mjs");
var Route$50 = createFileRoute("/_admin/admin/demandes-suppression/")({ component: lazyRouteComponent($$splitComponentImporter$49, "component") });
var $$splitComponentImporter$48 = () => import("./departments-BL5MTdSF.mjs");
var Route$49 = createFileRoute("/_admin/admin/departments/")({ component: lazyRouteComponent($$splitComponentImporter$48, "component") });
var $$splitComponentImporter$47 = () => import("./diagnostics-C8iKm0xv.mjs");
var Route$48 = createFileRoute("/_admin/admin/diagnostics/")({ component: lazyRouteComponent($$splitComponentImporter$47, "component") });
var $$splitComponentImporter$46 = () => import("./emails-transactionnels-GkSpcE3l.mjs");
var Route$47 = createFileRoute("/_admin/admin/emails-transactionnels/")({ component: lazyRouteComponent($$splitComponentImporter$46, "component") });
var $$splitComponentImporter$45 = () => import("./emails-BCUSMvzU.mjs");
var Route$46 = createFileRoute("/_admin/admin/emails/")({ component: lazyRouteComponent($$splitComponentImporter$45, "component") });
var $$splitComponentImporter$44 = () => import("./envois-groupes-C7qrVCMM.mjs");
var Route$45 = createFileRoute("/_admin/admin/envois-groupes/")({ component: lazyRouteComponent($$splitComponentImporter$44, "component") });
var $$splitComponentImporter$43 = () => import("./errors-3B2TA4_M.mjs");
var Route$44 = createFileRoute("/_admin/admin/errors/")({ component: lazyRouteComponent($$splitComponentImporter$43, "component") });
var $$splitComponentImporter$42 = () => import("./experiences-CMII50fA.mjs");
var Route$43 = createFileRoute("/_admin/admin/experiences/")({ component: lazyRouteComponent($$splitComponentImporter$42, "component") });
var $$splitComponentImporter$41 = () => import("./faq-DmdQrdmL.mjs");
var Route$42 = createFileRoute("/_admin/admin/faq/")({ component: lazyRouteComponent($$splitComponentImporter$41, "component") });
var $$splitComponentImporter$40 = () => import("./guides-DxGofv_4.mjs");
var Route$41 = createFileRoute("/_admin/admin/guides/")({ component: lazyRouteComponent($$splitComponentImporter$40, "component") });
var $$splitComponentImporter$39 = () => import("./hero-weights-B4e4Q2yg.mjs");
var Route$40 = createFileRoute("/_admin/admin/hero-weights/")({ component: lazyRouteComponent($$splitComponentImporter$39, "component") });
var $$splitComponentImporter$38 = () => import("./legal-BNbM9Ytb.mjs");
var Route$39 = createFileRoute("/_admin/admin/legal/")({ component: lazyRouteComponent($$splitComponentImporter$38, "component") });
var $$splitComponentImporter$37 = () => import("./lifecycle-BJVVnnww.mjs");
var Route$38 = createFileRoute("/_admin/admin/lifecycle/")({ component: lazyRouteComponent($$splitComponentImporter$37, "component") });
var $$splitComponentImporter$36 = () => import("./listings-VAYOpdjB.mjs");
var Route$37 = createFileRoute("/_admin/admin/listings/")({ component: lazyRouteComponent($$splitComponentImporter$36, "component") });
var $$splitComponentImporter$35 = () => import("./messages-CyTzZVXP.mjs");
var Route$36 = createFileRoute("/_admin/admin/messages/")({ component: lazyRouteComponent($$splitComponentImporter$35, "component") });
var $$splitComponentImporter$34 = () => import("./nurturing-BKSQcno_.mjs");
var Route$35 = createFileRoute("/_admin/admin/nurturing/")({ component: lazyRouteComponent($$splitComponentImporter$34, "component") });
var $$splitComponentImporter$33 = () => import("./pilotage-entraide-DggKrMpI.mjs");
var Route$34 = createFileRoute("/_admin/admin/pilotage-entraide/")({ component: lazyRouteComponent($$splitComponentImporter$33, "component") });
var $$splitComponentImporter$32 = () => import("./prerender-CmjysCvV.mjs");
var Route$33 = createFileRoute("/_admin/admin/prerender/")({ component: lazyRouteComponent($$splitComponentImporter$32, "component") });
var $$splitComponentImporter$31 = () => import("./reports-cqAn-gz9.mjs");
var Route$32 = createFileRoute("/_admin/admin/reports/")({ component: lazyRouteComponent($$splitComponentImporter$31, "component") });
var $$splitComponentImporter$30 = () => import("./review-disputes-DJuFd1ZT.mjs");
var Route$31 = createFileRoute("/_admin/admin/review-disputes/")({ component: lazyRouteComponent($$splitComponentImporter$30, "component") });
var $$splitComponentImporter$29 = () => import("./reviews-Brezt-oY.mjs");
var Route$30 = createFileRoute("/_admin/admin/reviews/")({ component: lazyRouteComponent($$splitComponentImporter$29, "component") });
var $$splitComponentImporter$28 = () => import("./settings-D2x_GDoj.mjs");
var Route$29 = createFileRoute("/_admin/admin/settings/")({ component: lazyRouteComponent($$splitComponentImporter$28, "component") });
var $$splitComponentImporter$27 = () => import("./sits-management-DAI_I6V6.mjs");
var Route$28 = createFileRoute("/_admin/admin/sits-management/")({ component: lazyRouteComponent($$splitComponentImporter$27, "component") });
var $$splitComponentImporter$26 = () => import("./skills-CbNFYzG3.mjs");
var Route$27 = createFileRoute("/_admin/admin/skills/")({ component: lazyRouteComponent($$splitComponentImporter$26, "component") });
var $$splitComponentImporter$25 = () => import("./small-missions-Dwxofkmz.mjs");
var Route$26 = createFileRoute("/_admin/admin/small-missions/")({ component: lazyRouteComponent($$splitComponentImporter$25, "component") });
var $$splitComponentImporter$24 = () => import("./sorties-DupoQBII.mjs");
var Route$25 = createFileRoute("/_admin/admin/sorties/")({ component: lazyRouteComponent($$splitComponentImporter$24, "component") });
var $$splitComponentImporter$23 = () => import("./subscriptions-BGmGv9QS.mjs");
var Route$24 = createFileRoute("/_admin/admin/subscriptions/")({ component: lazyRouteComponent($$splitComponentImporter$23, "component") });
var $$splitComponentImporter$22 = () => import("./traffic-D-xvOEOc.mjs");
var Route$23 = createFileRoute("/_admin/admin/traffic/")({ component: lazyRouteComponent($$splitComponentImporter$22, "component") });
var $$splitComponentImporter$21 = () => import("./users-Bh22xPom.mjs");
var Route$22 = createFileRoute("/_admin/admin/users/")({ component: lazyRouteComponent($$splitComponentImporter$21, "component") });
var $$splitComponentImporter$20 = () => import("./verifications-B5-QSbkH.mjs");
var Route$21 = createFileRoute("/_admin/admin/verifications/")({ component: lazyRouteComponent($$splitComponentImporter$20, "component") });
var $$splitComponentImporter$19 = () => import("../_callId-IeQXfww5.mjs");
var Route$20 = createFileRoute("/_member/appel/$callId/")({ component: lazyRouteComponent($$splitComponentImporter$19, "component") });
var $$splitComponentImporter$18 = () => import("../_id-DuTeD1Yu.mjs");
var Route$19 = createFileRoute("/_member/candidatures/$id/")({ component: lazyRouteComponent($$splitComponentImporter$18, "component") });
var $$splitComponentImporter$17 = () => import("../_propertyId-Dhr6unMO.mjs");
var Route$18 = createFileRoute("/_member/house-guide/$propertyId/")({ component: lazyRouteComponent($$splitComponentImporter$17, "component") });
var $$splitComponentImporter$16 = () => import("../_conversationId-BLP4HuN4.mjs");
var Route$17 = createFileRoute("/_member/messages/$conversationId/")({ component: lazyRouteComponent($$splitComponentImporter$16, "component") });
var $$splitComponentImporter$15 = () => import("../_id-D88UuZbg.mjs");
var Route$16 = createFileRoute("/_member/propositions/$id/")({ component: lazyRouteComponent($$splitComponentImporter$15, "component") });
var $$splitComponentImporter$14 = () => import("../_sitId-ig9xNdEO.mjs");
var Route$15 = createFileRoute("/_member/review/$sitId/")({ component: lazyRouteComponent($$splitComponentImporter$14, "component") });
var $$splitComponentImporter$13 = () => import("../_id-D6qnZOkF.mjs");
var Route$14 = createFileRoute("/_member/sits/$id/")({ component: lazyRouteComponent($$splitComponentImporter$13, "component") });
var $$splitComponentImporter$12 = () => import("./create-CNc7C8h5.mjs");
var Route$13 = createFileRoute("/_member/sits/create/")({ component: lazyRouteComponent($$splitComponentImporter$12, "component") });
var $$splitComponentImporter$11 = () => import("../_page-gu-Kxgjd.mjs");
var Route$12 = createFileRoute("/actualites/page/$page/")({ component: lazyRouteComponent($$splitComponentImporter$11, "component") });
var $$splitComponentImporter$10 = () => import("../_slug-Hi6x4vhF.mjs");
var Route$11 = createFileRoute("/annonces/demo/$slug/")({ component: lazyRouteComponent($$splitComponentImporter$10, "component") });
var $$splitComponentImporter$9 = () => import("./cockpits-kqDl7av-.mjs");
var Route$10 = createFileRoute("/dev/preview/cockpits/")({ component: lazyRouteComponent($$splitComponentImporter$9, "component") });
var $$splitComponentImporter$8 = () => import("./mission-cards-CDLicLTz.mjs");
var Route$9 = createFileRoute("/dev/preview/mission-cards/")({ component: lazyRouteComponent($$splitComponentImporter$8, "component") });
var $$splitComponentImporter$7 = () => import("./ongoing-sit-hero-Wq5x0L0o.mjs");
var Route$8 = createFileRoute("/dev/preview/ongoing-sit-hero/")({ component: lazyRouteComponent($$splitComponentImporter$7, "component") });
var $$splitComponentImporter$6 = () => import("../_catSlug-D6rkVzCh.mjs");
var Route$7 = createFileRoute("/pros/categorie/$catSlug/")({ component: lazyRouteComponent($$splitComponentImporter$6, "component") });
var $$splitComponentImporter$5 = () => import("../_id-BnIvzg-h.mjs");
var Route$6 = createFileRoute("/_admin/admin/articles/$id/")({ component: lazyRouteComponent($$splitComponentImporter$5, "component") });
var $$splitComponentImporter$4 = () => import("./stats-NymiANww.mjs");
var Route$5 = createFileRoute("/_admin/admin/envois-groupes/stats/")({ component: lazyRouteComponent($$splitComponentImporter$4, "component") });
var $$splitComponentImporter$3 = () => import("./edit-DfTdiyIK.mjs");
var Route$4 = createFileRoute("/_member/sits/$id/edit/")({ component: lazyRouteComponent($$splitComponentImporter$3, "component") });
var $$splitComponentImporter$2 = () => import("./raconter-B4sz9-9v.mjs");
var Route$3 = createFileRoute("/_member/sits/$id/raconter/")({ component: lazyRouteComponent($$splitComponentImporter$2, "component") });
var $$splitComponentImporter$1 = () => import("../_walkSlug-rYNBxd1D.mjs");
var Route$2 = createFileRoute("/guides/$slug/balades/$walkSlug/")({ component: lazyRouteComponent($$splitComponentImporter$1, "component") });
var $$splitComponentImporter = () => import("../_villeSlug-BlAlffy1.mjs");
var Route$1 = createFileRoute("/pros/categorie/$catSlug/$villeSlug/")({ component: lazyRouteComponent($$splitComponentImporter, "component") });
var IndexRoute = Route$206.update({
	id: "/",
	path: "/",
	getParentRoute: () => Route$207
});
var AdminRoute = Route$205.update({
	id: "/_admin",
	getParentRoute: () => Route$207
});
var MemberRoute = Route$204.update({
	id: "/_member",
	getParentRoute: () => Route$207
});
var AProposIndexRoute = Route$203.update({
	id: "/a-propos/",
	path: "/a-propos/",
	getParentRoute: () => Route$207
});
var AccesIndexRoute = Route$202.update({
	id: "/acces/",
	path: "/acces/",
	getParentRoute: () => Route$207
});
var ActualitesIndexRoute = Route$201.update({
	id: "/actualites/",
	path: "/actualites/",
	getParentRoute: () => Route$207
});
var AlmaIndexRoute = Route$200.update({
	id: "/alma/",
	path: "/alma/",
	getParentRoute: () => Route$207
});
var AnnoncesIndexRoute = Route$199.update({
	id: "/annonces/",
	path: "/annonces/",
	getParentRoute: () => Route$207
});
var ArriveeSplatRoute = Route$198.update({
	id: "/arrivee/$",
	path: "/arrivee/$",
	getParentRoute: () => Route$207
});
var ArticlesIndexRoute = Route$197.update({
	id: "/articles/",
	path: "/articles/",
	getParentRoute: () => Route$207
});
var AssociationsIndexRoute = Route$196.update({
	id: "/associations/",
	path: "/associations/",
	getParentRoute: () => Route$207
});
var AuthIndexRoute = Route$195.update({
	id: "/auth/",
	path: "/auth/",
	getParentRoute: () => Route$207
});
var BaladesIndexRoute = Route$194.update({
	id: "/balades/",
	path: "/balades/",
	getParentRoute: () => Route$207
});
var BienvenueIndexRoute = Route$193.update({
	id: "/bienvenue/",
	path: "/bienvenue/",
	getParentRoute: () => Route$207
});
var BlogIndexRoute = Route$192.update({
	id: "/blog/",
	path: "/blog/",
	getParentRoute: () => Route$207
});
var CgsIndexRoute = Route$191.update({
	id: "/cgs/",
	path: "/cgs/",
	getParentRoute: () => Route$207
});
var CguIndexRoute = Route$190.update({
	id: "/cgu/",
	path: "/cgu/",
	getParentRoute: () => Route$207
});
var ConfidentialiteIndexRoute = Route$189.update({
	id: "/confidentialite/",
	path: "/confidentialite/",
	getParentRoute: () => Route$207
});
var ConnexionIndexRoute = Route$188.update({
	id: "/connexion/",
	path: "/connexion/",
	getParentRoute: () => Route$207
});
var ConseilsIndexRoute = Route$187.update({
	id: "/conseils/",
	path: "/conseils/",
	getParentRoute: () => Route$207
});
var ContactIndexRoute = Route$186.update({
	id: "/contact/",
	path: "/contact/",
	getParentRoute: () => Route$207
});
var CookiesIndexRoute = Route$185.update({
	id: "/cookies/",
	path: "/cookies/",
	getParentRoute: () => Route$207
});
var DashboardIndexRoute = Route$184.update({
	id: "/dashboard/",
	path: "/dashboard/",
	getParentRoute: () => Route$207
});
var DepartementIndexRoute = Route$183.update({
	id: "/departement/",
	path: "/departement/",
	getParentRoute: () => Route$207
});
var DepartementsIndexRoute = Route$182.update({
	id: "/departements/",
	path: "/departements/",
	getParentRoute: () => Route$207
});
var DevenirHomeSitterIndexRoute = Route$181.update({
	id: "/devenir-home-sitter/",
	path: "/devenir-home-sitter/",
	getParentRoute: () => Route$207
});
var EmailPreferencesIndexRoute = Route$180.update({
	id: "/email-preferences/",
	path: "/email-preferences/",
	getParentRoute: () => Route$207
});
var EntraideIndexRoute = Route$179.update({
	id: "/entraide/",
	path: "/entraide/",
	getParentRoute: () => Route$207
});
var FaqIndexRoute = Route$178.update({
	id: "/faq/",
	path: "/faq/",
	getParentRoute: () => Route$207
});
var FbIndexRoute = Route$177.update({
	id: "/fb/",
	path: "/fb/",
	getParentRoute: () => Route$207
});
var ForgotPasswordIndexRoute = Route$176.update({
	id: "/forgot-password/",
	path: "/forgot-password/",
	getParentRoute: () => Route$207
});
var GardesIndexRoute = Route$175.update({
	id: "/gardes/",
	path: "/gardes/",
	getParentRoute: () => Route$207
});
var GardienUrgenceIndexRoute = Route$174.update({
	id: "/gardien-urgence/",
	path: "/gardien-urgence/",
	getParentRoute: () => Route$207
});
var GardiennageMaisonQuebecIndexRoute = Route$173.update({
	id: "/gardiennage-maison-quebec/",
	path: "/gardiennage-maison-quebec/",
	getParentRoute: () => Route$207
});
var GoIndexRoute = Route$172.update({
	id: "/go/",
	path: "/go/",
	getParentRoute: () => Route$207
});
var GradesIndexRoute = Route$171.update({
	id: "/grades/",
	path: "/grades/",
	getParentRoute: () => Route$207
});
var GuideIndexRoute = Route$170.update({
	id: "/guide/",
	path: "/guide/",
	getParentRoute: () => Route$207
});
var GuidesIndexRoute = Route$169.update({
	id: "/guides/",
	path: "/guides/",
	getParentRoute: () => Route$207
});
var HouseSittingIndexRoute = Route$168.update({
	id: "/house-sitting/",
	path: "/house-sitting/",
	getParentRoute: () => Route$207
});
var IgIndexRoute = Route$167.update({
	id: "/ig/",
	path: "/ig/",
	getParentRoute: () => Route$207
});
var InscriptionIndexRoute = Route$166.update({
	id: "/inscription/",
	path: "/inscription/",
	getParentRoute: () => Route$207
});
var LoginIndexRoute = Route$165.update({
	id: "/login/",
	path: "/login/",
	getParentRoute: () => Route$207
});
var MaLigneIndexRoute = Route$164.update({
	id: "/ma-ligne/",
	path: "/ma-ligne/",
	getParentRoute: () => Route$207
});
var MaPeriodeIndexRoute = Route$163.update({
	id: "/ma-periode/",
	path: "/ma-periode/",
	getParentRoute: () => Route$207
});
var MentionsLegalesIndexRoute = Route$162.update({
	id: "/mentions-legales/",
	path: "/mentions-legales/",
	getParentRoute: () => Route$207
});
var MessagerieIndexRoute = Route$161.update({
	id: "/messagerie/",
	path: "/messagerie/",
	getParentRoute: () => Route$207
});
var MonProfilIndexRoute = Route$160.update({
	id: "/mon-profil/",
	path: "/mon-profil/",
	getParentRoute: () => Route$207
});
var MotDePasseOublieIndexRoute = Route$159.update({
	id: "/mot-de-passe-oublie/",
	path: "/mot-de-passe-oublie/",
	getParentRoute: () => Route$207
});
var ObservatoireGardeAnimauxIndexRoute = Route$158.update({
	id: "/observatoire-garde-animaux/",
	path: "/observatoire-garde-animaux/",
	getParentRoute: () => Route$207
});
var ObservatoireIndexRoute = Route$157.update({
	id: "/observatoire/",
	path: "/observatoire/",
	getParentRoute: () => Route$207
});
var ParametresIndexRoute = Route$156.update({
	id: "/parametres/",
	path: "/parametres/",
	getParentRoute: () => Route$207
});
var ParrainageIndexRoute = Route$155.update({
	id: "/parrainage/",
	path: "/parrainage/",
	getParentRoute: () => Route$207
});
var PetitesMissionsIndexRoute = Route$154.update({
	id: "/petites-missions/",
	path: "/petites-missions/",
	getParentRoute: () => Route$207
});
var PlancheBadgesIndexRoute = Route$153.update({
	id: "/planche-badges/",
	path: "/planche-badges/",
	getParentRoute: () => Route$207
});
var PreferencesEmailIndexRoute = Route$152.update({
	id: "/preferences-email/",
	path: "/preferences-email/",
	getParentRoute: () => Route$207
});
var ProfilIndexRoute = Route$151.update({
	id: "/profil/",
	path: "/profil/",
	getParentRoute: () => Route$207
});
var ProjetsIndexRoute = Route$150.update({
	id: "/projets/",
	path: "/projets/",
	getParentRoute: () => Route$207
});
var ProsAnimaliersIndexRoute = Route$149.update({
	id: "/pros-animaliers/",
	path: "/pros-animaliers/",
	getParentRoute: () => Route$207
});
var ProsIndexRoute = Route$148.update({
	id: "/pros/",
	path: "/pros/",
	getParentRoute: () => Route$207
});
var PublierIndexRoute = Route$147.update({
	id: "/publier/",
	path: "/publier/",
	getParentRoute: () => Route$207
});
var QuestionsIndexRoute = Route$146.update({
	id: "/questions/",
	path: "/questions/",
	getParentRoute: () => Route$207
});
var RacesIndexRoute = Route$145.update({
	id: "/races/",
	path: "/races/",
	getParentRoute: () => Route$207
});
var RechercheGardiensIndexRoute = Route$144.update({
	id: "/recherche-gardiens/",
	path: "/recherche-gardiens/",
	getParentRoute: () => Route$207
});
var RechercheIndexRoute = Route$143.update({
	id: "/recherche/",
	path: "/recherche/",
	getParentRoute: () => Route$207
});
var RegisterIndexRoute = Route$142.update({
	id: "/register/",
	path: "/register/",
	getParentRoute: () => Route$207
});
var ResetPasswordIndexRoute = Route$141.update({
	id: "/reset-password/",
	path: "/reset-password/",
	getParentRoute: () => Route$207
});
var RessourcesIndexRoute = Route$140.update({
	id: "/ressources/",
	path: "/ressources/",
	getParentRoute: () => Route$207
});
var SeConnecterIndexRoute = Route$139.update({
	id: "/se-connecter/",
	path: "/se-connecter/",
	getParentRoute: () => Route$207
});
var SearchIndexRoute = Route$138.update({
	id: "/search/",
	path: "/search/",
	getParentRoute: () => Route$207
});
var SortiesIndexRoute = Route$137.update({
	id: "/sorties/",
	path: "/sorties/",
	getParentRoute: () => Route$207
});
var TableauDeBordIndexRoute = Route$136.update({
	id: "/tableau-de-bord/",
	path: "/tableau-de-bord/",
	getParentRoute: () => Route$207
});
var TarifsIndexRoute = Route$135.update({
	id: "/tarifs/",
	path: "/tarifs/",
	getParentRoute: () => Route$207
});
var TestAccordIndexRoute = Route$134.update({
	id: "/test-accord/",
	path: "/test-accord/",
	getParentRoute: () => Route$207
});
var TiktokIndexRoute = Route$133.update({
	id: "/tiktok/",
	path: "/tiktok/",
	getParentRoute: () => Route$207
});
var UnsubscribeIndexRoute = Route$132.update({
	id: "/unsubscribe/",
	path: "/unsubscribe/",
	getParentRoute: () => Route$207
});
var YtIndexRoute = Route$131.update({
	id: "/yt/",
	path: "/yt/",
	getParentRoute: () => Route$207
});
var AdminAdminIndexRoute = Route$130.update({
	id: "/admin/",
	path: "/admin/",
	getParentRoute: () => AdminRoute
});
var MemberFavorisIndexRoute = Route$129.update({
	id: "/favoris/",
	path: "/favoris/",
	getParentRoute: () => MemberRoute
});
var MemberMesAvisIndexRoute = Route$128.update({
	id: "/mes-avis/",
	path: "/mes-avis/",
	getParentRoute: () => MemberRoute
});
var MemberMesCandidaturesIndexRoute = Route$127.update({
	id: "/mes-candidatures/",
	path: "/mes-candidatures/",
	getParentRoute: () => MemberRoute
});
var MemberMessagesIndexRoute = Route$126.update({
	id: "/messages/",
	path: "/messages/",
	getParentRoute: () => MemberRoute
});
var MemberMonAbonnementIndexRoute = Route$125.update({
	id: "/mon-abonnement/",
	path: "/mon-abonnement/",
	getParentRoute: () => MemberRoute
});
var MemberMonSecteurIndexRoute = Route$124.update({
	id: "/mon-secteur/",
	path: "/mon-secteur/",
	getParentRoute: () => MemberRoute
});
var MemberNotificationsIndexRoute = Route$123.update({
	id: "/notifications/",
	path: "/notifications/",
	getParentRoute: () => MemberRoute
});
var MemberOwnerProfileIndexRoute = Route$122.update({
	id: "/owner-profile/",
	path: "/owner-profile/",
	getParentRoute: () => MemberRoute
});
var MemberProfileIndexRoute = Route$121.update({
	id: "/profile/",
	path: "/profile/",
	getParentRoute: () => MemberRoute
});
var MemberRecompensesIndexRoute = Route$120.update({
	id: "/recompenses/",
	path: "/recompenses/",
	getParentRoute: () => MemberRoute
});
var MemberSettingsIndexRoute = Route$119.update({
	id: "/settings/",
	path: "/settings/",
	getParentRoute: () => MemberRoute
});
var MemberSitsIndexRoute = Route$118.update({
	id: "/sits/",
	path: "/sits/",
	getParentRoute: () => MemberRoute
});
var ActualitesSlugIndexRoute = Route$117.update({
	id: "/actualites/$slug/",
	path: "/actualites/$slug/",
	getParentRoute: () => Route$207
});
var ActualitesInventaireGuardiensFranceIndexRoute = Route$116.update({
	id: "/actualites/inventaire-guardiens-france/",
	path: "/actualites/inventaire-guardiens-france/",
	getParentRoute: () => Route$207
});
var AnnonceNoelTokenIndexRoute = Route$115.update({
	id: "/annonce-noel/$token/",
	path: "/annonce-noel/$token/",
	getParentRoute: () => Route$207
});
var AnnoncesIdIndexRoute = Route$114.update({
	id: "/annonces/$id/",
	path: "/annonces/$id/",
	getParentRoute: () => Route$207
});
var AnnoncesInternationalIndexRoute = Route$113.update({
	id: "/annonces/international/",
	path: "/annonces/international/",
	getParentRoute: () => Route$207
});
var ArticlesSlugIndexRoute = Route$112.update({
	id: "/articles/$slug/",
	path: "/articles/$slug/",
	getParentRoute: () => Route$207
});
var AssociationsSlugIndexRoute = Route$111.update({
	id: "/associations/$slug/",
	path: "/associations/$slug/",
	getParentRoute: () => Route$207
});
var AuteursSlugIndexRoute = Route$110.update({
	id: "/auteurs/$slug/",
	path: "/auteurs/$slug/",
	getParentRoute: () => Route$207
});
var AuthConfirmIndexRoute = Route$109.update({
	id: "/auth/confirm/",
	path: "/auth/confirm/",
	getParentRoute: () => Route$207
});
var BaladesPartagerIndexRoute = Route$108.update({
	id: "/balades/partager/",
	path: "/balades/partager/",
	getParentRoute: () => Route$207
});
var BlogSlugIndexRoute = Route$107.update({
	id: "/blog/$slug/",
	path: "/blog/$slug/",
	getParentRoute: () => Route$207
});
var CandidatureReponseIndexRoute = Route$106.update({
	id: "/candidature/reponse/",
	path: "/candidature/reponse/",
	getParentRoute: () => Route$207
});
var DepartementSlugIndexRoute = Route$105.update({
	id: "/departement/$slug/",
	path: "/departement/$slug/",
	getParentRoute: () => Route$207
});
var EntraideChoisirIndexRoute = Route$104.update({
	id: "/entraide/choisir/",
	path: "/entraide/choisir/",
	getParentRoute: () => Route$207
});
var EntraideJePeuxIndexRoute = Route$103.update({
	id: "/entraide/je-peux/",
	path: "/entraide/je-peux/",
	getParentRoute: () => Route$207
});
var GardiensIdIndexRoute = Route$102.update({
	id: "/gardiens/$id/",
	path: "/gardiens/$id/",
	getParentRoute: () => Route$207
});
var GuideSlugIndexRoute = Route$101.update({
	id: "/guide/$slug/",
	path: "/guide/$slug/",
	getParentRoute: () => Route$207
});
var GuidesSlugIndexRoute = Route$100.update({
	id: "/guides/$slug/",
	path: "/guides/$slug/",
	getParentRoute: () => Route$207
});
var HouseSittingSlugIndexRoute = Route$99.update({
	id: "/house-sitting/$slug/",
	path: "/house-sitting/$slug/",
	getParentRoute: () => Route$207
});
var MaLigneTokenIndexRoute = Route$98.update({
	id: "/ma-ligne/$token/",
	path: "/ma-ligne/$token/",
	getParentRoute: () => Route$207
});
var MaPeriodeTokenIndexRoute = Route$97.update({
	id: "/ma-periode/$token/",
	path: "/ma-periode/$token/",
	getParentRoute: () => Route$207
});
var OnboardingAffinityIndexRoute = Route$96.update({
	id: "/onboarding/affinity/",
	path: "/onboarding/affinity/",
	getParentRoute: () => Route$207
});
var PetitesMissionsIdIndexRoute = Route$95.update({
	id: "/petites-missions/$id/",
	path: "/petites-missions/$id/",
	getParentRoute: () => Route$207
});
var PetitesMissionsAnnecyIndexRoute = Route$94.update({
	id: "/petites-missions/annecy/",
	path: "/petites-missions/annecy/",
	getParentRoute: () => Route$207
});
var PetitesMissionsBordeauxIndexRoute = Route$93.update({
	id: "/petites-missions/bordeaux/",
	path: "/petites-missions/bordeaux/",
	getParentRoute: () => Route$207
});
var PetitesMissionsCreerIndexRoute = Route$92.update({
	id: "/petites-missions/creer/",
	path: "/petites-missions/creer/",
	getParentRoute: () => Route$207
});
var PetitesMissionsGrenobleIndexRoute = Route$91.update({
	id: "/petites-missions/grenoble/",
	path: "/petites-missions/grenoble/",
	getParentRoute: () => Route$207
});
var PetitesMissionsLilleIndexRoute = Route$90.update({
	id: "/petites-missions/lille/",
	path: "/petites-missions/lille/",
	getParentRoute: () => Route$207
});
var PetitesMissionsLyonIndexRoute = Route$89.update({
	id: "/petites-missions/lyon/",
	path: "/petites-missions/lyon/",
	getParentRoute: () => Route$207
});
var PetitesMissionsMarseilleIndexRoute = Route$88.update({
	id: "/petites-missions/marseille/",
	path: "/petites-missions/marseille/",
	getParentRoute: () => Route$207
});
var PetitesMissionsMontpellierIndexRoute = Route$87.update({
	id: "/petites-missions/montpellier/",
	path: "/petites-missions/montpellier/",
	getParentRoute: () => Route$207
});
var PetitesMissionsNantesIndexRoute = Route$86.update({
	id: "/petites-missions/nantes/",
	path: "/petites-missions/nantes/",
	getParentRoute: () => Route$207
});
var PetitesMissionsNiceIndexRoute = Route$85.update({
	id: "/petites-missions/nice/",
	path: "/petites-missions/nice/",
	getParentRoute: () => Route$207
});
var PetitesMissionsNouveauIndexRoute = Route$84.update({
	id: "/petites-missions/nouveau/",
	path: "/petites-missions/nouveau/",
	getParentRoute: () => Route$207
});
var PetitesMissionsParisIndexRoute = Route$83.update({
	id: "/petites-missions/paris/",
	path: "/petites-missions/paris/",
	getParentRoute: () => Route$207
});
var PetitesMissionsRennesIndexRoute = Route$82.update({
	id: "/petites-missions/rennes/",
	path: "/petites-missions/rennes/",
	getParentRoute: () => Route$207
});
var PetitesMissionsSaintEtienneIndexRoute = Route$81.update({
	id: "/petites-missions/saint-etienne/",
	path: "/petites-missions/saint-etienne/",
	getParentRoute: () => Route$207
});
var PetitesMissionsStrasbourgIndexRoute = Route$80.update({
	id: "/petites-missions/strasbourg/",
	path: "/petites-missions/strasbourg/",
	getParentRoute: () => Route$207
});
var PetitesMissionsToulouseIndexRoute = Route$79.update({
	id: "/petites-missions/toulouse/",
	path: "/petites-missions/toulouse/",
	getParentRoute: () => Route$207
});
var ProfilIdIndexRoute = Route$78.update({
	id: "/profil/$id/",
	path: "/profil/$id/",
	getParentRoute: () => Route$207
});
var ProjetsSlugIndexRoute = Route$77.update({
	id: "/projets/$slug/",
	path: "/projets/$slug/",
	getParentRoute: () => Route$207
});
var ProjetsPublierIndexRoute = Route$76.update({
	id: "/projets/publier/",
	path: "/projets/publier/",
	getParentRoute: () => Route$207
});
var ProprietairesIdIndexRoute = Route$75.update({
	id: "/proprietaires/$id/",
	path: "/proprietaires/$id/",
	getParentRoute: () => Route$207
});
var ProsSlugIndexRoute = Route$74.update({
	id: "/pros/$slug/",
	path: "/pros/$slug/",
	getParentRoute: () => Route$207
});
var QuestionsIdIndexRoute = Route$73.update({
	id: "/questions/$id/",
	path: "/questions/$id/",
	getParentRoute: () => Route$207
});
var QuestionsNouvelleIndexRoute = Route$72.update({
	id: "/questions/nouvelle/",
	path: "/questions/nouvelle/",
	getParentRoute: () => Route$207
});
var RacesSlugIndexRoute = Route$71.update({
	id: "/races/$slug/",
	path: "/races/$slug/",
	getParentRoute: () => Route$207
});
var SortiesSlugIndexRoute = Route$70.update({
	id: "/sorties/$slug/",
	path: "/sorties/$slug/",
	getParentRoute: () => Route$207
});
var SortiesAlertesIndexRoute = Route$69.update({
	id: "/sorties/alertes/",
	path: "/sorties/alertes/",
	getParentRoute: () => Route$207
});
var SortiesProposerIndexRoute = Route$68.update({
	id: "/sorties/proposer/",
	path: "/sorties/proposer/",
	getParentRoute: () => Route$207
});
var TestBadgesLongLabelsIndexRoute = Route$67.update({
	id: "/test/badges-long-labels/",
	path: "/test/badges-long-labels/",
	getParentRoute: () => Route$207
});
var TestEmptyStatesIndexRoute = Route$66.update({
	id: "/test/empty-states/",
	path: "/test/empty-states/",
	getParentRoute: () => Route$207
});
var TestErrorBoundaryIndexRoute = Route$65.update({
	id: "/test/error-boundary/",
	path: "/test/error-boundary/",
	getParentRoute: () => Route$207
});
var TestHeroDistributionIndexRoute = Route$64.update({
	id: "/test/hero-distribution/",
	path: "/test/hero-distribution/",
	getParentRoute: () => Route$207
});
var TestHeroGalleryIndexRoute = Route$63.update({
	id: "/test/hero-gallery/",
	path: "/test/hero-gallery/",
	getParentRoute: () => Route$207
});
var AdminAdminAffinityIndexRoute = Route$62.update({
	id: "/admin/affinity/",
	path: "/admin/affinity/",
	getParentRoute: () => AdminRoute
});
var AdminAdminAlmaIndexRoute = Route$61.update({
	id: "/admin/alma/",
	path: "/admin/alma/",
	getParentRoute: () => AdminRoute
});
var AdminAdminAnalysisRequestsIndexRoute = Route$60.update({
	id: "/admin/analysis-requests/",
	path: "/admin/analysis-requests/",
	getParentRoute: () => AdminRoute
});
var AdminAdminArticlesLongueTraineIndexRoute = Route$59.update({
	id: "/admin/articles-longue-traine/",
	path: "/admin/articles-longue-traine/",
	getParentRoute: () => AdminRoute
});
var AdminAdminArticlesIndexRoute = Route$58.update({
	id: "/admin/articles/",
	path: "/admin/articles/",
	getParentRoute: () => AdminRoute
});
var AdminAdminAssociationsIndexRoute = Route$57.update({
	id: "/admin/associations/",
	path: "/admin/associations/",
	getParentRoute: () => AdminRoute
});
var AdminAdminAuditIndexRoute = Route$56.update({
	id: "/admin/audit/",
	path: "/admin/audit/",
	getParentRoute: () => AdminRoute
});
var AdminAdminBaladesIndexRoute = Route$55.update({
	id: "/admin/balades/",
	path: "/admin/balades/",
	getParentRoute: () => AdminRoute
});
var AdminAdminBreedsIndexRoute = Route$54.update({
	id: "/admin/breeds/",
	path: "/admin/breeds/",
	getParentRoute: () => AdminRoute
});
var AdminAdminBuildInfoIndexRoute = Route$53.update({
	id: "/admin/build-info/",
	path: "/admin/build-info/",
	getParentRoute: () => AdminRoute
});
var AdminAdminCityPagesIndexRoute = Route$52.update({
	id: "/admin/city-pages/",
	path: "/admin/city-pages/",
	getParentRoute: () => AdminRoute
});
var AdminAdminContactMessagesIndexRoute = Route$51.update({
	id: "/admin/contact-messages/",
	path: "/admin/contact-messages/",
	getParentRoute: () => AdminRoute
});
var AdminAdminDemandesSuppressionIndexRoute = Route$50.update({
	id: "/admin/demandes-suppression/",
	path: "/admin/demandes-suppression/",
	getParentRoute: () => AdminRoute
});
var AdminAdminDepartmentsIndexRoute = Route$49.update({
	id: "/admin/departments/",
	path: "/admin/departments/",
	getParentRoute: () => AdminRoute
});
var AdminAdminDiagnosticsIndexRoute = Route$48.update({
	id: "/admin/diagnostics/",
	path: "/admin/diagnostics/",
	getParentRoute: () => AdminRoute
});
var AdminAdminEmailsTransactionnelsIndexRoute = Route$47.update({
	id: "/admin/emails-transactionnels/",
	path: "/admin/emails-transactionnels/",
	getParentRoute: () => AdminRoute
});
var AdminAdminEmailsIndexRoute = Route$46.update({
	id: "/admin/emails/",
	path: "/admin/emails/",
	getParentRoute: () => AdminRoute
});
var AdminAdminEnvoisGroupesIndexRoute = Route$45.update({
	id: "/admin/envois-groupes/",
	path: "/admin/envois-groupes/",
	getParentRoute: () => AdminRoute
});
var AdminAdminErrorsIndexRoute = Route$44.update({
	id: "/admin/errors/",
	path: "/admin/errors/",
	getParentRoute: () => AdminRoute
});
var AdminAdminExperiencesIndexRoute = Route$43.update({
	id: "/admin/experiences/",
	path: "/admin/experiences/",
	getParentRoute: () => AdminRoute
});
var AdminAdminFaqIndexRoute = Route$42.update({
	id: "/admin/faq/",
	path: "/admin/faq/",
	getParentRoute: () => AdminRoute
});
var AdminAdminGuidesIndexRoute = Route$41.update({
	id: "/admin/guides/",
	path: "/admin/guides/",
	getParentRoute: () => AdminRoute
});
var AdminAdminHeroWeightsIndexRoute = Route$40.update({
	id: "/admin/hero-weights/",
	path: "/admin/hero-weights/",
	getParentRoute: () => AdminRoute
});
var AdminAdminLegalIndexRoute = Route$39.update({
	id: "/admin/legal/",
	path: "/admin/legal/",
	getParentRoute: () => AdminRoute
});
var AdminAdminLifecycleIndexRoute = Route$38.update({
	id: "/admin/lifecycle/",
	path: "/admin/lifecycle/",
	getParentRoute: () => AdminRoute
});
var AdminAdminListingsIndexRoute = Route$37.update({
	id: "/admin/listings/",
	path: "/admin/listings/",
	getParentRoute: () => AdminRoute
});
var AdminAdminMessagesIndexRoute = Route$36.update({
	id: "/admin/messages/",
	path: "/admin/messages/",
	getParentRoute: () => AdminRoute
});
var AdminAdminNurturingIndexRoute = Route$35.update({
	id: "/admin/nurturing/",
	path: "/admin/nurturing/",
	getParentRoute: () => AdminRoute
});
var AdminAdminPilotageEntraideIndexRoute = Route$34.update({
	id: "/admin/pilotage-entraide/",
	path: "/admin/pilotage-entraide/",
	getParentRoute: () => AdminRoute
});
var AdminAdminPrerenderIndexRoute = Route$33.update({
	id: "/admin/prerender/",
	path: "/admin/prerender/",
	getParentRoute: () => AdminRoute
});
var AdminAdminReportsIndexRoute = Route$32.update({
	id: "/admin/reports/",
	path: "/admin/reports/",
	getParentRoute: () => AdminRoute
});
var AdminAdminReviewDisputesIndexRoute = Route$31.update({
	id: "/admin/review-disputes/",
	path: "/admin/review-disputes/",
	getParentRoute: () => AdminRoute
});
var AdminAdminReviewsIndexRoute = Route$30.update({
	id: "/admin/reviews/",
	path: "/admin/reviews/",
	getParentRoute: () => AdminRoute
});
var AdminAdminSettingsIndexRoute = Route$29.update({
	id: "/admin/settings/",
	path: "/admin/settings/",
	getParentRoute: () => AdminRoute
});
var AdminAdminSitsManagementIndexRoute = Route$28.update({
	id: "/admin/sits-management/",
	path: "/admin/sits-management/",
	getParentRoute: () => AdminRoute
});
var AdminAdminSkillsIndexRoute = Route$27.update({
	id: "/admin/skills/",
	path: "/admin/skills/",
	getParentRoute: () => AdminRoute
});
var AdminAdminSmallMissionsIndexRoute = Route$26.update({
	id: "/admin/small-missions/",
	path: "/admin/small-missions/",
	getParentRoute: () => AdminRoute
});
var AdminAdminSortiesIndexRoute = Route$25.update({
	id: "/admin/sorties/",
	path: "/admin/sorties/",
	getParentRoute: () => AdminRoute
});
var AdminAdminSubscriptionsIndexRoute = Route$24.update({
	id: "/admin/subscriptions/",
	path: "/admin/subscriptions/",
	getParentRoute: () => AdminRoute
});
var AdminAdminTrafficIndexRoute = Route$23.update({
	id: "/admin/traffic/",
	path: "/admin/traffic/",
	getParentRoute: () => AdminRoute
});
var AdminAdminUsersIndexRoute = Route$22.update({
	id: "/admin/users/",
	path: "/admin/users/",
	getParentRoute: () => AdminRoute
});
var AdminAdminVerificationsIndexRoute = Route$21.update({
	id: "/admin/verifications/",
	path: "/admin/verifications/",
	getParentRoute: () => AdminRoute
});
var MemberAppelCallIdIndexRoute = Route$20.update({
	id: "/appel/$callId/",
	path: "/appel/$callId/",
	getParentRoute: () => MemberRoute
});
var MemberCandidaturesIdIndexRoute = Route$19.update({
	id: "/candidatures/$id/",
	path: "/candidatures/$id/",
	getParentRoute: () => MemberRoute
});
var MemberHouseGuidePropertyIdIndexRoute = Route$18.update({
	id: "/house-guide/$propertyId/",
	path: "/house-guide/$propertyId/",
	getParentRoute: () => MemberRoute
});
var MemberMessagesConversationIdIndexRoute = Route$17.update({
	id: "/messages/$conversationId/",
	path: "/messages/$conversationId/",
	getParentRoute: () => MemberRoute
});
var MemberPropositionsIdIndexRoute = Route$16.update({
	id: "/propositions/$id/",
	path: "/propositions/$id/",
	getParentRoute: () => MemberRoute
});
var MemberReviewSitIdIndexRoute = Route$15.update({
	id: "/review/$sitId/",
	path: "/review/$sitId/",
	getParentRoute: () => MemberRoute
});
var MemberSitsIdIndexRoute = Route$14.update({
	id: "/sits/$id/",
	path: "/sits/$id/",
	getParentRoute: () => MemberRoute
});
var MemberSitsCreateIndexRoute = Route$13.update({
	id: "/sits/create/",
	path: "/sits/create/",
	getParentRoute: () => MemberRoute
});
var ActualitesPagePageIndexRoute = Route$12.update({
	id: "/actualites/page/$page/",
	path: "/actualites/page/$page/",
	getParentRoute: () => Route$207
});
var AnnoncesDemoSlugIndexRoute = Route$11.update({
	id: "/annonces/demo/$slug/",
	path: "/annonces/demo/$slug/",
	getParentRoute: () => Route$207
});
var DevPreviewCockpitsIndexRoute = Route$10.update({
	id: "/dev/preview/cockpits/",
	path: "/dev/preview/cockpits/",
	getParentRoute: () => Route$207
});
var DevPreviewMissionCardsIndexRoute = Route$9.update({
	id: "/dev/preview/mission-cards/",
	path: "/dev/preview/mission-cards/",
	getParentRoute: () => Route$207
});
var DevPreviewOngoingSitHeroIndexRoute = Route$8.update({
	id: "/dev/preview/ongoing-sit-hero/",
	path: "/dev/preview/ongoing-sit-hero/",
	getParentRoute: () => Route$207
});
var ProsCategorieCatSlugIndexRoute = Route$7.update({
	id: "/pros/categorie/$catSlug/",
	path: "/pros/categorie/$catSlug/",
	getParentRoute: () => Route$207
});
var AdminAdminArticlesIdIndexRoute = Route$6.update({
	id: "/admin/articles/$id/",
	path: "/admin/articles/$id/",
	getParentRoute: () => AdminRoute
});
var AdminAdminEnvoisGroupesStatsIndexRoute = Route$5.update({
	id: "/admin/envois-groupes/stats/",
	path: "/admin/envois-groupes/stats/",
	getParentRoute: () => AdminRoute
});
var MemberSitsIdEditIndexRoute = Route$4.update({
	id: "/sits/$id/edit/",
	path: "/sits/$id/edit/",
	getParentRoute: () => MemberRoute
});
var MemberSitsIdRaconterIndexRoute = Route$3.update({
	id: "/sits/$id/raconter/",
	path: "/sits/$id/raconter/",
	getParentRoute: () => MemberRoute
});
var GuidesSlugBaladesWalkSlugIndexRoute = Route$2.update({
	id: "/guides/$slug/balades/$walkSlug/",
	path: "/guides/$slug/balades/$walkSlug/",
	getParentRoute: () => Route$207
});
var ProsCategorieCatSlugVilleSlugIndexRoute = Route$1.update({
	id: "/pros/categorie/$catSlug/$villeSlug/",
	path: "/pros/categorie/$catSlug/$villeSlug/",
	getParentRoute: () => Route$207
});
var AdminRouteChildren = {
	AdminAdminIndexRoute,
	AdminAdminAffinityIndexRoute,
	AdminAdminAlmaIndexRoute,
	AdminAdminAnalysisRequestsIndexRoute,
	AdminAdminArticlesLongueTraineIndexRoute,
	AdminAdminArticlesIndexRoute,
	AdminAdminAssociationsIndexRoute,
	AdminAdminAuditIndexRoute,
	AdminAdminBaladesIndexRoute,
	AdminAdminBreedsIndexRoute,
	AdminAdminBuildInfoIndexRoute,
	AdminAdminCityPagesIndexRoute,
	AdminAdminContactMessagesIndexRoute,
	AdminAdminDemandesSuppressionIndexRoute,
	AdminAdminDepartmentsIndexRoute,
	AdminAdminDiagnosticsIndexRoute,
	AdminAdminEmailsTransactionnelsIndexRoute,
	AdminAdminEmailsIndexRoute,
	AdminAdminEnvoisGroupesIndexRoute,
	AdminAdminErrorsIndexRoute,
	AdminAdminExperiencesIndexRoute,
	AdminAdminFaqIndexRoute,
	AdminAdminGuidesIndexRoute,
	AdminAdminHeroWeightsIndexRoute,
	AdminAdminLegalIndexRoute,
	AdminAdminLifecycleIndexRoute,
	AdminAdminListingsIndexRoute,
	AdminAdminMessagesIndexRoute,
	AdminAdminNurturingIndexRoute,
	AdminAdminPilotageEntraideIndexRoute,
	AdminAdminPrerenderIndexRoute,
	AdminAdminReportsIndexRoute,
	AdminAdminReviewDisputesIndexRoute,
	AdminAdminReviewsIndexRoute,
	AdminAdminSettingsIndexRoute,
	AdminAdminSitsManagementIndexRoute,
	AdminAdminSkillsIndexRoute,
	AdminAdminSmallMissionsIndexRoute,
	AdminAdminSortiesIndexRoute,
	AdminAdminSubscriptionsIndexRoute,
	AdminAdminTrafficIndexRoute,
	AdminAdminUsersIndexRoute,
	AdminAdminVerificationsIndexRoute,
	AdminAdminArticlesIdIndexRoute,
	AdminAdminEnvoisGroupesStatsIndexRoute
};
var AdminRouteWithChildren = AdminRoute._addFileChildren(AdminRouteChildren);
var MemberRouteChildren = {
	MemberFavorisIndexRoute,
	MemberMesAvisIndexRoute,
	MemberMesCandidaturesIndexRoute,
	MemberMessagesIndexRoute,
	MemberMonAbonnementIndexRoute,
	MemberMonSecteurIndexRoute,
	MemberNotificationsIndexRoute,
	MemberOwnerProfileIndexRoute,
	MemberProfileIndexRoute,
	MemberRecompensesIndexRoute,
	MemberSettingsIndexRoute,
	MemberSitsIndexRoute,
	MemberAppelCallIdIndexRoute,
	MemberCandidaturesIdIndexRoute,
	MemberHouseGuidePropertyIdIndexRoute,
	MemberMessagesConversationIdIndexRoute,
	MemberPropositionsIdIndexRoute,
	MemberReviewSitIdIndexRoute,
	MemberSitsIdIndexRoute,
	MemberSitsCreateIndexRoute,
	MemberSitsIdEditIndexRoute,
	MemberSitsIdRaconterIndexRoute
};
var rootRouteChildren = {
	IndexRoute,
	AdminRoute: AdminRouteWithChildren,
	MemberRoute: MemberRoute._addFileChildren(MemberRouteChildren),
	ArriveeSplatRoute,
	AProposIndexRoute,
	AccesIndexRoute,
	ActualitesIndexRoute,
	AlmaIndexRoute,
	AnnoncesIndexRoute,
	ArticlesIndexRoute,
	AssociationsIndexRoute,
	AuthIndexRoute,
	BaladesIndexRoute,
	BienvenueIndexRoute,
	BlogIndexRoute,
	CgsIndexRoute,
	CguIndexRoute,
	ConfidentialiteIndexRoute,
	ConnexionIndexRoute,
	ConseilsIndexRoute,
	ContactIndexRoute,
	CookiesIndexRoute,
	DashboardIndexRoute,
	DepartementIndexRoute,
	DepartementsIndexRoute,
	DevenirHomeSitterIndexRoute,
	EmailPreferencesIndexRoute,
	EntraideIndexRoute,
	FaqIndexRoute,
	FbIndexRoute,
	ForgotPasswordIndexRoute,
	GardesIndexRoute,
	GardienUrgenceIndexRoute,
	GardiennageMaisonQuebecIndexRoute,
	GoIndexRoute,
	GradesIndexRoute,
	GuideIndexRoute,
	GuidesIndexRoute,
	HouseSittingIndexRoute,
	IgIndexRoute,
	InscriptionIndexRoute,
	LoginIndexRoute,
	MaLigneIndexRoute,
	MaPeriodeIndexRoute,
	MentionsLegalesIndexRoute,
	MessagerieIndexRoute,
	MonProfilIndexRoute,
	MotDePasseOublieIndexRoute,
	ObservatoireGardeAnimauxIndexRoute,
	ObservatoireIndexRoute,
	ParametresIndexRoute,
	ParrainageIndexRoute,
	PetitesMissionsIndexRoute,
	PlancheBadgesIndexRoute,
	PreferencesEmailIndexRoute,
	ProfilIndexRoute,
	ProjetsIndexRoute,
	ProsAnimaliersIndexRoute,
	ProsIndexRoute,
	PublierIndexRoute,
	QuestionsIndexRoute,
	RacesIndexRoute,
	RechercheGardiensIndexRoute,
	RechercheIndexRoute,
	RegisterIndexRoute,
	ResetPasswordIndexRoute,
	RessourcesIndexRoute,
	SeConnecterIndexRoute,
	SearchIndexRoute,
	SortiesIndexRoute,
	TableauDeBordIndexRoute,
	TarifsIndexRoute,
	TestAccordIndexRoute,
	TiktokIndexRoute,
	UnsubscribeIndexRoute,
	YtIndexRoute,
	ActualitesSlugIndexRoute,
	ActualitesInventaireGuardiensFranceIndexRoute,
	AnnonceNoelTokenIndexRoute,
	AnnoncesIdIndexRoute,
	AnnoncesInternationalIndexRoute,
	ArticlesSlugIndexRoute,
	AssociationsSlugIndexRoute,
	AuteursSlugIndexRoute,
	AuthConfirmIndexRoute,
	BaladesPartagerIndexRoute,
	BlogSlugIndexRoute,
	CandidatureReponseIndexRoute,
	DepartementSlugIndexRoute,
	EntraideChoisirIndexRoute,
	EntraideJePeuxIndexRoute,
	GardiensIdIndexRoute,
	GuideSlugIndexRoute,
	GuidesSlugIndexRoute,
	HouseSittingSlugIndexRoute,
	MaLigneTokenIndexRoute,
	MaPeriodeTokenIndexRoute,
	OnboardingAffinityIndexRoute,
	PetitesMissionsIdIndexRoute,
	PetitesMissionsAnnecyIndexRoute,
	PetitesMissionsBordeauxIndexRoute,
	PetitesMissionsCreerIndexRoute,
	PetitesMissionsGrenobleIndexRoute,
	PetitesMissionsLilleIndexRoute,
	PetitesMissionsLyonIndexRoute,
	PetitesMissionsMarseilleIndexRoute,
	PetitesMissionsMontpellierIndexRoute,
	PetitesMissionsNantesIndexRoute,
	PetitesMissionsNiceIndexRoute,
	PetitesMissionsNouveauIndexRoute,
	PetitesMissionsParisIndexRoute,
	PetitesMissionsRennesIndexRoute,
	PetitesMissionsSaintEtienneIndexRoute,
	PetitesMissionsStrasbourgIndexRoute,
	PetitesMissionsToulouseIndexRoute,
	ProfilIdIndexRoute,
	ProjetsSlugIndexRoute,
	ProjetsPublierIndexRoute,
	ProprietairesIdIndexRoute,
	ProsSlugIndexRoute,
	QuestionsIdIndexRoute,
	QuestionsNouvelleIndexRoute,
	RacesSlugIndexRoute,
	SortiesSlugIndexRoute,
	SortiesAlertesIndexRoute,
	SortiesProposerIndexRoute,
	TestBadgesLongLabelsIndexRoute,
	TestEmptyStatesIndexRoute,
	TestErrorBoundaryIndexRoute,
	TestHeroDistributionIndexRoute,
	TestHeroGalleryIndexRoute,
	ActualitesPagePageIndexRoute,
	AnnoncesDemoSlugIndexRoute,
	DevPreviewCockpitsIndexRoute,
	DevPreviewMissionCardsIndexRoute,
	DevPreviewOngoingSitHeroIndexRoute,
	ProsCategorieCatSlugIndexRoute,
	GuidesSlugBaladesWalkSlugIndexRoute,
	ProsCategorieCatSlugVilleSlugIndexRoute
};
var routeTree = Route$207._addFileChildren(rootRouteChildren)._addFileTypes();
/**
* Paramètres d'adresse écrits et lus comme sur l'ancien site (react-router) : des chaînes, sans
* JSON. Par défaut, TanStack Router écrit les valeurs en JSON, et une chaîne qui ressemble à un
* nombre part entre guillemets (`?periode=%2230%22`) ; les pages relisent la chaîne brute et ne
* reconnaissent plus la valeur (constat du 20/12/2026 sur /admin/traffic, « 30 j » sans effet).
*/
function parsePlainSearch(searchStr) {
	const out = {};
	new URLSearchParams(searchStr.startsWith("?") ? searchStr.slice(1) : searchStr).forEach((value, key) => {
		out[key] = value;
	});
	return out;
}
function stringifyPlainSearch(search) {
	const params = new URLSearchParams();
	for (const [key, value] of Object.entries(search ?? {})) {
		if (value === void 0 || value === null) continue;
		if (Array.isArray(value)) value.forEach((item) => params.append(key, String(item)));
		else params.set(key, typeof value === "object" ? JSON.stringify(value) : String(value));
	}
	const text = params.toString();
	return text ? `?${text}` : "";
}
var getRouter = () => {
	const queryClient = new QueryClient({ defaultOptions: {
		queries: {
			staleTime: 3e5,
			gcTime: 6e5,
			refetchOnWindowFocus: false,
			retry: 1
		},
		mutations: { onError: (error) => {
			console.error("[Mutation error]", error);
			reportError(error, { source: "react-query-mutation" });
			import("../_libs/sonner.mjs").then((n) => n.n).then((m) => m.toast.error("Une erreur est survenue. Veuillez réessayer.")).catch(() => {});
		} }
	} });
	const ssrStore = getSsrStore();
	if (ssrStore) {
		if (ssrStore.dehydrated) hydrate(queryClient, ssrStore.dehydrated);
		ssrStore.client = queryClient;
	} else {
		const fromServer = readClientDehydratedState();
		if (fromServer) hydrate(queryClient, fromServer);
	}
	if (typeof window !== "undefined") registerAppQueryClient(queryClient);
	return createRouter({
		routeTree,
		context: { queryClient },
		scrollRestoration: true,
		defaultPreloadStaleTime: 0,
		parseSearch: parsePlainSearch,
		stringifySearch: stringifyPlainSearch
	});
};
//#endregion
export { getRouter, parsePlainSearch, stringifyPlainSearch };
