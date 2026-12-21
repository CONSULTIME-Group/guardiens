import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { a as useLocation$1, c as useSearchParams } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { i as fetchMyProfile, m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { n as FREQUENCY_CONFIG, r as WHISPER_PRIORITY, t as CULTURAL_FACT_LIMITS } from "./whisper-types-DCr9BgeW.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AlmaContext-3ziw3f-P.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot A4 (audit Alma du 14/10/2026) : après un gabarit de sûreté d'Alma
* (urgence animale, personne en danger, détresse, maltraitance, conflit de
* garde), les chuchotements, faits culturels et bulles de moment se taisent
* 2 heures. alma-chat le demande par `safety` et `quiet_minutes` dans sa
* réponse ; le drapeau vit dans le navigateur (localStorage, tous onglets).
*/
var SAFETY_QUIET_KEY = "alma_safety_quiet_until";
/** Pose le silence pour `minutes` (borné entre 1 minute et 24 heures). */
function setSafetyQuiet(minutes = 120, now = Date.now()) {
	const until = now + (Number.isFinite(minutes) ? Math.min(Math.max(minutes, 1), 1440) : 120) * 6e4;
	try {
		const previous = Number(localStorage.getItem("alma_safety_quiet_until") ?? 0);
		if (!Number.isFinite(previous) || previous < until) localStorage.setItem(SAFETY_QUIET_KEY, String(until));
	} catch {}
}
/** Vrai tant que le silence de sûreté court. */
function isSafetyQuiet(now = Date.now()) {
	try {
		const until = Number(localStorage.getItem("alma_safety_quiet_until") ?? 0);
		return Number.isFinite(until) && until > now;
	} catch {
		return false;
	}
}
/** Lit la réponse d'alma-chat : pose le silence quand elle porte un gabarit de sûreté. */
function applySafetyQuietFromResponse(data, now = Date.now()) {
	const d = data ?? {};
	if (typeof d.safety !== "string" || !d.safety) return false;
	setSafetyQuiet(typeof d.quiet_minutes === "number" ? d.quiet_minutes : 120, now);
	return true;
}
/**
* Seuil de mute automatique après fermetures volontaires successives.
* Modulé par la fréquence : plus l'utilisateur a demandé de présence, plus
* il faut de dismissals explicites avant de couper la session.
*/
var SESSION_MUTE_THRESHOLD_BY_FREQUENCY = {
	silent: 1,
	low: 2,
	balanced: 4,
	talkative: 6
};
SESSION_MUTE_THRESHOLD_BY_FREQUENCY.balanced;
function makeInitialState(frequency = "balanced", blacklisted = []) {
	return {
		frequency,
		emittedCount: 0,
		lastEmittedAt: null,
		culturalEmittedCount: 0,
		culturalLastEmittedAt: null,
		sessionMuted: false,
		dismissedInSession: 0,
		blacklistedTypes: new Set(blacklisted),
		lastDismissedAt: null,
		lastDismissReason: null
	};
}
function canEmit(state, type, now = Date.now()) {
	const isCultural = type === "cultural_fact";
	const isP0 = WHISPER_PRIORITY[type] === "P0";
	const cfg = isCultural ? CULTURAL_FACT_LIMITS[state.frequency] : FREQUENCY_CONFIG[state.frequency];
	if (cfg.maxPerSession === 0 && !isP0) return {
		ok: false,
		reason: "silent"
	};
	if (state.sessionMuted && !isP0) return {
		ok: false,
		reason: "muted"
	};
	if (state.blacklistedTypes.has(type)) return {
		ok: false,
		reason: "blacklisted"
	};
	const count = isCultural ? state.culturalEmittedCount : state.emittedCount;
	const last = isCultural ? state.culturalLastEmittedAt : state.lastEmittedAt;
	if (!isP0 && count >= cfg.maxPerSession) return {
		ok: false,
		reason: "quota"
	};
	if (!isP0 && last !== null && now - last < cfg.cooldownMs) return {
		ok: false,
		reason: "cooldown"
	};
	if (!isP0 && state.lastDismissedAt !== null && state.lastDismissReason === "closed_manually" && now - state.lastDismissedAt < 9e5) return {
		ok: false,
		reason: "dismiss_cooldown"
	};
	return { ok: true };
}
function pickNext(queue, state, now = Date.now()) {
	const eligible = queue.filter((w) => canEmit(state, w.type, now).ok);
	if (eligible.length === 0) return null;
	const order = {
		P0: 0,
		P1: 1,
		P2: 2,
		P3: 3
	};
	eligible.sort((a, b) => {
		const pa = order[WHISPER_PRIORITY[a.type]];
		const pb = order[WHISPER_PRIORITY[b.type]];
		if (pa !== pb) return pa - pb;
		return queue.indexOf(b) - queue.indexOf(a);
	});
	const top = eligible[0];
	if (top.type === "cultural_fact") {
		if (eligible.some((w) => w.type !== "cultural_fact")) return null;
	}
	return top;
}
function onEmit(state, typeOrNow, maybeNow) {
	let type;
	let now;
	if (typeof typeOrNow === "number") now = typeOrNow;
	else {
		type = typeOrNow;
		now = maybeNow ?? Date.now();
	}
	const isCultural = type === "cultural_fact";
	return {
		...state,
		emittedCount: isCultural ? state.emittedCount : state.emittedCount + 1,
		lastEmittedAt: isCultural ? state.lastEmittedAt : now,
		culturalEmittedCount: isCultural ? state.culturalEmittedCount + 1 : state.culturalEmittedCount,
		culturalLastEmittedAt: isCultural ? now : state.culturalLastEmittedAt
	};
}
function onDismiss(state, reason, now = Date.now()) {
	const isVoluntary = reason === "closed_manually";
	const nextDismissed = state.dismissedInSession + (isVoluntary ? 1 : 0);
	const threshold = SESSION_MUTE_THRESHOLD_BY_FREQUENCY[state.frequency];
	return {
		...state,
		lastDismissedAt: now,
		lastDismissReason: reason,
		dismissedInSession: nextDismissed,
		sessionMuted: nextDismissed >= threshold
	};
}
/**
* Alma Pass 4, bibliothèque de messages narratifs (8 triggers matching).
*
* Chaque helper construit un objet AlmaWhisper prêt à être queué via
* AlmaContext.queueWhisper. Messages < 140 caractères, vouvoiement absolu
* pour toutes les audiences (propriétaires et gardiens), jamais de tiret
* cadratin, jamais de mot proscrit.
*/
var counter = 0;
var newId = () => `alma-w-${Date.now()}-${counter++}`;
function base(type) {
	return {
		id: newId(),
		type,
		priority: WHISPER_PRIORITY[type]
	};
}
function buildPopularSitWhisper(params) {
	return {
		...base("sitter_popular_sit_context"),
		audience: "sitter",
		surface: "sit_detail",
		message: `Cette annonce a été vue ${params.viewCount} fois cette semaine, ${params.applicationsCount} candidats. Votre affinité de ${params.affinityScore}% vous place dans le haut du panier.`,
		primaryAction: {
			label: "Postuler maintenant",
			onClick: params.onApply,
			actionId: "apply"
		}
	};
}
function buildReactiveOwnerWhisper() {
	return {
		...base("sitter_reactive_owner_context"),
		audience: "sitter",
		surface: "sit_detail",
		message: "L'auteur de cette annonce répond en moyenne en moins de 3h. Un bon signe."
	};
}
function buildConversationStagnantWhisper(params) {
	return {
		...base("owner_conversation_stagnant"),
		audience: "owner",
		surface: "messages",
		message: `Vous discutez avec ${params.firstName} depuis quelques jours. Si vous le souhaitez tous les deux, une rencontre avant la garde aide à faire connaissance.`,
		primaryAction: {
			label: "Proposer une rencontre",
			onClick: params.onProposeMeeting,
			actionId: "propose_meeting"
		}
	};
}
/**
* Invitation à donner son avis sur Google, une fois par membre actif.
* L'aperçu porte une ligne courte ; le panneau porte le message entier,
* le mot « avis » mène au formulaire Google (metadata.panel_message).
*/
function buildGoogleReviewWhisper(params) {
	return {
		...base("community_google_review"),
		audience: params.audience,
		surface: params.surface,
		message: params.peek,
		autoDismissMs: 25e3,
		metadata: { panel_message: params.panelMessage }
	};
}
/** Message du panneau : celui du murmure s'il en porte un, sinon son texte. */
function whisperPanelMessage(w) {
	if (!w) return null;
	const panel = w.metadata?.panel_message;
	return typeof panel === "string" && panel.trim() ? panel : w.message;
}
/**
* Whisper d'ambiance issu de `alma_cultural_facts`.
* Auto-dismiss long (25 s) pour laisser lire. Bouton "Un autre conseil"
* activé par défaut (câblé côté AlmaWhisperOutlet).
*/
function buildCulturalFactWhisper(params) {
	const url = params.fact.source_url?.trim() || null;
	return {
		...base("cultural_fact"),
		audience: params.audience,
		surface: params.surface,
		message: params.fact.content,
		autoDismissMs: 25e3,
		allowNextTip: true,
		primaryAction: url && params.onSource ? {
			label: "En savoir plus",
			onClick: () => params.onSource(url),
			actionId: "cultural_fact_source"
		} : void 0,
		metadata: {
			fact_id: params.fact.id,
			fact_type: params.fact.type,
			source_url: url
		}
	};
}
/**
* Whisper d'incitation (usage_nudge, P2). Auto-dismiss 22 s pour laisser
* lire ET agir. Bouton « Un autre conseil » activé.
* Le CTA principal est câblé par AlmaWhisperOutlet via `resolveAlmaCtaHref`
* (navigation React Router) : on met ici juste un placeholder no-op remplacé
* dynamiquement par le consommateur qui a accès au router.
*/
function buildUsageNudgeWhisper(params) {
	const ctaLabel = params.payload.cta_label?.trim() || null;
	const ctaAction = params.payload.cta_action?.trim() || null;
	const hasCta = ctaLabel && ctaAction && ctaAction !== "none";
	return {
		...base("usage_nudge"),
		audience: params.audience,
		surface: params.surface,
		message: params.payload.content,
		autoDismissMs: 22e3,
		allowNextTip: true,
		primaryAction: hasCta ? {
			label: ctaLabel,
			onClick: () => params.onCta?.(ctaAction),
			actionId: `usage_nudge_${ctaAction}`
		} : void 0,
		metadata: {
			fact_id: params.payload.id,
			cta_action: ctaAction
		}
	};
}
function buildHistoryInsert(args) {
	return {
		user_id: args.userId,
		whisper_type: args.whisper.type,
		surface: args.whisper.surface,
		session_id: args.sessionId,
		metadata: args.whisper.metadata ?? null
	};
}
/**
* `action_taken` est renseigné pour tout clic volontaire sur une action,
* y compris quand l'identifiant d'action arrive sans motif explicite.
*/
function buildHistoryPatch(reason, actionId) {
	const patch = { dismissed_reason: reason };
	if (actionId) patch.action_taken = actionId;
	return patch;
}
/**
* AlmaContext — état global cross-page de la narratrice Alma.
*
* Étape 1 évolution :
*  - `verboseMode` piloté par le query param `?alma=verbose` (session courante,
*    bypass total du quota / cooldown / mute des whispers proactifs).
*  - `requestNextTip({ surface, context, role, state })` : tirage initié par
*    l'utilisateur (bouton « Un autre conseil » sur la bulle, ou point d'accès
*    Alma persistant en topbar). Bypasse toutes les gates de session côté client
*    et les cooldowns côté serveur. Respecte le dedup 24h via `p_exclude_ids`.
*/
/**
* Routes sur lesquelles Alma NE DOIT PAS afficher de whisper flottant proactif.
*/
var WHISPER_EXCLUDED_ROUTES = [/^\/sits\/create(\/|$|\?)/, /^\/sits\/[^/]+\/edit(\/|$|\?)/];
function isWhisperExcludedRoute(pathname) {
	return WHISPER_EXCLUDED_ROUTES.some((re) => re.test(pathname));
}
var INPUT_FOCUS_QUIET_MS = 3e3;
var VERBOSE_SESSION_KEY = "alma_verbose_mode";
var SEEN_IDS_SESSION_KEY = "alma_seen_fact_ids";
/** Un seul whisper proactif par session (toutes pages, toutes fréquences). */
var SESSION_EMITTED_KEY = "alma_session_whisper_emitted";
function hasSessionEmitted() {
	try {
		return sessionStorage.getItem(SESSION_EMITTED_KEY) === "1";
	} catch {
		return false;
	}
}
function markSessionEmitted() {
	try {
		sessionStorage.setItem(SESSION_EMITTED_KEY, "1");
	} catch {}
}
function loadSeenIds() {
	try {
		const raw = sessionStorage.getItem(SEEN_IDS_SESSION_KEY);
		if (!raw) return [];
		const arr = JSON.parse(raw);
		return Array.isArray(arr) ? arr.slice(-40) : [];
	} catch {
		return [];
	}
}
function pushSeenId(id) {
	try {
		const arr = loadSeenIds();
		if (arr.includes(id)) return;
		arr.push(id);
		sessionStorage.setItem(SEEN_IDS_SESSION_KEY, JSON.stringify(arr.slice(-40)));
	} catch {}
}
var SURFACE_WEIGHT = {
	first_meeting: 100,
	welcome_back: 50,
	whisper: 10
};
var AlmaCtx = (0, import_react.createContext)({
	queueWhisper: () => {},
	dismissCurrent: () => {},
	canEmit: () => false,
	currentWhisper: null,
	frequency: "balanced",
	verboseMode: false,
	requestNextTip: async () => {},
	activeProactiveSurface: null,
	claimProactiveSurface: () => false,
	releaseProactiveSurface: () => {}
});
function sessionId() {
	try {
		const KEY = "alma_session_id";
		let id = sessionStorage.getItem(KEY);
		if (!id) {
			id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
			sessionStorage.setItem(KEY, id);
		}
		return id;
	} catch {
		return "no-session";
	}
}
function AlmaProvider({ children }) {
	const { user, activeRole } = useAuth();
	const location = useLocation$1();
	const [searchParams] = useSearchParams();
	const [state, setState] = (0, import_react.useState)(() => makeInitialState("balanced"));
	const [queue, setQueue] = (0, import_react.useState)([]);
	const [current, setCurrent] = (0, import_react.useState)(null);
	const [activeProactiveSurface, setActiveProactiveSurface] = (0, import_react.useState)(null);
	const activeSurfaceRef = (0, import_react.useRef)(null);
	activeSurfaceRef.current = activeProactiveSurface;
	const stateRef = (0, import_react.useRef)(state);
	stateRef.current = state;
	const lastInputFocusRef = (0, import_react.useRef)(0);
	const inputFocusedRef = (0, import_react.useRef)(false);
	const pathnameRef = (0, import_react.useRef)(location.pathname);
	pathnameRef.current = location.pathname;
	const historyRowRef = (0, import_react.useRef)(null);
	const recordEmission = (0, import_react.useCallback)(async (w) => {
		historyRowRef.current = null;
		if (!user?.id) return;
		const { data, error } = await supabase.from("alma_whisper_history").insert(buildHistoryInsert({
			userId: user.id,
			whisper: w,
			sessionId: sessionId()
		})).select("id").maybeSingle();
		if (error) {
			console.error("[Alma] insert alma_whisper_history a échoué", error);
			return;
		}
		const rowId = data?.id;
		if (rowId) historyRowRef.current = {
			whisperId: w.id,
			rowId: String(rowId)
		};
	}, [user?.id]);
	const [verboseMode, setVerboseMode] = (0, import_react.useState)(() => {
		try {
			return sessionStorage.getItem(VERBOSE_SESSION_KEY) === "1";
		} catch {
			return false;
		}
	});
	(0, import_react.useEffect)(() => {
		if (searchParams.get("alma") === "verbose" && !verboseMode) {
			try {
				sessionStorage.setItem(VERBOSE_SESSION_KEY, "1");
			} catch {}
			setVerboseMode(true);
			console.info("[Alma] verbose mode activé pour cette session.");
		}
	}, [searchParams, verboseMode]);
	(0, import_react.useEffect)(() => {
		const isFormField = (el) => {
			if (!(el instanceof HTMLElement)) return false;
			const tag = el.tagName;
			if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
			if (el.isContentEditable) return true;
			return false;
		};
		const onFocusIn = (e) => {
			if (isFormField(e.target)) {
				inputFocusedRef.current = true;
				lastInputFocusRef.current = Date.now();
			}
		};
		const onFocusOut = (e) => {
			if (isFormField(e.target)) {
				inputFocusedRef.current = false;
				lastInputFocusRef.current = Date.now();
			}
		};
		const onInput = (e) => {
			if (isFormField(e.target)) lastInputFocusRef.current = Date.now();
		};
		document.addEventListener("focusin", onFocusIn);
		document.addEventListener("focusout", onFocusOut);
		document.addEventListener("input", onInput, true);
		return () => {
			document.removeEventListener("focusin", onFocusIn);
			document.removeEventListener("focusout", onFocusOut);
			document.removeEventListener("input", onInput, true);
		};
	}, []);
	const isProactiveMuted = (0, import_react.useCallback)(() => {
		if (verboseMode) return false;
		if (isSafetyQuiet()) return true;
		if (isWhisperExcludedRoute(pathnameRef.current)) return true;
		if (inputFocusedRef.current) return true;
		if (Date.now() - lastInputFocusRef.current < INPUT_FOCUS_QUIET_MS) return true;
		return false;
	}, [verboseMode]);
	(0, import_react.useEffect)(() => {
		if (!user?.id) return;
		let cancelled = false;
		(async () => {
			const [{ data: profile }, { data: blacklist }] = await Promise.all([fetchMyProfile(user.id), supabase.rpc("get_alma_blacklisted_types")]);
			if (cancelled) return;
			const raw = profile?.alma_frequency;
			const freq = raw === "silent" || raw === "low" || raw === "balanced" || raw === "talkative" ? raw : "balanced";
			const blTypes = Array.isArray(blacklist) ? blacklist.map((r) => r.whisper_type) : [];
			setState(makeInitialState(freq, blTypes));
		})();
		return () => {
			cancelled = true;
		};
	}, [user?.id]);
	const claimProactiveSurface = (0, import_react.useCallback)((kind) => {
		const current = activeSurfaceRef.current;
		if (current && SURFACE_WEIGHT[kind] <= SURFACE_WEIGHT[current]) return false;
		activeSurfaceRef.current = kind;
		setActiveProactiveSurface(kind);
		return true;
	}, []);
	const releaseProactiveSurface = (0, import_react.useCallback)((kind) => {
		if (activeSurfaceRef.current !== kind) return;
		activeSurfaceRef.current = null;
		setActiveProactiveSurface(null);
	}, []);
	const canEmit$1 = (0, import_react.useCallback)((type) => {
		if (verboseMode) return true;
		if (hasSessionEmitted()) return false;
		if (isProactiveMuted()) return false;
		const active = activeSurfaceRef.current;
		if (active && SURFACE_WEIGHT[active] > SURFACE_WEIGHT.whisper) return false;
		return canEmit(stateRef.current, type).ok;
	}, [isProactiveMuted, verboseMode]);
	const queueWhisper = (0, import_react.useCallback)((whisper) => {
		if (!verboseMode && isProactiveMuted()) return;
		if (!verboseMode && hasSessionEmitted()) return;
		setQueue((q) => {
			if (q.some((w) => w.type === whisper.type)) return q;
			return [...q, whisper];
		});
	}, [isProactiveMuted, verboseMode]);
	(0, import_react.useEffect)(() => {
		if (current || queue.length === 0) return;
		if (!verboseMode && isProactiveMuted()) return;
		if (!verboseMode && hasSessionEmitted()) return;
		if (!verboseMode) {
			const active = activeSurfaceRef.current;
			if (active && SURFACE_WEIGHT[active] > SURFACE_WEIGHT.whisper) return;
		}
		let next;
		if (verboseMode) {
			const order = {
				P0: 0,
				P1: 1,
				P2: 2,
				P3: 3
			};
			next = [...queue].sort((a, b) => order[a.priority] - order[b.priority])[0] ?? null;
		} else next = pickNext(queue, stateRef.current);
		if (!next) return;
		if (!verboseMode) {
			if (!claimProactiveSurface("whisper")) return;
		} else {
			activeSurfaceRef.current = "whisper";
			setActiveProactiveSurface("whisper");
		}
		setCurrent(next);
		setQueue((q) => q.filter((w) => w.id !== next.id));
		if (!verboseMode) setState((s) => onEmit(s, next.type));
		if (!verboseMode) markSessionEmitted();
		const factId = next.metadata?.fact_id;
		if (factId) pushSeenId(String(factId));
		trackEvent("alma_whisper_emitted", { metadata: {
			whisper_type: next.type,
			surface: next.surface,
			priority: next.priority,
			verbose: verboseMode
		} });
		recordEmission(next);
	}, [
		current,
		queue,
		user?.id,
		isProactiveMuted,
		verboseMode,
		claimProactiveSurface,
		activeProactiveSurface,
		recordEmission
	]);
	const dismissCurrent = (0, import_react.useCallback)((reason, actionId) => {
		if (!current) return;
		const w = current;
		setCurrent(null);
		setState((s) => onDismiss(s, reason));
		if (activeSurfaceRef.current === "whisper") {
			activeSurfaceRef.current = null;
			setActiveProactiveSurface(null);
		}
		trackEvent("alma_whisper_dismissed", { metadata: {
			whisper_type: w.type,
			reason,
			action_id: actionId ?? null
		} });
		if (user?.id) {
			const patch = buildHistoryPatch(reason, reason === "action_clicked" ? actionId : void 0);
			const rowId = historyRowRef.current && historyRowRef.current.whisperId === w.id ? historyRowRef.current.rowId : null;
			historyRowRef.current = null;
			let query = supabase.from("alma_whisper_history").update(patch);
			query = rowId ? query.eq("id", rowId) : query.eq("user_id", user.id).eq("whisper_type", w.type).is("dismissed_reason", null);
			query.then(({ error }) => {
				if (error) console.error("[Alma] update alma_whisper_history a échoué", error);
			});
		}
	}, [current, user?.id]);
	const requestNextTip = (0, import_react.useCallback)(async ({ surface, context, role, state: userState, preferNudge = true, emptyMessage, onDemand = false }) => {
		if (!user?.id) return;
		const audience = activeRole === "owner" ? "owner" : "sitter";
		const excluded = onDemand ? [] : loadSeenIds();
		if (preferNudge && role && userState) try {
			const { data } = await supabase.rpc("get_alma_usage_nudge", {
				p_user_id: user.id,
				p_surface: surface,
				p_role: role,
				p_state: userState,
				p_bypass_cooldown: true,
				p_exclude_ids: excluded
			});
			if (data && data.id) {
				const nudge = buildUsageNudgeWhisper({
					payload: data,
					audience,
					surface
				});
				setCurrent(nudge);
				recordEmission(nudge);
				pushSeenId(String(data.id));
				trackEvent("alma_next_tip_delivered", { metadata: {
					fact_id: data.id,
					kind: "usage_nudge",
					surface
				} });
				return;
			}
		} catch {}
		try {
			const { data } = await supabase.rpc("get_alma_cultural_fact", {
				p_user_id: user.id,
				p_surface: surface,
				p_context: {
					...context ?? {},
					active_role: audience
				},
				p_bypass_cooldown: true,
				p_exclude_ids: excluded,
				p_on_demand: onDemand,
				p_frequency: stateRef.current.frequency
			});
			if (data && data.id) {
				const fact = data;
				const whisper = buildCulturalFactWhisper({
					fact,
					audience,
					surface,
					onSource: (url) => {
						try {
							window.open(url, "_blank", "noopener,noreferrer");
						} catch {}
					}
				});
				setCurrent(whisper);
				recordEmission(whisper);
				pushSeenId(String(fact.id));
				trackEvent("alma_next_tip_delivered", { metadata: {
					fact_id: fact.id,
					kind: "cultural_fact",
					surface
				} });
				return;
			}
		} catch {}
		const empty = {
			id: `alma-empty-${Date.now()}`,
			type: "cultural_fact",
			audience,
			surface,
			priority: "P3",
			allowNextTip: false,
			message: emptyMessage ?? "Rien de neuf pour l'instant, revenez un peu plus tard.",
			autoDismissMs: 6e3
		};
		setCurrent(empty);
		recordEmission(empty);
		trackEvent("alma_next_tip_empty", { metadata: { surface } });
	}, [
		user?.id,
		activeRole,
		recordEmission
	]);
	const value = (0, import_react.useMemo)(() => ({
		queueWhisper,
		dismissCurrent,
		canEmit: canEmit$1,
		currentWhisper: current,
		frequency: state.frequency,
		verboseMode,
		requestNextTip,
		activeProactiveSurface,
		claimProactiveSurface,
		releaseProactiveSurface
	}), [
		queueWhisper,
		dismissCurrent,
		canEmit$1,
		current,
		state.frequency,
		verboseMode,
		requestNextTip,
		activeProactiveSurface,
		claimProactiveSurface,
		releaseProactiveSurface
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaCtx.Provider, {
		value,
		children
	});
}
function useAlma() {
	return (0, import_react.useContext)(AlmaCtx);
}
//#endregion
export { buildGoogleReviewWhisper as a, buildUsageNudgeWhisper as c, whisperPanelMessage as d, buildCulturalFactWhisper as i, isSafetyQuiet as l, applySafetyQuietFromResponse as n, buildPopularSitWhisper as o, buildConversationStagnantWhisper as r, buildReactiveOwnerWhisper as s, AlmaProvider as t, useAlma as u };
