import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { n as clearAppQueryCache, r as getAppQueryClient } from "./appQueryClient-4f2i5rmK.mjs";
import { n as getSignupRedirectUrl } from "./authRedirect-BIRyudYu.mjs";
import { n as cleanupPushOnLogoutLazy, r as reconcilePushSessionLazy } from "./pushSession-CDWD3U3Q.mjs";
import { o as reportSignupConversion } from "./cookieConsent-B_6Kwywx.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { a as recordPendingSignupSource, r as getSignupSource } from "./signupSource-BOTczUEI.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AuthContext-DiC29hUm.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var MY_PROFILE_STALE_MS = 3e5;
var qc = () => getAppQueryClient();
var SOURCES = {
	"my-profile": {
		table: "profiles",
		col: "id"
	},
	"my-sitter-profile": {
		table: "sitter_profiles",
		col: "user_id"
	},
	"my-owner-profile": {
		table: "owner_profiles",
		col: "user_id"
	},
	"my-public-profile": {
		table: "public_profiles",
		col: "id"
	}
};
async function readRaw(kind, userId) {
	const { table, col } = SOURCES[kind];
	const { data, error } = await supabase.from(table).select("*").eq(col, userId).maybeSingle();
	if (error) throw error;
	return {
		data: data ?? null,
		error: null
	};
}
async function readCached(kind, userId, opts) {
	try {
		const client = qc();
		if (!client) return await readRaw(kind, userId);
		return await client.fetchQuery({
			queryKey: [kind, userId],
			queryFn: () => readRaw(kind, userId),
			staleTime: opts?.fresh ? 0 : MY_PROFILE_STALE_MS
		});
	} catch (error) {
		return {
			data: null,
			error
		};
	}
}
var fetchMyProfile = (userId, opts) => readCached("my-profile", userId, opts);
var fetchMySitterProfile = (userId, opts) => readCached("my-sitter-profile", userId, opts);
var fetchMyOwnerProfile = (userId, opts) => readCached("my-owner-profile", userId, opts);
/**
* `fresh: true` relit la base (écrans d'édition, AuthContext) et rafraîchit
* le cache pour tous les autres lecteurs.
*/
/** Met à jour le cache après une écriture, sans relire la base. */
function patchMyProfileCache(userId, patch, kind = "my-profile") {
	const client = qc();
	if (!client) return;
	client.setQueryData([kind, userId], (prev) => prev?.data ? {
		data: {
			...prev.data,
			...patch
		},
		error: null
	} : prev);
}
/** Force la relecture au prochain appel (après une écriture complexe). */
function invalidateMyProfile(userId, kind = "my-profile") {
	qc()?.invalidateQueries({ queryKey: [kind, userId] });
}
/**
* Lot PUB1 (07/11/2026) : après l'enregistrement du questionnaire (affinité,
* arrivée), les trois lectures du statut d'onboarding sont relues. Sans cela,
* la porte relisait le cache de 5 minutes et renvoyait au questionnaire juste
* rempli : 52 personnes sur 193 du 01/10 au 07/11/2026, dont Christophe deux
* fois en sept secondes le 26/10.
*/
async function invalidateMyOnboardingStatus(userId) {
	const client = qc();
	if (!client) return;
	await Promise.all([
		"my-profile",
		"my-sitter-profile",
		"my-owner-profile"
	].map((kind) => client.invalidateQueries({ queryKey: [kind, userId] })));
}
function useMyProfile(userId) {
	return useQuery({
		queryKey: ["my-profile", userId],
		queryFn: () => readRaw("my-profile", userId),
		enabled: !!userId,
		staleTime: MY_PROFILE_STALE_MS,
		select: (r) => r.data
	});
}
/**
* Lot RCH13 (13/12/2026) : identité stable du profil de session.
*
* Au démarrage d'une session enregistrée, le profil est relu deux à trois
* fois (INITIAL_SESSION, getSession, TOKEN_REFRESHED). Chaque lecture créait
* un nouvel objet `user`, et une trentaine de composants dont l'effet dépend
* de `user` relançaient leurs lectures, la fiche d'annonce repassant même en
* chargement. Un profil identique garde le même objet.
*/
function sameProfile(a, b) {
	if (a === b) return true;
	if (!a || !b) return false;
	try {
		return JSON.stringify(a) === JSON.stringify(b);
	} catch {
		return false;
	}
}
/** Le profil précédent quand rien n'a changé, sinon le nouveau. */
function stableProfile(prev, next) {
	return prev && sameProfile(prev, next) ? prev : next;
}
var STORAGE_KEY = "guardiens.oauth.log";
var TRACE_KEY = "guardiens.oauth.trace";
var START_KEY = "guardiens.oauth.start";
function safeSession() {
	try {
		return typeof window !== "undefined" ? window.sessionStorage : null;
	} catch {
		return null;
	}
}
function readBuffer() {
	const s = safeSession();
	if (!s) return [];
	try {
		const raw = s.getItem(STORAGE_KEY);
		return raw ? JSON.parse(raw) : [];
	} catch {
		return [];
	}
}
function writeBuffer(entries) {
	const s = safeSession();
	if (!s) return;
	try {
		s.setItem(STORAGE_KEY, JSON.stringify(entries.slice(-50)));
	} catch {}
}
function genTraceId() {
	return `oa_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}
/**
* Démarre (ou redémarre) un flux OAuth : génère un trace_id et fixe t0.
* À appeler au tout début du handler de clic sur le bouton Google.
*/
function startOAuthFlow(source) {
	const s = safeSession();
	const traceId = genTraceId();
	const start = Date.now();
	if (s) try {
		s.setItem(TRACE_KEY, traceId);
		s.setItem(START_KEY, String(start));
	} catch {}
	logOAuthStage("init", source);
	return traceId;
}
/**
* Récupère le trace_id en cours (après redirect Google → retour sur l'origin).
* Renvoie `null` si aucun flux n'est actif (l'utilisateur n'a pas cliqué Google).
*/
function getOAuthTraceId() {
	const s = safeSession();
	if (!s) return null;
	try {
		return s.getItem(TRACE_KEY);
	} catch {
		return null;
	}
}
function getStartTs() {
	const s = safeSession();
	if (!s) return Date.now();
	try {
		const raw = s.getItem(START_KEY);
		return raw ? Number(raw) : Date.now();
	} catch {
		return Date.now();
	}
}
/**
* Logge une étape du flux OAuth. No-op si aucun flux n'a été démarré
* (sauf pour `init` qui démarre lui-même le flux via `startOAuthFlow`).
*
* @param stage  Étape normalisée du flux.
* @param source Page/contexte d'émission ("/login", "/inscription", "auth-context").
* @param data   Métadonnées non-sensibles (jamais d'email, jamais de token).
*/
function logOAuthStage(stage, source, data) {
	const traceId = getOAuthTraceId() ?? "no-trace";
	const now = Date.now();
	const entry = {
		ts: new Date(now).toISOString(),
		delta_ms: now - getStartTs(),
		trace_id: traceId,
		stage,
		source,
		data
	};
	const buf = readBuffer();
	buf.push(entry);
	writeBuffer(buf);
	try {
		const fn = console[(stage === "error" ? "console.warn" : "console.info") === "console.warn" ? "warn" : "info"];
		fn?.(`[oauth] ${stage.padEnd(20)} +${String(entry.delta_ms).padStart(5)}ms trace=${traceId} src=${source}`, data ?? "");
	} catch {}
}
/**
* Termine proprement un flux OAuth (succès ou abandon volontaire).
* Conserve le buffer pour debug, mais libère le trace_id pour qu'un
* prochain clic démarre un nouveau flux propre.
*/
function endOAuthFlow(reason = "success") {
	logOAuthStage(reason === "error" ? "error" : "navigated", "auth-context", { end_reason: reason });
	const s = safeSession();
	if (!s) return;
	try {
		s.removeItem(TRACE_KEY);
		s.removeItem(START_KEY);
	} catch {}
}
/**
* Lot 0 : rôle choisi avant une inscription Google.
*
* Google ne transmet pas les métadonnées d'inscription : le rôle est gardé
* en localStorage (avec horodatage) et dans l'URL de retour, puis appliqué
* au retour par la fonction apply_signup_role, qui ne touche qu'un profil
* créé il y a moins de 30 minutes sans rôle déclaré. Un membre existant
* qui se reconnecte garde donc son rôle.
*/
var SIGNUP_ROLE_KEY = "guardiens_signup_role";
var SIGNUP_ROLE_PARAM = "signup_role";
var MAX_AGE_MS$1 = 18e5;
var isRole = (v) => v === "owner" || v === "sitter" || v === "both";
function rememberSignupRole(role, now = Date.now()) {
	try {
		localStorage.setItem(SIGNUP_ROLE_KEY, JSON.stringify({
			role,
			at: now
		}));
	} catch {}
}
/** Ajoute ?signup_role= à une destination relative ou absolue. */
function withSignupRoleParam(target, role) {
	return `${target}${target.includes("?") ? "&" : "?"}${SIGNUP_ROLE_PARAM}=${role}`;
}
function readPendingSignupRole(now = Date.now()) {
	try {
		const raw = localStorage.getItem(SIGNUP_ROLE_KEY);
		if (raw) {
			const parsed = JSON.parse(raw);
			if (isRole(parsed.role) && typeof parsed.at === "number" && now - parsed.at < MAX_AGE_MS$1) return parsed.role;
		}
	} catch {}
	try {
		const fromUrl = new URLSearchParams(window.location.search).get(SIGNUP_ROLE_PARAM);
		if (isRole(fromUrl)) return fromUrl;
	} catch {}
	return null;
}
function clearPendingSignupRole() {
	try {
		localStorage.removeItem(SIGNUP_ROLE_KEY);
	} catch {}
	try {
		const url = new URL(window.location.href);
		if (url.searchParams.has("signup_role")) {
			url.searchParams.delete(SIGNUP_ROLE_PARAM);
			window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
		}
	} catch {}
}
/**
* À appeler avant la lecture du profil d'une session. Sans rôle en attente,
* aucun appel réseau. Le serveur décide seul si le rôle s'applique.
*/
async function applyPendingSignupRole() {
	const role = readPendingSignupRole();
	if (!role) return false;
	let applied = false;
	try {
		const { data, error } = await supabase.rpc("apply_signup_role", { p_role: role });
		applied = !error && data === true;
	} catch {}
	clearPendingSignupRole();
	if (applied) trackEvent("signup_role_applied", {
		source: "oauth_return",
		metadata: {
			role,
			method: "google"
		}
	});
	return applied;
}
/** A confirmed first sign-in, not a later login or a role switch. */
function reportConfirmedOwnerSignup(user, role, now = Date.now()) {
	if (role !== "owner" && role !== "both") return;
	const confirmed = Date.parse(user.email_confirmed_at ?? "");
	const signedIn = Date.parse(user.last_sign_in_at ?? "");
	if (!Number.isFinite(confirmed) || !Number.isFinite(signedIn)) return;
	if (now < confirmed || now - confirmed > 3e5) return;
	if (Math.abs(signedIn - confirmed) > 6e4) return;
	if (reportSignupConversion(user.id)) trackEvent("ads_signup_conversion_sent", {
		source: "google_ads",
		metadata: { role }
	});
}
/**
* Lot J1 : preuve d'acceptation des textes légaux.
*
* Inscription par email : la case cochée part dans les métadonnées
* (LEGAL_ACCEPTED_SIGNUP), un trigger serveur écrit la trace.
* Google ne transmet pas les métadonnées : la source est gardée ici, avec
* horodatage, puis transmise au retour par record_my_legal_acceptance. Le
* serveur choisit seul les versions et refuse une acceptation Google pour un
* compte de plus de 30 minutes. Sans source en attente, aucun appel réseau.
*/
var LEGAL_ACCEPTANCE_KEY = "guardiens_legal_acceptance";
/** Valeur des métadonnées d'inscription lue par le trigger serveur. */
var LEGAL_ACCEPTED_SIGNUP = "signup";
var MAX_AGE_MS = 18e5;
var isSource = (v) => v === "signup_google" || v === "login_google" || v === "reaccept";
function rememberLegalAcceptance(source, now = Date.now()) {
	try {
		localStorage.setItem(LEGAL_ACCEPTANCE_KEY, JSON.stringify({
			source,
			at: now
		}));
	} catch {}
}
function readPendingLegalAcceptance(now = Date.now()) {
	try {
		const raw = localStorage.getItem(LEGAL_ACCEPTANCE_KEY);
		if (!raw) return null;
		const parsed = JSON.parse(raw);
		if (isSource(parsed.source) && typeof parsed.at === "number" && now - parsed.at < MAX_AGE_MS) return parsed.source;
	} catch {}
	return null;
}
function clearPendingLegalAcceptance() {
	try {
		localStorage.removeItem(LEGAL_ACCEPTANCE_KEY);
	} catch {}
}
/**
* À appeler quand une session est établie. Jamais bloquant : un échec laisse
* la session intacte et la source en attente est effacée.
*/
var inflight = null;
/**
* Lot J2b : la porte de réacceptation attend la trace Google en cours avant
* de demander les documents à accepter (un nouvel inscrit les a déjà acceptés).
*/
function legalAcceptanceSettled() {
	return inflight ?? Promise.resolve();
}
function applyPendingLegalAcceptance() {
	inflight = applyPendingLegalAcceptanceNow();
	return inflight;
}
async function applyPendingLegalAcceptanceNow() {
	const source = readPendingLegalAcceptance();
	if (!source) {
		clearPendingLegalAcceptance();
		return false;
	}
	let recorded = false;
	try {
		const { data, error } = await supabase.rpc("record_my_legal_acceptance", { p_source: source });
		recorded = !error && data === true;
	} catch {}
	clearPendingLegalAcceptance();
	return recorded;
}
var AuthContext = (0, import_react.createContext)(void 0);
var AuthTimeoutError = class extends Error {
	constructor() {
		super("Auth timeout");
		this.name = "AuthTimeoutError";
	}
};
var isAuthTimeoutError = (error) => error instanceof AuthTimeoutError;
var isInvalidSessionError = (error) => {
	if (!error || typeof error !== "object") return false;
	const candidate = error;
	const details = `${candidate.code ?? ""} ${candidate.name ?? ""} ${candidate.message ?? ""}`.toLowerCase();
	return candidate.status === 401 || details.includes("jwt expired") || details.includes("invalid jwt") || details.includes("invalid token") || details.includes("session_not_found") || details.includes("session not found");
};
/**
* Détection synchrone d'un token Supabase persistant en localStorage.
* Utilisée en initialisation paresseuse de `hasSession`, pour que le premier
* rendu connaisse déjà la présence probable d'une session (pas de permutation
* de coquille après le premier paint). Protégée pour le SSR et le prerender.
*/
var detectPersistedToken = () => {
	try {
		if (typeof window === "undefined" || !window.localStorage) return false;
		for (let i = 0; i < window.localStorage.length; i++) {
			const key = window.localStorage.key(i);
			if (key && /^sb-.*-auth-token$/.test(key)) {
				const raw = window.localStorage.getItem(key);
				if (raw && raw.length > 2) return true;
			}
		}
	} catch {
		return false;
	}
	return false;
};
var mapProfile = (profile, authEmail) => ({
	id: profile.id,
	email: authEmail || profile.email || "",
	role: profile.role,
	firstName: profile.first_name || "",
	lastName: profile.last_name || "",
	avatarUrl: profile.avatar_url || void 0,
	profileCompletion: profile.profile_completion || 0,
	identityVerified: profile.identity_verified || false,
	isFounder: profile.is_founder || false,
	onboardingCompleted: profile.onboarding_completed || false,
	onboardingMinimalCompleted: profile.onboarding_minimal_completed ?? false,
	onboardingDismissedAt: profile.onboarding_dismissed_at || null
});
var AuthProvider = ({ children }) => {
	const [user, setUser] = (0, import_react.useState)(null);
	const [activeRole, setActiveRoleState] = (0, import_react.useState)(() => {
		let saved = null;
		try {
			saved = localStorage.getItem("guardiens_active_role");
		} catch {
			saved = null;
		}
		return saved === "owner" || saved === "sitter" ? saved : "sitter";
	});
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [hasSession, setHasSession] = (0, import_react.useState)(() => detectPersistedToken());
	const [authChecked, setAuthChecked] = (0, import_react.useState)(false);
	const [profileError, setProfileError] = (0, import_react.useState)(false);
	const [authTimeout, setAuthTimeout] = (0, import_react.useState)(false);
	const roleInitialized = (0, import_react.useRef)(false);
	const userRef = (0, import_react.useRef)(null);
	const settledRef = (0, import_react.useRef)(false);
	const clearInvalidSession = (0, import_react.useCallback)(() => {
		settledRef.current = true;
		userRef.current = null;
		setUser(null);
		setHasSession(false);
		setAuthChecked(true);
		setProfileError(false);
		setAuthTimeout(false);
		setLoading(false);
		roleInitialized.current = false;
		supabase.auth.signOut({ scope: "local" }).catch(() => {});
	}, []);
	const activeRoleRef = (0, import_react.useRef)(activeRole);
	activeRoleRef.current = activeRole;
	const switchRole = (0, import_react.useCallback)((role, source = "autre") => {
		const from = activeRoleRef.current;
		activeRoleRef.current = role;
		setActiveRoleState(role);
		try {
			localStorage.setItem("guardiens_active_role", role);
		} catch {}
		if (from !== role) import("./analytics-B-PSPMub.mjs").then((n) => n.t).then((n) => n.t).then((m) => m.trackEvent("active_role_switched", { metadata: {
			from,
			to: role,
			source
		} })).catch(() => {});
	}, []);
	const setActiveRole = switchRole;
	const checkFounderExpiry = (0, import_react.useCallback)(async (userId, isFounder) => {
		if (!isFounder) return;
		if (/* @__PURE__ */ new Date() <= /* @__PURE__ */ new Date("2026-09-30T23:59:59Z")) return;
		const { data: subs } = await supabase.from("subscriptions").select("status").eq("user_id", userId).eq("status", "active").limit(1);
		if (subs && subs.length > 0) return;
	}, []);
	const fetchProfile = (0, import_react.useCallback)(async (supabaseUser) => {
		setAuthTimeout(false);
		await applyPendingSignupRole();
		applyPendingLegalAcceptance();
		recordPendingSignupSource(supabaseUser);
		const profileRequest = fetchMyProfile(supabaseUser.id, { fresh: true });
		let timeoutId;
		const profileTimeout = new Promise((_, reject) => {
			timeoutId = window.setTimeout(() => reject(new AuthTimeoutError()), 8e3);
		});
		let result;
		try {
			result = await Promise.race([profileRequest, profileTimeout]);
		} catch (error) {
			if (isAuthTimeoutError(error)) {
				setAuthChecked(true);
				setAuthTimeout(true);
				setLoading(false);
			}
			throw error;
		} finally {
			if (timeoutId !== void 0) window.clearTimeout(timeoutId);
		}
		const { data, error } = result;
		if (error || !data) throw error ?? /* @__PURE__ */ new Error("Profil introuvable");
		if (data) {
			const profile = stableProfile(userRef.current, mapProfile(data, supabaseUser.email));
			reportConfirmedOwnerSignup(supabaseUser, profile.role);
			userRef.current = profile;
			setUser(profile);
			setProfileError(false);
			setAuthTimeout(false);
			if (!roleInitialized.current) {
				roleInitialized.current = true;
				let saved = null;
				try {
					saved = localStorage.getItem("guardiens_active_role");
				} catch {
					saved = null;
				}
				if (saved === "owner" || saved === "sitter") if (profile.role === "both" || profile.role === saved) setActiveRoleState(saved);
				else {
					const defaultRole = profile.role === "sitter" ? "sitter" : "owner";
					setActiveRoleState(defaultRole);
					try {
						localStorage.setItem("guardiens_active_role", defaultRole);
					} catch {}
				}
				else {
					const defaultRole = profile.role === "sitter" ? "sitter" : "owner";
					setActiveRoleState(defaultRole);
					try {
						localStorage.setItem("guardiens_active_role", defaultRole);
					} catch {}
				}
			}
			checkFounderExpiry(data.id, data.is_founder).catch(() => {});
		}
	}, [checkFounderExpiry]);
	(0, import_react.useEffect)(() => {
		if (getOAuthTraceId()) logOAuthStage("callback_returned", "auth-context", { href_path: typeof window !== "undefined" ? window.location.pathname : null });
		const hasPersistedToken = detectPersistedToken();
		settledRef.current = false;
		const markChecked = (session) => {
			settledRef.current = true;
			setHasSession(session);
			setAuthChecked(true);
			setAuthTimeout(false);
		};
		const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
			if (session?.user) {
				reconcilePushSessionLazy(session.user.id);
				markChecked(true);
				if (getOAuthTraceId()) logOAuthStage("session_set", "auth-context", {
					event,
					provider: session.user.app_metadata?.provider ?? null
				});
				setTimeout(async () => {
					try {
						await fetchProfile(session.user);
						setHasSession(true);
						setAuthChecked(true);
						setProfileError(false);
						if (getOAuthTraceId()) {
							logOAuthStage("user_endpoint_ok", "auth-context");
							endOAuthFlow("success");
						}
					} catch (error) {
						if (isAuthTimeoutError(error)) return;
						if (isInvalidSessionError(error)) clearInvalidSession();
						else {
							setHasSession(true);
							setAuthChecked(true);
							setProfileError(true);
						}
					} finally {
						setLoading(false);
					}
				}, 0);
			} else {
				if (event === "INITIAL_SESSION" && hasPersistedToken && !settledRef.current) return;
				markChecked(false);
				reconcilePushSessionLazy();
				userRef.current = null;
				setUser(null);
				setProfileError(false);
				roleInitialized.current = false;
				setLoading(false);
			}
		});
		supabase.auth.getSession().then(async ({ data: { session } }) => {
			if (session?.user) {
				markChecked(true);
				try {
					await fetchProfile(session.user);
					setHasSession(true);
					setAuthChecked(true);
					setProfileError(false);
				} catch (error) {
					if (isAuthTimeoutError(error)) return;
					if (isInvalidSessionError(error)) clearInvalidSession();
					else {
						setHasSession(true);
						setAuthChecked(true);
						setProfileError(true);
					}
				}
			} else {
				markChecked(false);
				setProfileError(false);
			}
			setLoading(false);
		}).catch((error) => {
			if (isInvalidSessionError(error) || !hasPersistedToken) clearInvalidSession();
			else {
				setHasSession(false);
				setAuthChecked(true);
				setAuthTimeout(true);
			}
			setLoading(false);
		});
		const safety = window.setTimeout(() => {
			if (!hasPersistedToken && !settledRef.current && !userRef.current) {
				setAuthChecked(true);
				setHasSession(false);
				setLoading(false);
			}
		}, 1500);
		const extendedSafety = window.setTimeout(() => {
			if (hasPersistedToken && !settledRef.current && !userRef.current) {
				setHasSession(false);
				setAuthChecked(true);
				setAuthTimeout(true);
				setLoading(false);
			}
		}, 8e3);
		return () => {
			subscription.unsubscribe();
			window.clearTimeout(safety);
			window.clearTimeout(extendedSafety);
		};
	}, [clearInvalidSession, fetchProfile]);
	const login = (0, import_react.useCallback)(async (email, password) => {
		setLoading(true);
		try {
			const { data, error } = await supabase.auth.signInWithPassword({
				email,
				password
			});
			if (error) throw error;
			if (data.user) try {
				await fetchProfile(data.user);
			} catch (error) {
				if (isAuthTimeoutError(error)) return;
				if (isInvalidSessionError(error)) clearInvalidSession();
				else {
					setHasSession(true);
					setAuthChecked(true);
					setProfileError(true);
				}
			}
		} finally {
			setLoading(false);
		}
	}, [clearInvalidSession, fetchProfile]);
	const register = (0, import_react.useCallback)(async (email, password, role, nextPath, arrivalIntent) => {
		const signupSource = getSignupSource();
		const { data, error } = await supabase.auth.signUp({
			email,
			password,
			options: {
				emailRedirectTo: getSignupRedirectUrl(nextPath),
				data: {
					role,
					legal_accepted: LEGAL_ACCEPTED_SIGNUP,
					...arrivalIntent ? { arrival_intent: arrivalIntent } : {},
					...signupSource ? { signup_source: signupSource } : {}
				}
			}
		});
		if (error) throw error;
		if (data.user && (!data.user.identities || data.user.identities.length === 0)) throw new Error("User already registered");
		if (data.user) {
			const signupUserId = data.user.id;
			import("./analytics-B-PSPMub.mjs").then((n) => n.t).then((n) => n.t).then(({ trackEvent }) => trackEvent("signup_visit_linked", {
				metadata: {
					signup_user_id: signupUserId,
					role
				},
				anonymous: true
			})).catch(() => void 0);
			if (data.session) {
				await supabase.from("profiles").update({ role }).eq("id", data.user.id);
				if (role === "sitter" || role === "both") await supabase.from("sitter_profiles").upsert({ user_id: data.user.id }, { onConflict: "user_id" });
				if (role === "owner" || role === "both") await supabase.from("owner_profiles").upsert({ user_id: data.user.id }, { onConflict: "user_id" });
			}
			const initialActive = role === "sitter" ? "sitter" : "owner";
			try {
				localStorage.setItem("guardiens_active_role", initialActive);
			} catch {}
			setActiveRoleState(initialActive);
		}
		return data;
	}, []);
	const logout = (0, import_react.useCallback)(async () => {
		await cleanupPushOnLogoutLazy(userRef.current?.id);
		try {
			localStorage.removeItem("guardiens_active_role");
		} catch {}
		userRef.current = null;
		setUser(null);
		setHasSession(false);
		setProfileError(false);
		setAuthTimeout(false);
		roleInitialized.current = false;
		clearAppQueryCache();
		await supabase.auth.signOut();
	}, []);
	const refreshProfile = (0, import_react.useCallback)(async () => {
		const { data: { session } } = await supabase.auth.getSession();
		if (session?.user) try {
			await fetchProfile(session.user);
		} catch (error) {
			if (isAuthTimeoutError(error)) throw error;
			if (isInvalidSessionError(error)) clearInvalidSession();
			else {
				setHasSession(true);
				setProfileError(true);
			}
			throw error;
		}
	}, [clearInvalidSession, fetchProfile]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthContext.Provider, {
		value: {
			user,
			activeRole,
			isAuthenticated: !!user || hasSession && authChecked && !authTimeout,
			loading,
			hasSession,
			authChecked,
			profileError,
			authTimeout,
			switchRole,
			setActiveRole,
			login,
			register,
			logout,
			refreshProfile
		},
		children
	});
};
var useAuth = () => {
	const context = (0, import_react.useContext)(AuthContext);
	if (!context) throw new Error("useAuth must be used within an AuthProvider");
	return context;
};
//#endregion
export { fetchMySitterProfile as a, legalAcceptanceSettled as c, rememberLegalAcceptance as d, rememberSignupRole as f, withSignupRoleParam as g, useMyProfile as h, fetchMyProfile as i, logOAuthStage as l, useAuth as m, endOAuthFlow as n, invalidateMyOnboardingStatus as o, startOAuthFlow as p, fetchMyOwnerProfile as r, invalidateMyProfile as s, AuthProvider as t, patchMyProfileCache as u };
