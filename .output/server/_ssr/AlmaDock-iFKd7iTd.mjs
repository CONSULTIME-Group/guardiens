import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { a as useLocation$1, o as useNavigate$1 } from "./router-compat-DEGK96FF.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { i as fetchMyProfile, m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as ArrowRight } from "../_libs/lucide-react6.mjs";
import { t as ChevronDown } from "../_libs/lucide-react32.mjs";
import { t as Ellipsis } from "../_libs/lucide-react60.mjs";
import { t as EyeOff } from "../_libs/lucide-react62.mjs";
import { t as Lightbulb } from "../_libs/lucide-react98.mjs";
import { t as Mail } from "../_libs/lucide-react104.mjs";
import { t as MessageCircle } from "../_libs/lucide-react112.mjs";
import { n as Mic, t as Square } from "../_libs/lucide-react114.mjs";
import { t as Route } from "../_libs/lucide-react129.mjs";
import { t as Send } from "../_libs/lucide-react134.mjs";
import { t as X } from "../_libs/lucide-react167.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { a as resolveMoodPlan, c as timeOfDayFromDate, o as seasonFromDate, r as MOOD_AVATAR, s as surfaceFromPath } from "./surfaces-CQMNq1LA.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { r as getDeptCode } from "./departments-DVbRxmXx.mjs";
import { i as SheetDescription, o as SheetTitle, r as SheetContent, t as Sheet } from "./sheet-DGgMQ8EH.mjs";
import { t as Label } from "./label-BPuF5-mq.mjs";
import { a as DropdownMenuLabel, c as DropdownMenuSeparator, f as DropdownMenuTrigger, i as DropdownMenuItem, n as DropdownMenuContent, o as DropdownMenuRadioGroup, s as DropdownMenuRadioItem, t as DropdownMenu } from "./dropdown-menu-3_ZBhBD4.mjs";
import { n as useToast } from "./use-toast-KrvZ-dr_.mjs";
import { d as whisperPanelMessage, l as isSafetyQuiet, n as applySafetyQuietFromResponse, u as useAlma } from "./AlmaContext-3ziw3f-P.mjs";
import { n as AlmaAvatarAnimated } from "./AlmaAvatarAnimated-IRP2TIZI.mjs";
import { t as useAlmaVoiceInput } from "./useAlmaVoiceInput-7iQUPelq.mjs";
import { n as fetchApplicationsOnMySits, r as fetchMyApplicationsIndex, u as fetchMySitsIndex } from "./dashboardShared-Bv48JA4P.mjs";
import { a as useProfileCompletionMissing, i as resolveAlmaCtaHref, r as profileNudgeAllowed, t as ALMA_OPEN_DOCK_EVENT } from "./dock-events-BPGmIOOh.mjs";
import { t as normalizeContactMessage } from "./normalize-contact-message-Cej_CuWn.mjs";
import { a as isAllowedExternalLink, o as markGoogleReviewInviteRead, s as openGoogleReview } from "./googleReview-Bxs5RQE-.mjs";
import { n as getDailyWeather } from "./weatherCache-Cau8pem8.mjs";
import { t as useAlmaFrequency } from "./useAlmaFrequency-B7Avl2h-.mjs";
import { t as useAlmaHidden } from "./useAlmaHidden-CU0AV1TH.mjs";
import { t as useAlmaInstallSuggestion } from "./usePwaInstall-BKXzGDYq.mjs";
import { d as useAlmaEvolution, i as BOND_RULE_KEYS, l as planCelebration, s as bondHeaderLine, u as todayParis } from "./useAlmaEvolution-OtxKF4oC.mjs";
import { t as useAlmaBond } from "./useAlmaBond-c7Vs6cVi.mjs";
import { r as markHumorShown, t as HUMOR_FACT_TYPE } from "./factSurfaces-D24jj2w1.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AlmaDock-iFKd7iTd.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Pages où la pastille repliée d'Alma ne s'affiche pas.
*
* - /dashboard : Alma vit dans la colonne de droite (lots D1 et D2).
* - /sits/create, tous parcours (lot PUB2, 07/11/2026) : sur téléphone, la
*   pastille fixe se pose exactement sur la barre « Enregistrer & quitter /
*   Suivant » du formulaire (mesuré à 360 x 664 et 390 x 664 : pastille
*   y 520 à 564, bouton y 528 à 576), le bouton n'est plus touchable. Le
*   formulaire garde son encart Alma « Décrire en une phrase ». Le parcours
*   express (lot N7) était déjà concerné.
*/
function isAlmaPillHiddenOn(pathname) {
	return pathname === "/dashboard" || pathname === "/sits/create";
}
function isArticleReadingPath(pathname) {
	if (/^\/actualites\/page\//.test(pathname)) return false;
	return /^\/(actualites|guides)\/[^/]+\/?$/.test(pathname);
}
/** Un pas de défilement : y position actuelle, maxY défilement possible. */
function nextReadingState(prev, y, maxY) {
	if (y < 320 || maxY - y < 240) return {
		collapsed: false,
		anchor: y
	};
	if (prev.collapsed) {
		if (y > prev.anchor) return {
			collapsed: true,
			anchor: y
		};
		if (prev.anchor - y > 48) return {
			collapsed: false,
			anchor: y
		};
		return prev;
	}
	if (y < prev.anchor) return {
		collapsed: false,
		anchor: y
	};
	if (y - prev.anchor > 48) return {
		collapsed: true,
		anchor: y
	};
	return prev;
}
function useArticleReadingCollapse(enabled, pathname) {
	const [collapsed, setCollapsed] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		setCollapsed(false);
		if (!enabled || typeof window === "undefined") return;
		const media = window.matchMedia?.(`(max-width: 767px)`);
		if (!media) return;
		let state = {
			collapsed: false,
			anchor: window.scrollY
		};
		let frame = 0;
		const read = () => {
			frame = 0;
			if (!media.matches) {
				if (state.collapsed) setCollapsed(false);
				state = {
					collapsed: false,
					anchor: window.scrollY
				};
				return;
			}
			const maxY = document.documentElement.scrollHeight - window.innerHeight;
			const next = nextReadingState(state, window.scrollY, maxY);
			if (next.collapsed !== state.collapsed) setCollapsed(next.collapsed);
			state = next;
		};
		const onScroll = () => {
			if (!frame) frame = window.requestAnimationFrame(read);
		};
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => {
			window.removeEventListener("scroll", onScroll);
			if (frame) window.cancelAnimationFrame(frame);
		};
	}, [enabled, pathname]);
	return enabled && collapsed;
}
/**
* Store de la conversation Alma (lot 1).
*
* Volontairement hors React : le dock est démonté quand une modale Radix
* s'ouvre. Un état local serait perdu, alors qu'ici le fil se retrouve
* intact au remontage, dans la même session d'onglet.
*
* Ne touche à rien du scheduler de whispers.
*/
var UUID_RE$1 = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function readConversationId(raw) {
	return typeof raw === "string" && UUID_RE$1.test(raw) ? raw : void 0;
}
/** Seuls les chemins internes du site sont acceptés, jamais une adresse externe. */
function isInternalPath(v) {
	return typeof v === "string" && v.startsWith("/") && !v.startsWith("//") && v.length <= 1500;
}
function readAlmaAction(raw) {
	const a = raw;
	if (!a || typeof a.label !== "string" || !a.label.trim() || !isInternalPath(a.path)) return void 0;
	const reason = typeof a.reason === "string" && /^[a-z0-9_]{1,64}$/.test(a.reason) ? a.reason : void 0;
	return {
		label: a.label.slice(0, 80),
		path: a.path,
		...reason ? { reason } : {}
	};
}
function readAlmaChips(raw) {
	if (!Array.isArray(raw)) return void 0;
	const out = [];
	for (const c of raw) {
		if (!c || typeof c.label !== "string" || !c.label.trim()) continue;
		const chip = { label: c.label.slice(0, 60) };
		if (isInternalPath(c.path)) chip.path = c.path;
		else if (typeof c.prompt === "string" && c.prompt.trim()) chip.prompt = c.prompt.slice(0, 200);
		else continue;
		out.push(chip);
		if (out.length >= 3) break;
	}
	return out.length ? out : void 0;
}
var initialState = {
	open: false,
	messages: [],
	sending: false,
	limited: false,
	error: null,
	contactOpen: false
};
var state = initialState;
var conversationGeneration = 0;
var listeners = /* @__PURE__ */ new Set();
function setState(patch) {
	state = {
		...state,
		...patch
	};
	listeners.forEach((l) => l());
}
function getAlmaConversationState() {
	return state;
}
function subscribeAlmaConversation(listener) {
	listeners.add(listener);
	return () => listeners.delete(listener);
}
function resetAlmaConversation() {
	conversationGeneration += 1;
	almaMoodContext = {
		mood: null,
		line: null
	};
	state = initialState;
	listeners.forEach((l) => l());
}
/**
* Humeur du moment, posée par le dock à chaque changement. Elle part avec
* la requête pour que le modèle parle de l'humeur exactement affichée à
* l'écran.
*/
var almaMoodContext = {
	mood: null,
	line: null
};
function setAlmaMoodContext(next) {
	almaMoodContext = {
		mood: next.mood ?? null,
		line: next.line ?? null
	};
}
var counter = 0;
function nextId() {
	counter += 1;
	return `alma-msg-${counter}`;
}
/** Ouvre le fil, en le semant d'un premier message d'Alma si le fil est vide. */
function openAlmaConversation(seed) {
	if (state.messages.length === 0 && seed) {
		setState({
			open: true,
			messages: [{
				id: nextId(),
				role: "alma",
				content: seed
			}],
			error: null
		});
		return;
	}
	setState({
		open: true,
		error: null
	});
}
/** Envoie un message et ajoute la réponse d'Alma au fil. */
async function sendAlmaMessage({ text, surface, activeRole, inputMode = "keyboard", invoke }) {
	const message = text.trim();
	if (!message || state.sending) return;
	const requestGeneration = conversationGeneration;
	const history = state.messages.map((m) => ({
		role: m.role === "alma" ? "assistant" : "user",
		content: m.content
	}));
	setState({
		open: true,
		sending: true,
		error: null,
		messages: [...state.messages, {
			id: nextId(),
			role: "user",
			content: message
		}]
	});
	trackEvent("alma_conversation_message_sent", { metadata: {
		surface,
		active_role: activeRole,
		input_mode: inputMode
	} });
	const call = invoke ?? supabase.functions.invoke.bind(supabase.functions);
	try {
		const { data, error } = await call("alma-chat", { body: {
			message,
			history,
			surface,
			active_role: activeRole,
			input_mode: inputMode,
			mood: almaMoodContext.mood,
			mood_line: almaMoodContext.line,
			page_path: typeof window !== "undefined" ? window.location.pathname : void 0
		} });
		if (requestGeneration !== conversationGeneration) return;
		if (error) {
			setState({
				sending: false,
				error: "Alma reste joignable dans un instant, réessayez."
			});
			return;
		}
		if (data?.limited) {
			setState({
				sending: false,
				limited: true,
				messages: [...state.messages, {
					id: nextId(),
					role: "alma",
					content: String(data.message)
				}]
			});
			return;
		}
		const answer = typeof data?.answer === "string" ? data.answer.trim() : "";
		applySafetyQuietFromResponse(data);
		if (!answer) {
			setState({
				sending: false,
				error: "Alma reste joignable dans un instant, réessayez."
			});
			return;
		}
		setState({
			sending: false,
			messages: [...state.messages, {
				id: nextId(),
				role: "alma",
				content: answer,
				action: readAlmaAction(data?.action),
				chips: readAlmaChips(data?.chips),
				conversationId: readConversationId(data?.conversation_id),
				humanContact: data?.human_contact === true
			}]
		});
	} catch {
		if (requestGeneration !== conversationGeneration) return;
		setState({
			sending: false,
			error: "Alma reste joignable dans un instant, réessayez."
		});
	}
}
/**
* Lot ALMA4 : réponse d'un geste sous un fait d'Alma. Le fait ouvre le fil,
* la puce devient le message du membre, et alma-chat répond par son chemin
* scripté (kind reply_chip, aucun appel au modèle), clos par une puce d'action.
*/
async function sendAlmaReplyChip({ factText, chipLabel, factId, surface, activeRole, invoke }) {
	if (state.sending) return;
	const requestGeneration = conversationGeneration;
	const opening = state.messages.length === 0 && factText.trim() ? [{
		id: nextId(),
		role: "alma",
		content: factText.trim()
	}] : [];
	setState({
		open: true,
		sending: true,
		error: null,
		messages: [
			...state.messages,
			...opening,
			{
				id: nextId(),
				role: "user",
				content: chipLabel
			}
		]
	});
	const call = invoke ?? supabase.functions.invoke.bind(supabase.functions);
	try {
		const { data, error } = await call("alma-chat", { body: {
			kind: "reply_chip",
			fact_id: factId,
			surface,
			active_role: activeRole,
			page_path: typeof window !== "undefined" ? window.location.pathname : void 0
		} });
		if (requestGeneration !== conversationGeneration) return;
		const answer = typeof data?.answer === "string" ? data.answer.trim() : "";
		if (error || !answer) {
			setState({
				sending: false,
				error: "Alma reste joignable dans un instant, réessayez."
			});
			return;
		}
		setState({
			sending: false,
			messages: [...state.messages, {
				id: nextId(),
				role: "alma",
				content: answer,
				chips: readAlmaChips(data?.chips)
			}]
		});
	} catch {
		if (requestGeneration !== conversationGeneration) return;
		setState({
			sending: false,
			error: "Alma reste joignable dans un instant, réessayez."
		});
	}
}
/** Lot J2-B : ouvre le formulaire de contact humain, dans le fil d'Alma. */
function openAlmaHumanContact() {
	setState({
		open: true,
		contactOpen: true,
		error: null
	});
}
function closeAlmaHumanContact() {
	setState({ contactOpen: false });
}
/** Lot J2-B : retour utile / pas utile sur une réponse d'Alma. */
async function sendAlmaFeedback(messageId, value, client = supabase) {
	const msg = state.messages.find((m) => m.id === messageId);
	if (!msg?.conversationId) return false;
	const { data: auth } = await client.auth.getUser();
	const userId = auth?.user?.id;
	if (!userId) return false;
	const { error } = await client.from("alma_feedback").upsert({
		conversation_id: msg.conversationId,
		user_id: userId,
		value
	}, { onConflict: "conversation_id,user_id" });
	if (error) return false;
	setState({
		messages: state.messages.map((m) => m.id === messageId ? {
			...m,
			feedback: value
		} : m),
		...value === "not_useful" ? { contactOpen: true } : {}
	});
	return true;
}
/** Lot J2-B : message à Jérémie et Elisa, avec les derniers échanges et l'écran courant. */
async function sendAlmaHumanContact(input) {
	const { data, error } = await (input.invoke ?? supabase.functions.invoke.bind(supabase.functions))("alma-chat", { body: {
		kind: "contact_humans",
		name: input.name,
		text: input.text,
		surface: input.surface,
		page_path: typeof window !== "undefined" ? window.location.pathname : void 0,
		transcript: state.messages.slice(-6).map((m) => ({
			role: m.role,
			content: m.content
		}))
	} });
	const ok = !error && data?.ok === true;
	if (ok) setState({
		contactOpen: false,
		messages: [...state.messages, {
			id: nextId(),
			role: "alma",
			content: "Votre message est parti chez Jérémie et Elisa. Ils vous répondent par email."
		}]
	});
	return ok;
}
var conversationUserId = null;
var { data: { subscription: authSubscription } } = supabase.auth.onAuthStateChange((event, session) => {
	const nextUserId = session?.user.id ?? null;
	if (event === "SIGNED_OUT" || nextUserId !== conversationUserId) {
		conversationUserId = nextUserId;
		resetAlmaConversation();
	}
});
/** « Comment se passe une garde ? », dans la version du rôle actif. */
function howSitWorksStarter(role) {
	if (role === "sitter") return "Comment se passe une garde, côté gardien ?";
	if (role === "owner") return "Comment se passe une garde, côté propriétaire ?";
	return "Comment se passe une garde ?";
}
/** Surface d'amorces déduite du chemin courant. */
function promptSurfaceFromPath(pathname) {
	if (pathname.startsWith("/dashboard")) return "dashboard";
	if (pathname.startsWith("/house-guide")) return "house_guide";
	if (pathname.startsWith("/messages")) return "messages";
	if (pathname.startsWith("/settings")) return "settings";
	if (pathname.startsWith("/profile") || pathname.startsWith("/owner-profile")) return "own_profile";
	if (pathname.startsWith("/gardiens/")) return "public_sitter";
	if (pathname === "/sits" || pathname.startsWith("/sits/")) return "my_sits";
	if (pathname.startsWith("/annonces") || pathname.startsWith("/recherche")) return "listings";
	return "other";
}
/**
* Question liée au sujet du whisper affiché. Elle remplace la première
* amorce pour que le message d'Alma ouvre une porte.
*/
var WHISPER_STARTERS = {
	sitter_popular_sit_context: "Comment me démarquer sur cette annonce ?",
	sitter_reactive_owner_context: "Que dire à ce propriétaire en premier ?",
	owner_active_sitter_context: "Ce gardien convient à mes animaux ?",
	owner_reciprocal_interest: "Comment engager la conversation avec ce gardien ?",
	owner_view_trend_up: "Comment transformer ces visites en candidatures ?",
	owner_traffic_no_action: "Pourquoi mon annonce reste sans candidature",
	owner_conversation_stagnant: "Comment relancer cette conversation ?",
	long_absence_return: "Par où je reprends ?",
	cultural_fact: "Racontez m'en plus",
	usage_nudge: "Comment je m'y prends ?",
	community_google_review: "Qu'est-ce que je raconte dans mon avis ?"
};
var ALMA_COMPOSER_INTRO_STORAGE_KEY = "alma_composer_intro_seen";
/** Vrai quand la phrase de présentation reste à montrer. */
function shouldShowComposerIntro(stored) {
	return stored !== "true";
}
function starterPools(surface, ctx = {}) {
	switch (surface) {
		case "dashboard": return profileNudgeAllowed(ctx.profileCompletion) ? {
			leads: [
				"Qu'est-ce qui manque à mon profil ?",
				"Quelle photo mettre sur mon profil ?",
				"Comment rendre mon profil rassurant ?"
			],
			mores: [
				"Un coup de main près de chez moi",
				"Comment marche l'entraide ?",
				"Qu'est-ce que je peux faire aujourd'hui ?"
			]
		} : {
			leads: [
				"Qu'est-ce qui se passe près de chez moi ?",
				"Qu'est-ce que je peux faire aujourd'hui ?",
				"Des gardes à venir près de chez moi ?"
			],
			mores: [
				"Un coup de main près de chez moi",
				"Comment marche l'entraide ?",
				"Qui propose son aide près de chez moi ?"
			]
		};
		case "my_sits":
			if (ctx.hasDraftSit) return {
				leads: ["Relisez mon annonce", "Qu'est-ce qui manque à mon brouillon ?"],
				mores: [
					"Ce qui fait qu'une annonce reçoit des candidatures",
					"Quelles photos ajouter ?",
					"Comment présenter mes animaux ?"
				]
			};
			if (ctx.hasPublishedSitWithoutApplication) return {
				leads: ["Pourquoi mon annonce reste sans candidature", "Comment toucher plus de gardiens ?"],
				mores: [
					"Comment la rendre plus attirante",
					"Quelles photos ajouter ?",
					"Mes dates sont-elles bien choisies ?"
				]
			};
			return listingPools();
		case "listings": return listingPools();
		case "public_sitter": return {
			leads: ["Ce gardien convient à mes animaux ?", "Que disent ses avis ?"],
			mores: ["Quelles questions poser avant de dire oui", "Comment proposer un appel avant la garde ?"]
		};
		case "own_profile": return {
			leads: ["Qu'est-ce qui manque à mon profil ?", "Ma présentation est-elle claire ?"],
			mores: [
				"Ce qui rassure un propriétaire en un regard",
				"Quelle photo choisir ?",
				"Quels savoir-faire ajouter ?"
			]
		};
		case "house_guide": return {
			leads: [
				"Qu'est-ce que j'oublie dans mon guide ?",
				"Comment décrire les habitudes de mes animaux ?",
				"Quoi noter pour les urgences ?"
			],
			mores: []
		};
		case "messages": return {
			leads: [
				"Comment répondre à cette personne",
				"Comment proposer un appel ?",
				"Comment parler des dates ?"
			],
			mores: []
		};
		case "settings": return {
			leads: ["Comment fonctionne la vérification d'identité", "Comment régler mes alertes ?"],
			mores: []
		};
		default: return ctx.activeRole === "sitter" ? {
			leads: [
				howSitWorksStarter("sitter"),
				"Comment trouver une garde loin de chez moi ?",
				"Comment préparer ma première garde ?"
			],
			mores: ["Un coup de main près de chez moi", "Comment marche l'entraide ?"]
		} : {
			leads: [
				howSitWorksStarter(ctx.activeRole),
				"Comment choisir mon gardien ?",
				"Comment rencontrer un gardien avant de partir ?"
			],
			mores: ["Qu'est-ce que je prépare avant de partir ?", "Comment écrire mon guide de la maison ?"]
		};
	}
}
function listingPools() {
	return {
		leads: ["Cette garde me correspond ?", "Qu'est-ce qui compte pour ce propriétaire ?"],
		mores: [
			"Comment bien me présenter à un propriétaire",
			"Que dire dans ma candidature ?",
			"Quelles questions poser avant de candidater ?"
		]
	};
}
/** Variantes de l'amorce liée au whisper ; la première est l'amorce historique. */
var WHISPER_STARTER_VARIANTS = {
	sitter_popular_sit_context: [WHISPER_STARTERS.sitter_popular_sit_context, "Qu'est-ce qui plaira à ce propriétaire ?"],
	sitter_reactive_owner_context: [WHISPER_STARTERS.sitter_reactive_owner_context, "Comment ouvrir la conversation ?"],
	owner_active_sitter_context: [WHISPER_STARTERS.owner_active_sitter_context, "Que regarder dans son profil ?"],
	owner_reciprocal_interest: [WHISPER_STARTERS.owner_reciprocal_interest, "Quoi lui écrire en premier ?"],
	owner_view_trend_up: [WHISPER_STARTERS.owner_view_trend_up, "Qu'est-ce qui attire ces visites ?"],
	owner_traffic_no_action: [WHISPER_STARTERS.owner_traffic_no_action, "Qu'est-ce que je change en premier ?"],
	owner_conversation_stagnant: [WHISPER_STARTERS.owner_conversation_stagnant, "Quoi écrire pour reprendre l'échange ?"],
	long_absence_return: [WHISPER_STARTERS.long_absence_return, "Qu'est-ce qui a changé ?"],
	cultural_fact: [
		WHISPER_STARTERS.cultural_fact,
		"Une autre !",
		"D'où ça vient ?"
	],
	usage_nudge: [
		WHISPER_STARTERS.usage_nudge,
		"Par quoi je commence ?",
		"Ça prend combien de temps ?"
	],
	community_google_review: [WHISPER_STARTERS.community_google_review, "Comment aider la communauté à grandir ?"]
};
/** Première formulation du vivier tournée par la graine, hors amorces récentes. */
function pickRotating(pool, seed, recent, exclude = []) {
	const usable = pool.filter((s) => !exclude.includes(s));
	if (usable.length === 0) return null;
	const start = Math.abs(Math.trunc(seed)) % usable.length;
	const rotated = [...usable.slice(start), ...usable.slice(0, start)];
	return rotated.find((s) => !recent.includes(s)) ?? rotated[0];
}
/**
* Amorces variées : graine (jour) et amorces montrées récemment. Sans graine
* ni amorce récente, la table d'origine de resolvePromptStarters.
*/
function resolveVariedStarters({ surface, ctx, whisperType, seed = 0, recent = [] }) {
	const pools = starterPools(surface, ctx);
	const whisperPool = whisperType ? WHISPER_STARTER_VARIANTS[whisperType] : void 0;
	const first = whisperPool ? pickRotating(whisperPool, seed, recent) : pickRotating(pools.leads, seed, recent);
	return [first, pickRotating(whisperPool ? [...pools.leads, ...pools.mores] : pools.mores, seed, recent, first ? [first] : [])].filter((s) => !!s).slice(0, 2);
}
var ALMA_STARTERS_RECENT_KEY = "alma_starters_recent";
var RECENT_MAX = 6;
/** Ajoute les amorces affichées en tête de la liste récente (6 au plus). */
function rememberStarters(recent, shown) {
	return [...shown, ...recent.filter((s) => !shown.includes(s))].slice(0, RECENT_MAX);
}
/**
* Lot J2-B : « Écrire à Jérémie et Elisa », depuis le fil d'Alma. Le message
* part avec les derniers échanges et l'écran courant, dans les messages de
* contact de l'administration, et crée un signal admin.
*/
var ALMA_HUMAN_CONTACT_LABEL = "Écrire à Jérémie et Elisa";
function AlmaHumanContactForm({ surface }) {
	const { user } = useAuth();
	const [name, setName] = (0, import_react.useState)(user?.firstName ?? "");
	const email = user?.email ?? "";
	const [text, setText] = (0, import_react.useState)("");
	const [sending, setSending] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const submit = async (e) => {
		e.preventDefault();
		const clean = normalizeContactMessage(text);
		if (!clean) {
			setError("Écrivez quelques mots pour Jérémie et Elisa.");
			return;
		}
		setSending(true);
		setError(null);
		const ok = await sendAlmaHumanContact({
			name,
			text: clean,
			surface
		});
		setSending(false);
		if (!ok) setError("Le message reste ici, réessayez dans un instant.");
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		onSubmit: submit,
		"data-testid": "alma-human-contact",
		className: "notebook-card mt-3 space-y-3 bg-card p-4",
		"aria-labelledby": "alma-human-contact-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				id: "alma-human-contact-title",
				className: "font-heading text-[15px] text-foreground",
				children: ALMA_HUMAN_CONTACT_LABEL
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: "Vos derniers échanges avec Alma et l'écran où vous êtes partent avec votre message."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: "alma-contact-name",
					children: "Nom"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					id: "alma-contact-name",
					value: name,
					maxLength: 120,
					onChange: (e) => setName(e.target.value)
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				"data-testid": "alma-contact-account-email",
				children: email ? `Jérémie et Elisa vous répondent à l'adresse de votre compte : ${email}.` : "Jérémie et Elisa vous répondent à l'adresse de votre compte."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: "alma-contact-text",
					children: "Votre message"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
					id: "alma-contact-text",
					rows: 3,
					maxLength: 3e3,
					value: text,
					onChange: (e) => setText(e.target.value)
				})]
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-destructive",
				children: error
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					className: "h-11",
					disabled: sending,
					children: sending ? "Envoi en cours" : "Envoyer"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					variant: "ghost",
					className: "h-11",
					onClick: closeAlmaHumanContact,
					children: "Plus tard"
				})]
			})
		]
	});
}
/**
* Lot J4 : nom lisible de chaque page citée par Alma, source unique pour le
* serveur et l'écran de conversation. Règle de nommage vérifiée par test :
* un formulaire de création se nomme par la demande (« Demander un coup de
* main »), jamais par l'offre. Lot E5 (11/10/2026) : la page Entraide sert
* d'abord à demander, elle se nomme par son lieu (« L'entraide près de chez
* vous »).
*/
var ALMA_PAGE_LABELS = {
	"/dashboard": "Tableau de bord",
	"/profile": "Mon profil gardien",
	"/owner-profile": "Mon profil propriétaire",
	"/sits": "Mes annonces",
	"/sits/create": "Créer une annonce de garde",
	"/annonces": "Les annonces de garde",
	"/annonces/international": "Les gardes à l'international",
	"/recherche-gardiens": "Rechercher un gardien",
	"/messages": "Messagerie",
	"/favoris": "Mes favoris",
	"/mes-candidatures": "Mes candidatures",
	"/mes-avis": "Mes avis",
	"/mon-secteur": "Mon secteur",
	"/notifications": "Mes notifications",
	"/settings": "Réglages",
	"/settings?section=spaces": "Mes espaces",
	"/settings?section=alerts": "Alertes annonces",
	"/settings?section=notifications": "Notifications email",
	"/profile?section=savoir-faire": "Mes savoir-faire",
	"/alma": "Mon parcours avec Alma",
	"/petites-missions/creer": "Demander un coup de main",
	"/sorties": "Sorties près de chez vous",
	"/sorties/:slug": "Une sortie",
	"/sorties/proposer": "Proposer une sortie",
	"/sorties/alertes": "Alertes sorties",
	"/petites-missions": "L'entraide près de chez vous",
	"/projets/publier": "Lancer un projet",
	"/projets": "Les projets",
	"/contact": "Écrire à Jérémie et Elisa",
	"/annonces/:id": "Fiche d'une annonce",
	"/annonces/demo/:slug": "Exemple d'annonce",
	"/sits/:id": "Fiche d'une annonce",
	"/candidatures/:id": "Une candidature reçue",
	"/sits/:id/edit": "Modifier une annonce",
	"/recherche": "Rechercher une garde",
	"/search": "Rechercher une garde",
	"/petites-missions/:id": "Fiche d'un besoin d'entraide",
	"/petites-missions/lyon": "L'entraide à Lyon",
	"/entraide/je-peux": "Je peux aider",
	"/entraide/choisir": "Choisir la personne qui aide",
	"/questions": "Questions du coin",
	"/questions/:id": "Question du coin",
	"/questions/nouvelle": "Poser une question",
	"/projets/:slug": "Fiche d'un projet",
	"/associations": "Les associations",
	"/associations/:slug": "Fiche d'une association",
	"/ressources": "Modèles à télécharger",
	"/gardien-urgence": "Gardien d'urgence",
	"/house-guide/:propertyId": "Guide de la maison",
	"/review/:sitId": "Laisser un avis",
	"/planche-badges": "La planche des écussons",
	"/onboarding/affinity": "Affinité",
	"/ma-periode": "Ma période de départ",
	"/ma-periode/:token": "Ma période de départ",
	"/parrainage": "Parrainage",
	"/messages/:conversationId": "Messagerie",
	"/gardiens/:id": "Fiche d'un gardien",
	"/profil/:id": "Fiche d'un membre",
	"/proprietaires/:id": "Fiche d'un propriétaire",
	"/conseils": "Les conseils d'Alma",
	"/actualites": "Le journal",
	"/actualites/:slug": "Le journal",
	"/actualites/page/:page": "Le journal",
	"/actualites/inventaire-guardiens-france": "L'inventaire de Guardiens",
	"/auteurs/:slug": "Page d'un auteur",
	"/guides": "Les guides locaux",
	"/guides/:slug": "Guide local",
	"/house-sitting": "Villes et départements",
	"/house-sitting/:slug": "Page d'une ville",
	"/departement": "Les départements",
	"/departement/:slug": "Page d'un département",
	"/races": "Les fiches de race",
	"/races/:slug": "Fiche de race",
	"/faq": "La FAQ",
	"/devenir-home-sitter": "Devenir home sitter",
	"/gardiennage-maison-quebec": "Gardiennage de maison au Québec",
	"/observatoire-garde-animaux": "L'observatoire de la garde d'animaux",
	"/mon-abonnement": "Mon accès",
	"/tarifs": "Guardiens est gratuit",
	"/ma-ligne": "Ma carte d'entraide",
	"/ma-ligne/:token": "Ma carte d'entraide",
	"/a-propos": "À propos"
};
/**
* Libellé d'un chemin, null s'il est inconnu. Lot A2 : la rubrique exacte
* (chemin et ?section=) d'abord, puis le chemin seul (requête et ancre ignorées).
* Un modèle de chemin (« /annonces/:id ») ne répond pas ici : une adresse
* réelle d'annonce ou d'article garde son titre propre (almaPageKindLabel).
*/
function almaPageLabel(path) {
	const section = path.split("#")[0].match(/^([^?]*)\?(?:.*&)?(section=[^&]+)/);
	if (section) {
		const exact = ALMA_PAGE_LABELS[`${section[1].replace(/\/+$/, "")}?${section[2]}`];
		if (exact) return exact;
	}
	const base = path.split(/[?#]/)[0].replace(/\/+$/, "") || "/";
	if (base.includes("/:")) return null;
	return ALMA_PAGE_LABELS[base] ?? null;
}
/**
* Lot A5 : nature d'une page réelle d'après les modèles de chemin
* (« /annonces/garde-a-lyon » donne « Fiche d'une annonce »), null si aucun
* modèle ne correspond. Sert d'étiquette aux liens qui gardent leur titre.
*/
function almaPageKindLabel(path) {
	const exact = almaPageLabel(path);
	if (exact) return exact;
	const segs = (path.split(/[?#]/)[0].replace(/\/+$/, "") || "/").split("/");
	let best = null;
	for (const [pattern, label] of Object.entries(ALMA_PAGE_LABELS)) {
		if (!pattern.includes("/:")) continue;
		const ps = pattern.split("/");
		if (ps.length !== segs.length) continue;
		let statics = 0;
		if (ps.every((p, i) => p.startsWith(":") ? segs[i].length > 0 : (statics++, p === segs[i])) && (!best || statics > best.statics)) best = {
			label,
			statics
		};
	}
	return best?.label ?? null;
}
var ALMA_THINKING_LINES = [
	"Je regarde.",
	"Je cherche dans mes notes.",
	"Deux secondes, je vérifie.",
	"Je relis, je veux être sûre.",
	"Je fouille un peu.",
	"J'y suis presque."
];
/** Lot J4 : libellés partagés avec le serveur, créer = demander, parcourir = proposer. */
var SECTION_LABELS = ALMA_PAGE_LABELS;
var PUBLIC_SOURCE_TITLES = {
	"/faq": "La FAQ",
	"/conseils": "Les conseils d'Alma",
	"/actualites": "Le journal",
	"/associations": "Les associations",
	"/guides": "Les guides locaux",
	"/races": "Les fiches de race"
};
/** Chemin mesuré : adresse interne sans paramètres ni ancre. */
function almaClickPath(path) {
	return path.split(/[?#]/)[0] || "/";
}
/**
* Lot A3 : événement alma_action_clicked. Le motif vaut celui du moteur pour
* le bouton principal, sinon la nature du lien.
*/
function trackAlmaActionClick(path, click, surface) {
	trackEvent("alma_action_clicked", { metadata: {
		reason: click.reason || click.kind,
		kind: click.kind,
		path: almaClickPath(path),
		surface
	} });
}
function normalizeInternalPath(href) {
	if (href.startsWith("/")) return href;
	try {
		const url = new URL(href);
		if (url.hostname !== "guardiens.fr" && !url.hostname.endsWith(".guardiens.fr")) return null;
		return `${url.pathname}${url.search}${url.hash}`;
	} catch {
		return null;
	}
}
/**
* Lot A5 : pages de contenu public (article, ville, race, guide) citées comme
* sources ; elles gardent leur titre propre et une étiquette de nature.
*/
var CONTENT_SOURCE_PATH = /^\/(actualites|guides|races|house-sitting|departement|associations|auteurs)\/[^/]+/;
function sourceLabel(path) {
	if (path.includes("faq")) return "Dans la FAQ";
	if (path.includes("conseil")) return "Conseil";
	return almaPageKindLabel(path) ?? "Le journal";
}
function readableSourceTitle(path) {
	const knownTitle = PUBLIC_SOURCE_TITLES[path];
	if (knownTitle) return knownTitle;
	const lastSegment = path.split("/").filter(Boolean).at(-1) ?? "Page";
	let decoded = lastSegment;
	try {
		decoded = decodeURIComponent(lastSegment);
	} catch {
		decoded = lastSegment;
	}
	const words = decoded.replace(/[-_]+/g, " ").trim() || "Page";
	return `${words.charAt(0).toLocaleUpperCase("fr-FR")}${words.slice(1)}`;
}
function extractedLink(path) {
	const basePath = path.split(/[?#]/)[0];
	const menuLabel = basePath in PUBLIC_SOURCE_TITLES || CONTENT_SOURCE_PATH.test(basePath) ? null : almaPageLabel(path) ?? SECTION_LABELS[basePath];
	return menuLabel ? {
		href: path,
		title: menuLabel,
		kind: "action"
	} : {
		href: path,
		title: readableSourceTitle(basePath),
		kind: "source",
		label: sourceLabel(basePath)
	};
}
/**
* Un chemin ne compte comme adresse que s'il ouvre un mot, donc précédé d'un
* début de texte, d'une espace ou d'une ouverture de citation, et s'il porte
* au moins une lettre. Cela laisse intacts « et/ou », « 24h/24 » et les dates
* du type 13/09/2026.
*/
function looksLikePath(path) {
	const firstSegment = path.split(/[?#]/)[0].split("/")[1] ?? "";
	return /[a-zA-ZÀ-ÿ]/.test(firstSegment);
}
/** Retire une ligne technique restée dans le texte, où qu'elle soit. */
function stripTechnicalLines(content) {
	return content.replace(/[ \t]*CLASSEMENT\s*:\s*(\{[^{}]*\})?[^\n]*/g, "").replace(/^[ \t*_]*BROUILLON[ \t*_]*:[^\n]*$/gim, "");
}
/**
* Lot J4 : un chemin n'est jamais retiré en laissant un vide (« sur la page . »).
* Il est remplacé, dans la phrase, par le nom de sa page, rendu en lien.
*/
function parseAlmaMessage(content) {
	const links = [];
	const found = [];
	const mark = (href, title, external = false) => {
		found.push(external ? {
			type: "link",
			href,
			title,
			external: true
		} : {
			type: "link",
			href,
			title
		});
		return `\u0000${found.length - 1}\u0000`;
	};
	const remember = (link) => {
		if (!links.some((l) => l.href === link.href)) links.push(link);
	};
	let text = stripTechnicalLines(content).replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]+)\)/g, (_match, title, href) => {
		if (isAllowedExternalLink(href)) return mark(href.trim(), title.trim(), true);
		const path = normalizeInternalPath(href);
		if (!path) return title;
		const link = extractedLink(path);
		remember(link);
		return mark(path, title.trim() || link.title);
	});
	const absolutePattern = /https?:\/\/(?:www\.)?guardiens\.fr\/[a-zA-Z0-9À-ÿ_?&=#./-]+/g;
	const pathPattern = /(^|[\s("'«])(\/[a-zA-Z0-9À-ÿ_?&=#./-]+)/gu;
	const consume = (href) => {
		const trailing = href.match(/[.,;:!?]+$/)?.[0] ?? "";
		const path = normalizeInternalPath(trailing ? href.slice(0, -trailing.length) : href);
		if (!path) return null;
		const link = extractedLink(path);
		remember(link);
		return `${mark(path, link.title)}${trailing}`;
	};
	text = text.replace(absolutePattern, (href) => consume(href) ?? href);
	text = text.replace(pathPattern, (match, prefix, href) => {
		const trailing = href.match(/[.,;:!?]+$/)?.[0] ?? "";
		if (!looksLikePath(trailing ? href.slice(0, -trailing.length) : href)) return match;
		const result = consume(href);
		return result === null ? match : `${prefix}${result}`;
	});
	text = text.replace(/[ \t]{2,}/g, " ").replace(/\n{3,}/g, "\n\n").trim();
	const segments = [];
	for (const [i, part] of text.split("\0").entries()) if (i % 2 === 1) segments.push(found[Number(part)]);
	else if (part) segments.push({
		type: "text",
		value: part
	});
	return {
		text: segments.map((s) => s.type === "text" ? s.value : s.title).join(""),
		segments,
		links
	};
}
function useVisualViewportHeight() {
	const [height, setHeight] = (0, import_react.useState)(() => typeof window === "undefined" ? 800 : window.innerHeight);
	(0, import_react.useEffect)(() => {
		if (typeof window === "undefined") return;
		const viewport = window.visualViewport;
		const update = () => setHeight(viewport?.height ?? window.innerHeight);
		update();
		viewport?.addEventListener("resize", update);
		viewport?.addEventListener("scroll", update);
		window.addEventListener("resize", update);
		return () => {
			viewport?.removeEventListener("resize", update);
			viewport?.removeEventListener("scroll", update);
			window.removeEventListener("resize", update);
		};
	}, []);
	return height;
}
function useDesktopLayout() {
	const [desktop, setDesktop] = (0, import_react.useState)(() => typeof window !== "undefined" && window.matchMedia("(min-width: 768px)").matches);
	(0, import_react.useEffect)(() => {
		const media = window.matchMedia("(min-width: 768px)");
		const update = () => setDesktop(media.matches);
		update();
		media.addEventListener("change", update);
		return () => media.removeEventListener("change", update);
	}, []);
	return desktop;
}
function AlmaConversation({ open, onOpenChange, surface, activeRole, initialMessage, moodLine, stageLabel, stage, bondLine, subject, focusSignal, starters, showIntro, onIntroSeen, onStarterClick, onStartersShown, onExternalLinkFollowed, onSeen, onFocus, onTyped, action, journal, onJournalAction, onJournalReply, modal = true, autoFocusInput = true }) {
	const state = (0, import_react.useSyncExternalStore)(subscribeAlmaConversation, getAlmaConversationState);
	const shownStartersKey = (open && !(journal?.invitation && !state.open) && starters && starters.length > 0 ? starters.slice(0, 2) : []).join("|");
	(0, import_react.useEffect)(() => {
		if (shownStartersKey) onStartersShown?.(shownStartersKey.split("|"));
	}, [shownStartersKey]);
	const [draft, setDraft] = (0, import_react.useState)("");
	const [compactHeader, setCompactHeader] = (0, import_react.useState)(false);
	const [thinkingLine, setThinkingLine] = (0, import_react.useState)(ALMA_THINKING_LINES[0]);
	const previousThinkingRef = (0, import_react.useRef)(-1);
	const viewportHeight = useVisualViewportHeight();
	const desktopLayout = useDesktopLayout();
	const threadRef = (0, import_react.useRef)(null);
	const inputRef = (0, import_react.useRef)(null);
	const dictatedRef = (0, import_react.useRef)(false);
	const navigate = useNavigate$1();
	const voice = useAlmaVoiceInput((text) => {
		dictatedRef.current = true;
		setDraft((current) => current ? `${current} ${text}` : text);
		inputRef.current?.focus({ preventScroll: true });
	});
	(0, import_react.useEffect)(() => {
		if (!open) return;
		onSeen?.();
		if (showIntro) onIntroSeen?.();
	}, [
		open,
		onIntroSeen,
		onSeen,
		showIntro
	]);
	(0, import_react.useEffect)(() => {
		if (!focusSignal || !open) return;
		inputRef.current?.focus({ preventScroll: true });
	}, [focusSignal, open]);
	(0, import_react.useEffect)(() => {
		if (!state.sending) return;
		let next = Math.floor(Math.random() * ALMA_THINKING_LINES.length);
		if (next === previousThinkingRef.current) next = (next + 1) % ALMA_THINKING_LINES.length;
		previousThinkingRef.current = next;
		setThinkingLine(ALMA_THINKING_LINES[next]);
	}, [state.sending]);
	(0, import_react.useEffect)(() => {
		const thread = threadRef.current;
		if (thread) thread.scrollTop = thread.scrollHeight;
	}, [state.messages.length, state.sending]);
	const journalEntries = journal?.entries ?? [];
	const hasJournal = journalEntries.length > 0;
	const messages = (0, import_react.useMemo)(() => state.open ? state.messages : hasJournal ? [] : [{
		id: "alma-opening",
		role: "alma",
		content: initialMessage
	}], [
		hasJournal,
		initialMessage,
		state.messages,
		state.open
	]);
	const placeholder = subject === "raconter la maison" ? "Répondre à Alma" : subject ? `Répondre au sujet : ${subject}` : "Posez votre question à Alma";
	const send = (text) => {
		const message = text.trim();
		if (!message || state.sending) return;
		const inputMode = dictatedRef.current ? "voice" : "keyboard";
		dictatedRef.current = false;
		setDraft("");
		openAlmaConversation(initialMessage);
		sendAlmaMessage({
			text: message,
			surface,
			activeRole,
			inputMode
		});
	};
	const submit = () => send(draft);
	const followLink = (href, click) => {
		if (isAllowedExternalLink(href)) {
			openGoogleReview("alma_panel");
			onExternalLinkFollowed?.(href);
			return;
		}
		const path = normalizeInternalPath(href);
		if (!path) return;
		trackAlmaActionClick(path, click, surface);
		onOpenChange(false);
		navigate(path);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
		open,
		onOpenChange,
		modal,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
			side: "alma",
			hideOverlay: !modal,
			"data-alma-conversation-dialog": "true",
			"data-testid": "alma-dock-panel",
			className: "alma-conversation-sheet flex gap-0 overflow-hidden p-0",
			style: { height: viewportHeight },
			onOpenAutoFocus: (event) => {
				event.preventDefault();
				if (autoFocusInput) inputRef.current?.focus({ preventScroll: true });
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, {
					className: "sr-only",
					children: "Conversation avec Alma"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, {
					className: "sr-only",
					children: "Posez une question à Alma."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: cn("alma-conversation-header shrink-0", compactHeader && "is-compact"),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "alma-sheet-handle md:hidden",
							"aria-hidden": "true"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3 pr-12",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaAvatarAnimated, {
								size: compactHeader ? 32 : desktopLayout ? 64 : 46,
								mood: state.sending ? "thinking" : "idle",
								stage,
								showHalo: true,
								"aria-hidden": true
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-heading text-[19px] leading-tight text-foreground",
										children: "Alma"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-muted-foreground",
										children: "Compagne IA de Guardiens"
									}),
									bondLine ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"data-testid": "alma-bond-line",
										onClick: () => followLink("/alma#carnet", { kind: "carnet" }),
										"aria-label": `${bondLine}. Ouvrir notre carnet`,
										className: "mt-1 text-left text-[11.5px] font-semibold text-terra underline-offset-2 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
										children: bondLine
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-[10.5px] font-bold uppercase text-terra [letter-spacing:.16em]",
										children: stageLabel ?? "Votre assistante"
									}),
									moodLine && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "alma-header-mood mt-1 font-heading text-[13px] italic text-muted-foreground",
										children: moodLine
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "alma-gold-rule mt-3 h-px w-[85%]",
							"aria-hidden": "true"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					ref: threadRef,
					className: "alma-conversation-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4 md:px-6",
					role: "log",
					"aria-live": "polite",
					onScroll: (event) => {
						if (window.matchMedia("(max-width: 767px)").matches) setCompactHeader(event.currentTarget.scrollTop > 24);
					},
					children: [
						journalEntries.map((entry, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
							"data-testid": "alma-journal-entry",
							"data-rule-key": entry.ruleKey,
							className: cn("alma-turn", index > 0 && "border-t border-[hsl(var(--line-soft))]"),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mb-2 flex items-center gap-2",
									"aria-hidden": "true",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10.5px] font-bold uppercase text-terra [letter-spacing:.16em]",
										children: entry.typeLabel
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-px flex-1 bg-[hsl(var(--line-soft))]" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "alma-turn-alma whitespace-pre-line",
									children: entry.text
								}),
								entry.action && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": "alma-journal-action",
									onClick: () => {
										onJournalAction?.(entry);
										followLink(entry.action.href, {
											kind: "journal",
											reason: entry.ruleKey
										});
									},
									className: "alma-action-link mt-3 inline-flex min-h-11 items-center gap-2 text-left text-[13px] font-bold text-pine focus-visible:ring-2 focus-visible:ring-ring",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: entry.action.label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {
										className: "h-4 w-4",
										"aria-hidden": true
									})]
								})
							]
						}, entry.ruleKey)),
						hasJournal && journal?.invitation && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							"data-testid": "alma-journal-invitation",
							className: "alma-turn alma-turn-alma border-t border-[hsl(var(--line-soft))]",
							children: journal.invitation.question
						}),
						messages.map((message, index) => {
							const parsed = parseAlmaMessage(message.content);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("article", {
								className: cn("alma-turn", (index > 0 || hasJournal) && "border-t border-[hsl(var(--line-soft))]"),
								children: message.role === "alma" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mb-2 flex items-center gap-2",
										"aria-hidden": "true",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10.5px] font-bold uppercase text-terra [letter-spacing:.16em]",
											children: "ALMA"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-px flex-1 bg-[hsl(var(--line-soft))]" })]
									}),
									parsed.segments.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "alma-turn-alma whitespace-pre-line",
										children: parsed.segments.map((segment, segIndex) => segment.type === "text" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: segment.value }, segIndex) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											"data-testid": "alma-inline-link",
											onClick: () => followLink(segment.href, { kind: "inline_link" }),
											className: "inline font-semibold text-pine underline underline-offset-4 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
											children: segment.title
										}, segIndex))
									}),
									parsed.links.filter((link) => link.kind === "source").map((link) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => followLink(link.href, { kind: "source" }),
										className: "alma-source-card notebook-card mt-3 block w-full bg-card p-4 text-left focus-visible:ring-2 focus-visible:ring-ring",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "block text-[10.5px] font-bold uppercase text-terra [letter-spacing:.16em]",
												children: link.label
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "mt-1 block font-heading text-[15px] text-foreground",
												children: link.title
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "mt-2 inline-block text-xs text-muted-foreground underline underline-offset-4",
												children: "Lire la source"
											})
										]
									}, `${message.id}-${link.href}`)),
									message.action && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										type: "button",
										"data-testid": "alma-message-action",
										onClick: () => {
											const click = {
												kind: "action",
												reason: message.action.reason
											};
											if (message.action.path === "/contact") {
												trackAlmaActionClick("/contact", click, surface);
												openAlmaHumanContact();
											} else followLink(message.action.path, click);
										},
										className: "mt-3 h-11 max-w-full justify-start gap-2 whitespace-normal text-left text-[13px] font-bold",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: message.action.label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {
											className: "h-4 w-4 shrink-0",
											"aria-hidden": true
										})]
									}),
									message.humanContact && message.action?.path !== "/contact" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"data-testid": "alma-human-contact-link",
										onClick: openAlmaHumanContact,
										className: "mt-2 inline-flex min-h-11 items-center text-left text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
										children: "Écrire à Jérémie et Elisa"
									}),
									message.chips && message.chips.length > 0 && index === messages.length - 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "no-scrollbar mt-3 flex flex-nowrap gap-2 overflow-x-auto pb-1",
										"data-testid": "alma-message-chips",
										children: message.chips.map((chip) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											type: "button",
											variant: "outline",
											onClick: () => chip.path ? followLink(chip.path, { kind: "chip" }) : chip.prompt ? send(chip.prompt) : void 0,
											className: "h-11 shrink-0 px-3 text-xs font-normal text-muted-foreground",
											children: chip.label
										}, `${message.id}-${chip.label}`))
									}),
									message.conversationId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-2 flex items-center gap-1 text-xs text-muted-foreground",
										"data-testid": "alma-feedback",
										children: message.feedback ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: message.feedback === "useful" ? "Merci, c'est noté." : "Merci, Jérémie et Elisa peuvent reprendre la suite." }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => void sendAlmaFeedback(message.id, "useful"),
												className: "min-h-11 rounded px-2 underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring",
												children: "Utile"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												"aria-hidden": true,
												children: "·"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => void sendAlmaFeedback(message.id, "not_useful"),
												className: "min-h-11 rounded px-2 underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring",
												children: "Pas utile"
											})
										] })
									})
								] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "alma-turn-user ml-auto whitespace-pre-line",
									children: message.content
								})
							}, message.id);
						}),
						!state.open && action && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							"data-testid": "alma-panel-action",
							variant: "link",
							onClick: action.onClick,
							className: "alma-action-link mt-2 h-11 px-0 text-[13px] font-bold text-pine",
							children: [action.label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {
								className: "h-4 w-4",
								"aria-hidden": true
							})]
						}),
						state.sending && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "alma-thinking flex items-center gap-3 border-t border-[hsl(var(--line-soft))] py-4",
							"aria-live": "polite",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaAvatarAnimated, {
									size: 32,
									mood: "thinking",
									stage,
									"aria-hidden": true
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-heading text-sm italic text-muted-foreground",
									children: thinkingLine
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "sr-only",
									children: "Alma prépare sa réponse."
								})
							]
						}),
						state.error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "py-3 text-xs text-destructive",
							children: state.error
						}),
						state.contactOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaHumanContactForm, { surface })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
					className: "alma-conversation-composer shrink-0 border-t border-[hsl(var(--line-soft))] bg-[hsl(var(--hero-paper))] px-4 pb-[calc(env(safe-area-inset-bottom)+1rem)] pt-3 md:px-5 md:pb-5",
					children: [
						showIntro && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							"data-testid": "alma-composer-intro",
							className: "alma-voice mb-2 text-xs",
							children: "Je lis votre dossier et je connais les guides du site. Posez moi votre question."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-end gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									ref: inputRef,
									value: draft,
									onChange: (event) => {
										if (event.target.value.length > 0 && draft.length === 0) onTyped?.();
										setDraft(event.target.value);
									},
									onFocus,
									onKeyDown: (event) => {
										if (event.key === "Enter" && !event.shiftKey) {
											event.preventDefault();
											submit();
										}
									},
									rows: 1,
									maxLength: 2e3,
									placeholder,
									"aria-label": "Votre message pour Alma",
									className: "alma-field min-h-11 max-h-24 flex-1 resize-none bg-card"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "button",
									variant: "ghost",
									size: "icon",
									onClick: voice.supported ? voice.toggle : void 0,
									disabled: !voice.supported || voice.status === "transcribing",
									"aria-label": voice.supported ? voice.status === "recording" ? "Arrêter la dictée" : "Dicter votre message" : "Dictée disponible sur les navigateurs qui la prennent en charge",
									"aria-pressed": voice.status === "recording",
									className: cn("h-[46px] w-[46px] shrink-0 rounded-full md:h-11 md:w-11", voice.status === "recording" ? "bg-destructive text-destructive-foreground" : "bg-terra-soft text-terra hover:bg-terra-soft/80"),
									children: voice.status === "recording" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, { className: "h-4 w-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, { className: "h-5 w-5" })
								}),
								draft.trim().length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "button",
									size: "icon",
									onClick: submit,
									disabled: state.sending,
									"aria-label": "Envoyer à Alma",
									className: "alma-primary-shadow h-10 w-10 shrink-0 rounded-full md:h-11 md:w-11",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-4 w-4" })
								})
							]
						}),
						!state.open && journal?.invitation && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "no-scrollbar mt-2 flex flex-nowrap gap-2 overflow-x-auto pb-1",
							"data-testid": "alma-journal-replies",
							children: journal.invitation.replies.map((reply) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								variant: "outline",
								onClick: () => {
									onJournalReply?.(reply, journalEntries[0]?.ruleKey ?? "");
									send(reply);
								},
								className: "h-11 shrink-0 px-3 text-xs font-normal text-muted-foreground",
								children: reply
							}, reply))
						}),
						!(journal?.invitation && !state.open) && starters && starters.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "no-scrollbar mt-2 flex flex-nowrap gap-2 overflow-x-auto pb-1",
							"data-testid": "alma-prompt-starters",
							children: starters.slice(0, 2).map((label) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								variant: "outline",
								onClick: () => {
									onStarterClick?.(label);
									send(label);
								},
								className: "h-11 shrink-0 px-3 text-xs font-normal text-muted-foreground",
								children: label
							}, label))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VoiceStatusLine, {
							status: voice.status,
							error: voice.error
						})
					]
				})
			]
		})
	});
}
var MAX_ENTRIES = 4;
var plural = (n, one, many) => n > 1 ? many : one;
var NUMBER_WORDS = [
	"Aucune",
	"Une",
	"Deux",
	"Trois",
	"Quatre",
	"Cinq",
	"Six",
	"Sept",
	"Huit",
	"Neuf",
	"Dix"
];
var spell = (n) => n < NUMBER_WORDS.length ? NUMBER_WORDS[n] : String(n);
var WRITERS = {
	candidatures_non_lues: (f) => {
		const n = f.unreadApplications ?? 0;
		const lue = plural(n, "candidature", "candidatures");
		return [
			`${spell(n)} ${lue} ${plural(n, "attend", "attendent")} que vous ${plural(n, "l'ouvriez", "les ouvriez")}.`,
			`${spell(n)} ${lue} ${plural(n, "est arrivée", "sont arrivées")} et ${plural(n, "reste fermée", "restent fermées")}.`,
			`Vous avez ${spell(n).toLocaleLowerCase("fr-FR")} ${lue} à découvrir.`
		];
	},
	photos_logement: () => [
		"Personne ne sait encore à quoi ressemble votre salon. C'est chez vous qu'un gardien va vivre, il aimerait voir la pièce de vie, et les alentours où il se promènera.",
		"Votre logement se devine sans se voir. Une pièce de vie, une chambre, la vue depuis la porte, et le tableau se complète.",
		"Un gardien choisit une maison autant qu'une garde. Quelques photos de la pièce de vie et des alentours suffisent à la rendre réelle."
	],
	annonce_sans_candidature: (f) => {
		const d = f.publishedSitWithoutApplicationDays ?? 0;
		const jour = plural(d, "jour", "jours");
		return [
			`Votre annonce est en ligne depuis ${spell(d).toLocaleLowerCase("fr-FR")} ${jour} et personne n'a encore écrit.`,
			`${spell(d)} ${jour} en ligne, et votre annonce attend toujours sa première candidature.`,
			"Votre annonce est en ligne depuis plus d'une semaine, et sa première candidature se fait attendre."
		];
	},
	alentours: () => [
		"Vos alentours ne sont racontés nulle part. Deux lignes sur les balades et le village, et un gardien sait où il arrive.",
		"On lit votre annonce sans savoir ce qu'il y a autour. Les chemins, le marché, le café du coin, cela se raconte en deux lignes.",
		"Ce qui entoure votre maison reste invisible. Une balade préférée et le nom du village en disent déjà beaucoup."
	],
	annonce_brouillon: (f) => {
		const day = f.draftSitWeekday ?? "";
		return [
			`Votre annonce dort en brouillon depuis ${day}.`,
			`Un brouillon d'annonce vous attend, il date de ${day}.`,
			`Votre annonce est écrite depuis ${day} et reste en brouillon.`
		];
	},
	profil: (f) => profilLines(f),
	candidature_en_attente: (f) => {
		const p = f.pendingApplication;
		const days = p?.days ?? 0;
		const jour = plural(days, "jour", "jours");
		const where = p?.city ? `pour la garde à ${p.city}` : "pour une garde";
		return [
			`Votre candidature ${where} attend depuis ${spell(days).toLocaleLowerCase("fr-FR")} ${jour}.`,
			`${spell(days)} ${jour} que votre candidature ${where} est posée, sans réponse pour l'instant.`,
			`La personne qui a reçu votre candidature ${where} ne l'a pas encore traitée, cela fait ${spell(days).toLocaleLowerCase("fr-FR")} ${jour}.`
		];
	},
	profil_gardien: (f) => profilLines(f),
	envie_benevolat: (f) => {
		const name = f.association?.name ?? "un refuge";
		return [
			`Il y a ${name} tout près de chez vous. J'irais bien voir, même de loin.`,
			`${name} existe dans votre secteur. J'aime savoir que ces endroits sont là.`,
			`${name} accueille des animaux dans votre département. Je regarde leur page de temps en temps.`
		];
	}
};
function profilLines(f) {
	const label = f.topMissing?.label ?? "";
	const points = f.topMissing?.points ?? 0;
	const point = plural(points, "point", "points");
	const separe = plural(points, "vous sépare", "vous séparent");
	return [
		`Il vous reste une chose à renseigner : ${label}. ${spell(points)} ${point}, et vous êtes au bout.`,
		`${spell(points)} ${point} ${separe} du profil complet : ${label}.`,
		`Une ligne manque encore à votre profil : ${label}. Elle vaut ${spell(points).toLocaleLowerCase("fr-FR")} ${point}.`
	];
}
var TYPE_LABELS = {
	candidatures_non_lues: "CANDIDATURES REÇUES",
	photos_logement: "VOTRE LOGEMENT",
	annonce_sans_candidature: "VOTRE ANNONCE",
	alentours: "LES ALENTOURS",
	annonce_brouillon: "VOTRE BROUILLON",
	profil: "VOTRE PROFIL",
	candidature_en_attente: "VOTRE CANDIDATURE",
	profil_gardien: "VOTRE PROFIL",
	envie_benevolat: "UNE ENVIE D'ALMA"
};
/**
* Lot ALMA2b (10/11/2026, demande de Jérémie : les réponses proposées varient) :
* chaque règle porte deux invitations ; la première est la formulation
* historique, la graine du jour choisit.
*/
var INVITATIONS = {
	candidatures_non_lues: [{
		question: "Vous voulez que je vous dise qui a écrit ?",
		replies: ["Oui, résumez moi", "J'y vais moi même"]
	}, {
		question: "Je vous présente les personnes qui ont écrit ?",
		replies: ["Oui, présentez-les moi", "Je les lis moi même"]
	}],
	photos_logement: [{
		question: "Vous avez des photos quelque part, ou il faut les faire ?",
		replies: [
			"J'en ai, je les ajoute",
			"Il faut que je les prenne",
			"Montrez moi ce qui manque"
		]
	}, {
		question: "Quelles pièces montrer en premier, d'après vous ?",
		replies: [
			"Dites-moi lesquelles",
			"Je les ajoute maintenant",
			"Quelle lumière choisir ?"
		]
	}],
	annonce_sans_candidature: [{
		question: "Vous voulez qu'on regarde ensemble ce qui retient les candidats ?",
		replies: [
			"Oui, regardons",
			"Relisez mon annonce",
			"Je préfère attendre"
		]
	}, {
		question: "On cherche ensemble ce qui fera venir les gardiens ?",
		replies: [
			"Oui, cherchons",
			"Que changer en premier ?",
			"J'attends encore un peu"
		]
	}],
	alentours: [{
		question: "Vous me racontez vos alentours, et j'en fais deux lignes ?",
		replies: [
			"Je vous raconte",
			"Proposez moi un texte",
			"Je l'écris moi même"
		]
	}, {
		question: "Qu'est-ce qu'on trouve à deux pas de chez vous ?",
		replies: [
			"Je vous dis tout",
			"Écrivez-le avec moi",
			"Je m'en occupe"
		]
	}],
	annonce_brouillon: [{
		question: "On reprend ce brouillon ensemble ?",
		replies: [
			"Oui, reprenons",
			"Dites moi ce qui manque",
			"Plus tard"
		]
	}, {
		question: "Il reste peu de chose pour le publier, on regarde ?",
		replies: [
			"Oui, regardons",
			"Qu'est-ce qui reste ?",
			"Ce soir"
		]
	}],
	profil: [{
		question: "On regarde les deux éléments qui comptent le plus ?",
		replies: ["Qu'est-ce qui manque à mon profil ?", "Un coup de main près de chez moi"]
	}, {
		question: "On complète votre profil en deux gestes ?",
		replies: ["Par quoi je commence ?", "Quelle photo choisir ?"]
	}],
	profil_gardien: [{
		question: "On regarde les deux éléments qui comptent le plus ?",
		replies: ["Qu'est-ce qui manque à mon profil ?", "Un coup de main près de chez moi"]
	}, {
		question: "On rend votre profil rassurant pour les propriétaires ?",
		replies: ["Par quoi je commence ?", "Quels savoir-faire ajouter ?"]
	}],
	candidature_en_attente: [{
		question: "Vous voulez que je vous aide à relancer ?",
		replies: ["Aidez moi à relancer", "Je patiente encore"]
	}, {
		question: "Un petit mot au propriétaire, on l'écrit ensemble ?",
		replies: ["Oui, écrivons-le", "J'attends sa réponse"]
	}],
	envie_benevolat: [{
		question: "Cela vous dit d'en savoir plus sur ce refuge ?",
		replies: ["Racontez moi", "Une autre fois"]
	}, {
		question: "Je vous présente ce refuge près de chez vous ?",
		replies: ["Oui, présentez-le moi", "Plus tard"]
	}]
};
var OWNER_ORDER = [
	"candidatures_non_lues",
	"photos_logement",
	"annonce_sans_candidature",
	"alentours",
	"annonce_brouillon",
	"profil"
];
var SITTER_ORDER = ["candidature_en_attente", "profil_gardien"];
/** La règle s'applique-t-elle au dossier fourni. */
function applies(ruleKey, f) {
	switch (ruleKey) {
		case "candidatures_non_lues": return (f.unreadApplications ?? 0) > 0;
		case "photos_logement": return f.propertyPhotoCount !== null && f.propertyPhotoCount !== void 0 && f.propertyPhotoCount < 3;
		case "annonce_sans_candidature": return (f.publishedSitWithoutApplicationDays ?? 0) > 7;
		case "alentours": return f.regionHighlightsLength !== null && f.regionHighlightsLength !== void 0 && f.regionHighlightsLength < 30;
		case "annonce_brouillon": return !!f.draftSitWeekday;
		case "profil":
		case "profil_gardien": return !!f.topMissing;
		case "candidature_en_attente": return !!f.pendingApplication && f.pendingApplication.days > 5;
		case "envie_benevolat": return !!f.association;
		default: return false;
	}
}
function actionFor(ruleKey, f) {
	switch (ruleKey) {
		case "candidatures_non_lues":
		case "photos_logement":
		case "annonce_sans_candidature":
		case "alentours":
		case "annonce_brouillon": return {
			label: "Mes annonces",
			href: "/sits"
		};
		case "candidature_en_attente": return {
			label: "Mes candidatures",
			href: "/mes-candidatures"
		};
		case "profil": return {
			label: "Mon profil propriétaire",
			href: f.topMissing?.href ?? "/owner-profile"
		};
		case "profil_gardien": return {
			label: "Mon profil gardien",
			href: f.topMissing?.href ?? "/profile"
		};
		case "envie_benevolat": return f.association ? {
			label: f.association.name,
			href: `/associations/${f.association.slug}`
		} : null;
		default: return null;
	}
}
/** L'envie revient au plus tôt un mois après deux passages sans suite. */
function envieAllowed(f) {
	if ((f.envieIgnoredCount ?? 0) < 2) return true;
	const days = f.envieDaysSinceLastShown;
	return days !== null && days !== void 0 && days >= 30;
}
function buildEntry(ruleKey, f) {
	const lines = WRITERS[ruleKey](f);
	const seed = Math.abs(Math.trunc(f.variantSeed ?? 0));
	return {
		ruleKey,
		typeLabel: TYPE_LABELS[ruleKey],
		text: lines[seed % lines.length],
		action: actionFor(ruleKey, f)
	};
}
/** Deux à quatre entrées, classées par utilité décroissante, ou rien. */
function buildAlmaJournal(facts) {
	const order = facts.activeRole === "owner" ? OWNER_ORDER : SITTER_ORDER;
	const acted = new Set(facts.actedKeys ?? []);
	const recent = new Set(facts.shownRecently ?? []);
	const candidates = order.filter((key) => applies(key, facts) && !acted.has(key));
	const fresh = candidates.filter((key) => !recent.has(key));
	let keys = fresh.length > 0 ? fresh : candidates;
	keys = keys.slice(0, MAX_ENTRIES);
	if (keys.length < MAX_ENTRIES && applies("envie_benevolat", facts) && !acted.has("envie_benevolat") && envieAllowed(facts) && (!recent.has("envie_benevolat") || keys.length === 0)) keys = [...keys, "envie_benevolat"];
	const entries = keys.map((key) => buildEntry(key, facts));
	const seed = Math.abs(Math.trunc(facts.variantSeed ?? 0));
	const variants = entries.length > 0 ? INVITATIONS[entries[0].ruleKey] : null;
	return {
		entries,
		invitation: variants ? variants[seed % variants.length] : null
	};
}
/**
* Charge les faits du dossier et construit la page du jour d'Alma (lot Y).
*
* Tout est déterministe et lu en base, aucun appel au modèle. Le calcul des
* entrées vit dans `src/lib/alma/journal.ts`, testé à part.
*/
var EMPTY_PAGE = {
	entries: [],
	invitation: null
};
var WEEKDAYS = [
	"dimanche",
	"lundi",
	"mardi",
	"mercredi",
	"jeudi",
	"vendredi",
	"samedi"
];
var daysBetween = (iso) => {
	if (!iso) return null;
	const ms = Date.now() - new Date(iso).getTime();
	if (Number.isNaN(ms)) return null;
	return Math.floor(ms / 864e5);
};
function useAlmaJournal(userId, activeRole, enabled) {
	const [page, setPage] = (0, import_react.useState)(EMPTY_PAGE);
	const completion = useProfileCompletionMissing(activeRole, enabled ? userId : void 0);
	const topMissing = (0, import_react.useMemo)(() => {
		if (!profileNudgeAllowed(completion.score)) return null;
		const item = [...completion.missing].sort((a, b) => b.points - a.points)[0];
		return item ? {
			label: item.label,
			points: item.points,
			href: item.href
		} : null;
	}, [completion.missing, completion.score]);
	(0, import_react.useEffect)(() => {
		if (!enabled || !userId) {
			setPage(EMPTY_PAGE);
			return;
		}
		let cancelled = false;
		const load = async () => {
			try {
				const facts = {
					activeRole,
					topMissing
				};
				const { data: history } = await supabase.from("alma_journal_shown").select("rule_key, shown_on, acted_at").eq("user_id", userId).order("shown_on", { ascending: false }).limit(60);
				const rows = history ?? [];
				const threeDaysAgo = (/* @__PURE__ */ new Date(Date.now() - 2592e5)).toISOString().slice(0, 10);
				facts.shownRecently = rows.filter((r) => r.shown_on >= threeDaysAgo).map((r) => r.rule_key);
				facts.actedKeys = rows.filter((r) => r.acted_at).map((r) => r.rule_key);
				const envieRows = rows.filter((r) => r.rule_key === "envie_benevolat");
				facts.envieIgnoredCount = envieRows.filter((r) => !r.acted_at).length;
				facts.envieDaysSinceLastShown = envieRows[0] ? daysBetween(`${envieRows[0].shown_on}T00:00:00Z`) : null;
				facts.variantSeed = Math.floor(Date.now() / 864e5);
				const { data: profile } = await fetchMyProfile(userId);
				if (activeRole === "owner") {
					const [{ data: sits }, { data: properties }] = await Promise.all([supabase.from("sits").select("id, status, published_at, created_at, property_id").eq("user_id", userId).in("status", ["draft", "published"]).order("created_at", { ascending: false }).limit(20), supabase.from("properties").select("id, photos, region_highlights").eq("user_id", userId)]);
					const publishedSits = (sits ?? []).filter((s) => s.status === "published");
					const sitIds = publishedSits.map((s) => s.id);
					if (sitIds.length > 0) {
						const { data: applications } = await supabase.from("applications").select("id, sit_id, viewed_at").in("sit_id", sitIds);
						const apps = applications ?? [];
						facts.unreadApplications = apps.filter((a) => !a.viewed_at).length;
						const withApplication = new Set(apps.map((a) => a.sit_id));
						facts.publishedSitWithoutApplicationDays = publishedSits.filter((s) => !withApplication.has(s.id)).map((s) => daysBetween(s.published_at ?? s.created_at) ?? 0).sort((a, b) => b - a)[0] ?? null;
					}
					const usedPropertyId = publishedSits.find((s) => s.property_id)?.property_id ?? (sits ?? []).find((s) => s.property_id)?.property_id ?? null;
					const property = (properties ?? []).find((p) => p.id === usedPropertyId) ?? (properties ?? [])[0] ?? null;
					if (property) {
						facts.propertyPhotoCount = (Array.isArray(property.photos) ? property.photos : []).length;
						facts.regionHighlightsLength = (property.region_highlights ?? "").trim().length;
					}
					const draft = (sits ?? []).find((s) => s.status === "draft" && (daysBetween(s.created_at) ?? 0) > 3);
					facts.draftSitWeekday = draft ? WEEKDAYS[new Date(draft.created_at).getDay()] : null;
				} else {
					const { data: applications } = await supabase.from("applications").select("id, status, created_at, sits(city)").eq("sitter_id", userId).eq("status", "pending").order("created_at", { ascending: true }).limit(10);
					facts.pendingApplication = (applications ?? []).map((a) => ({
						city: a.sits?.city ?? null,
						days: daysBetween(a.created_at) ?? 0
					})).sort((a, b) => b.days - a.days)[0] ?? null;
				}
				const dept = getDeptCode(profile?.postal_code ?? null);
				if (dept) {
					const { data: volunteer } = await supabase.from("volunteer_availability").select("user_id").eq("user_id", userId).maybeSingle();
					if (!volunteer) {
						const { data: association } = await supabase.from("animal_associations").select("name, slug").eq("status", "published").eq("departement_code", dept).limit(1).maybeSingle();
						facts.association = association ? {
							name: association.name,
							slug: association.slug
						} : null;
					}
				}
				const built = buildAlmaJournal(facts);
				if (cancelled) return;
				setPage(built);
				if (built.entries.length > 0) {
					const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
					await supabase.from("alma_journal_shown").upsert(built.entries.map((entry) => ({
						user_id: userId,
						rule_key: entry.ruleKey,
						shown_on: today
					})), {
						onConflict: "user_id,rule_key,shown_on",
						ignoreDuplicates: true
					});
				}
			} catch {}
		};
		load();
		return () => {
			cancelled = true;
		};
	}, [
		activeRole,
		enabled,
		topMissing,
		userId
	]);
	return {
		page,
		markActed: (0, import_react.useCallback)((ruleKey) => {
			if (!userId) return;
			const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
			supabase.from("alma_journal_shown").update({ acted_at: (/* @__PURE__ */ new Date()).toISOString() }).eq("user_id", userId).eq("rule_key", ruleKey).eq("shown_on", today);
		}, [userId])
	};
}
function shouldScheduleAutoDismiss(args) {
	return args.hasWhisper && !args.conversationOpen;
}
function autoDismissDelay(autoDismissMs) {
	return autoDismissMs ?? 2e4;
}
/** La seule ligne de texte du panneau déplié. */
function resolvePanelLine({ whisperMessage, propositionMessage, moodLine }) {
	return whisperMessage ?? propositionMessage ?? moodLine ?? "Je vous écoute. Dites-moi ce que vous cherchez.";
}
/** Ce que la phrase d'humeur affirme sur la personne, ou null si c'est un décor. */
function moodLineClaim(line) {
	const l = (line || "").toLowerCase();
	if (/votre d[ée]part/.test(l)) return "departure";
	if (/votre garde|garde (commence|d[ée]marre)/.test(l)) return "sit_soon";
	if (/candidature attend votre r[ée]ponse/.test(l)) return "owner_reply";
	if (/r[ée]ponse est attendue de votre c[ôo]t[ée]|mouvement sur votre dossier/.test(l)) return "application_waiting";
	return null;
}
/** Une phrase d'humeur n'affirme jamais ce que la base ne confirme pas. */
function isMoodLineTruthful(line, f) {
	switch (moodLineClaim(line)) {
		case null: return true;
		case "sit_soon": return f.ownerConfirmedSoon || f.sitterConfirmedSoon;
		case "departure": return f.ownerConfirmedSoon;
		case "owner_reply":
		case "application_waiting": return f.receivedPending;
	}
}
/**
* useAlmaMood, humeur du jour d'Alma (lot 2).
*
* Une humeur par session. Le tirage vient de la RPC `get_alma_mood`
* (deux phases, non répétition sur 30 jours). La météo est calculée côté
* serveur (fonction `alma-weather`, coordonnées arrondies au dixième de
* degré) : si l'appel échoue, l'humeur se calcule sur l'heure et la saison
* seules et le dock continue de fonctionner.
*
* `mood` et `line` alimentent l'affichage, ligne de statut du dock et
* phrase d'ouverture : ils restent nuls quand l'humeur doit se taire.
* `chatMood` et `chatLine` exposent l'humeur tirée en permanence, pour que
* la conversation reçoive exactement l'humeur du moment.
*/
var SESSION_KEY = "alma_mood_session";
function readSession() {
	try {
		const raw = sessionStorage.getItem(SESSION_KEY);
		return raw ? JSON.parse(raw) : null;
	} catch {
		return null;
	}
}
/**
* Contexte d'attention, lu au plus léger : gardes et candidatures.
* Lot J2-A : les deux côtés sont toujours lus (membre polyvalent), et une
* garde ne compte que confirmée avec une date de début.
*/
async function loadAttentionContext(userId) {
	const soon = new Date(Date.now() + 6048e5).toISOString().slice(0, 10);
	const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	const empty = {
		ownerConfirmedSoon: false,
		sitterConfirmedSoon: false,
		receivedPending: false
	};
	try {
		const [mySits, myApps] = await Promise.all([fetchMySitsIndex(userId), fetchMyApplicationsIndex(userId)]);
		const ownRes = { data: mySits.filter((r) => [
			"published",
			"confirmed",
			"in_progress"
		].includes(r.status)).slice(0, 20) };
		const sentRes = { data: myApps.filter((r) => ["pending", "accepted"].includes(r.status)).slice(0, 20).map((r) => ({
			status: r.status,
			sits: r.sit ? {
				status: r.sit.status,
				start_date: r.sit.start_date
			} : null
		})) };
		const own = ownRes.data ?? [];
		const sent = sentRes.data ?? [];
		const publishedIds = own.filter((r) => r.status === "published").map((r) => r.id);
		let receivedPending = false;
		if (publishedIds.length > 0) {
			const received = await fetchApplicationsOnMySits(userId);
			const published = new Set(publishedIds);
			receivedPending = received.some((r) => published.has(r.sit_id) && r.status === "pending");
		}
		const soonStart = (d) => Boolean(d) && d >= today && d <= soon;
		const ownerConfirmedSoon = own.some((r) => r.status === "confirmed" && soonStart(r.start_date));
		const sitterConfirmedSoon = sent.some((r) => r.status === "accepted" && ["confirmed", "in_progress"].includes(r.sits?.status) && soonStart(r.sits?.start_date));
		return {
			sitInProgress: own.some((r) => r.status === "in_progress") || sent.some((r) => r.status === "accepted" && r.sits?.status === "in_progress"),
			sitImminent: ownerConfirmedSoon || sitterConfirmedSoon,
			pendingApplication: receivedPending,
			truth: {
				ownerConfirmedSoon,
				sitterConfirmedSoon,
				receivedPending
			}
		};
	} catch {
		return {
			sitInProgress: false,
			sitImminent: false,
			pendingApplication: false,
			truth: empty
		};
	}
}
function useAlmaMood({ silent, conversationOpen }) {
	const { user, activeRole } = useAuth();
	const [row, setRow] = (0, import_react.useState)(() => readSession());
	const [avatar, setAvatar] = (0, import_react.useState)("idle");
	const [express, setExpress] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		if (!user?.id) return;
		(async () => {
			const { truth, ...attention } = await loadAttentionContext(user.id);
			if (cancelled) return;
			const plan = resolveMoodPlan({
				silent,
				conversationOpen,
				timeOfDay: timeOfDayFromDate(),
				...attention
			});
			setAvatar(plan.avatar);
			setExpress(plan.express);
			if (!plan.express) return;
			const cached = readSession();
			if (cached && !isMoodLineTruthful(cached.content, truth)) {
				try {
					sessionStorage.removeItem(SESSION_KEY);
				} catch {}
				setRow(null);
			} else if (cached) {
				setRow(cached);
				setAvatar(MOOD_AVATAR[cached.mood] ?? plan.avatar);
				return;
			}
			let weather = null;
			try {
				weather = await getDailyWeather(user.id);
			} catch {
				weather = null;
			}
			if (cancelled) return;
			try {
				const { data, error } = await supabase.rpc("get_alma_mood", {
					p_user_id: user.id,
					p_weather: weather,
					p_season: seasonFromDate(),
					p_time_of_day: timeOfDayFromDate(),
					p_mood: plan.forced
				});
				if (cancelled || error || !data) return;
				const picked = data;
				if (!picked?.id || !picked?.content) return;
				if (!isMoodLineTruthful(picked.content, truth)) return;
				setRow(picked);
				setAvatar(MOOD_AVATAR[picked.mood] ?? plan.avatar);
				try {
					sessionStorage.setItem(SESSION_KEY, JSON.stringify(picked));
				} catch {}
			} catch {}
		})();
		return () => {
			cancelled = true;
		};
	}, [
		user?.id,
		activeRole,
		silent,
		conversationOpen
	]);
	return {
		mood: express ? row?.mood ?? null : null,
		line: express ? row?.content ?? null : null,
		chatMood: row?.mood ?? null,
		chatLine: row?.content ?? null,
		avatar
	};
}
/**
* useAlmaMoment, lot A7 : la bulle d'un moment réel ou d'un passage de stade.
*
* Une bulle par session au plus, jamais en fréquence « silent » ni en
* catégorie muette (alma_moment), jamais un moment déjà montré
* (alma_journal_shown, rule_key « moment:<clé> » ou « stade:<stade> »).
* La décision vient de planCelebration (module partagé, testé à part).
*/
var ALMA_MOMENT_SESSION_KEY = "guardiens_alma_moment_shown";
function almaMomentSessionUsed() {
	try {
		return typeof window !== "undefined" && window.sessionStorage.getItem("guardiens_alma_moment_shown") === "1";
	} catch {
		return false;
	}
}
function markSessionUsed() {
	try {
		window.sessionStorage.setItem(ALMA_MOMENT_SESSION_KEY, "1");
	} catch {}
}
function useAlmaMoment({ userId, bond, frequency, frequencyLoading, role, enabled }) {
	const [celebration, setCelebration] = (0, import_react.useState)(null);
	const [decided, setDecided] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (decided || !enabled || !userId || !bond || frequencyLoading) return;
		if (isSafetyQuiet()) return;
		let alive = true;
		(async () => {
			try {
				const [{ data: rows, error }, profileRes] = await Promise.all([supabase.from("alma_journal_shown").select("rule_key").eq("user_id", userId).in("rule_key", BOND_RULE_KEYS), fetchMyProfile(userId).catch(() => ({ data: null }))]);
				if (!alive || error) return;
				const muted = (profileRes?.data)?.alma_muted_categories;
				const today = todayParis();
				const plan = planCelebration({
					bond,
					today,
					shownKeys: (rows ?? []).map((r) => r.rule_key),
					frequency,
					mutedCategories: Array.isArray(muted) ? muted : [],
					sessionUsed: almaMomentSessionUsed(),
					role
				});
				setDecided(true);
				const toRecord = [...plan.recordSilently, ...plan.celebrate ? [plan.celebrate.ruleKey] : []];
				if (toRecord.length) await supabase.from("alma_journal_shown").upsert(toRecord.map((rule_key) => ({
					user_id: userId,
					rule_key,
					shown_on: today
				})), {
					onConflict: "user_id,rule_key,shown_on",
					ignoreDuplicates: true
				});
				if (!alive || !plan.celebrate) return;
				markSessionUsed();
				setCelebration(plan.celebrate);
				trackEvent("alma_moment_shown", { metadata: {
					rule_key: plan.celebrate.ruleKey,
					kind: plan.celebrate.kind,
					stage: bond.stage
				} });
			} catch {}
		})();
		return () => {
			alive = false;
		};
	}, [
		bond,
		decided,
		enabled,
		frequency,
		frequencyLoading,
		role,
		userId
	]);
	(0, import_react.useEffect)(() => {
		if (frequency === "silent") setCelebration(null);
	}, [frequency]);
	return {
		celebration,
		dismiss: (0, import_react.useCallback)(() => setCelebration(null), []),
		act: (0, import_react.useCallback)(() => {
			if (!celebration || !userId) return;
			trackEvent("alma_moment_clicked", { metadata: {
				rule_key: celebration.ruleKey,
				kind: celebration.kind,
				href: celebration.action.href
			} });
			supabase.from("alma_journal_shown").update({ acted_at: (/* @__PURE__ */ new Date()).toISOString() }).eq("user_id", userId).eq("rule_key", celebration.ruleKey);
			setCelebration(null);
		}, [celebration, userId])
	};
}
/**
* <AlmaMomentBubble />, lot A7 : bulle courte au-dessus du dock replié pour
* un moment réel ou un passage de stade. Elle ne déplie jamais le panneau :
* un bouton utile, une croix pour la fermer.
*/
function AlmaMomentBubble({ celebration, onAction, onDismiss }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		role: "status",
		"data-testid": "alma-moment-bubble",
		"data-rule-key": celebration.ruleKey,
		className: "pointer-events-auto relative mb-2 w-full max-w-[19rem] rounded-2xl border border-border bg-card/95 px-4 py-3 pr-10 text-left shadow-md backdrop-blur",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[10.5px] font-bold uppercase text-terra [letter-spacing:.16em]",
				children: "Notre carnet"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm leading-snug text-foreground",
				children: celebration.text
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				"data-testid": "alma-moment-action",
				onClick: onAction,
				className: "mt-2 inline-flex min-h-11 items-center text-[13px] font-bold text-pine focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
				children: celebration.action.label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				"aria-label": "Fermer",
				onClick: onDismiss,
				className: "absolute right-1 top-1 flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
					className: "h-4 w-4",
					"aria-hidden": true
				})
			})
		]
	});
}
var ALMA_SPONTANEOUS_SESSION_KEY = "alma_spontaneous_opened";
/** Lot ALMA4 : 12 s (6 s avant), le temps de lire trois lignes et de répondre. */
var ALMA_PEEK_DURATION_MS = 12e3;
/** Types de whisper qui ne déplient jamais le panneau d'eux-mêmes. */
var ALMA_PREVIEW_ONLY_TYPES = ["usage_nudge"];
function decideWhisperArrival(input) {
	if (input.isMobile) return input.pathname === "/dashboard" || input.pathname.startsWith("/dashboard/") ? "badge_only" : "peek";
	if (input.spontaneousAlreadyUsed || input.formFieldFocused) return "badge_only";
	if (input.whisperType && ALMA_PREVIEW_ONLY_TYPES.includes(input.whisperType)) return "peek";
	return "open_spontaneous";
}
function isMobileViewport() {
	if (typeof window === "undefined" || !window.matchMedia) return false;
	return !window.matchMedia("(min-width: 768px)").matches;
}
function isFormFieldFocused() {
	if (typeof document === "undefined") return false;
	const el = document.activeElement;
	if (!el) return false;
	const tag = el.tagName;
	return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable === true;
}
function spontaneousUsedThisSession() {
	try {
		return sessionStorage.getItem(ALMA_SPONTANEOUS_SESSION_KEY) === "1";
	} catch {
		return false;
	}
}
function markSpontaneousUsed() {
	try {
		sessionStorage.setItem(ALMA_SPONTANEOUS_SESSION_KEY, "1");
	} catch {}
}
var REPLY_CHIP_LABELS = {
	another: "Une autre !",
	tell: "Raconte"
};
/** Écrans d'action : l'aperçu y tient sur une ligne, sans puce. */
var REPLY_CHIP_ACTION_SURFACES = ["sit_detail"];
var UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function isFactId(value) {
	return typeof value === "string" && UUID_RE.test(value);
}
function isActionSurface(surface) {
	return !!surface && REPLY_CHIP_ACTION_SURFACES.includes(surface);
}
/** La puce d'un type de fait : la blague appelle « Une autre ! », le reste « Raconte ». */
function replyChipKindForFact(factType) {
	if (!factType || factType === "usage_nudge" || factType === "unknown") return null;
	return factType === "animal_humor" ? "another" : "tell";
}
/**
* Puce à poser sous l'aperçu d'un murmure, ou null. Seul un fait d'Alma
* identifié en porte une, jamais une relance d'usage (elle a son bouton),
* jamais sur un écran d'action.
*/
function replyChipForWhisper(whisper) {
	if (!whisper || whisper.type !== "cultural_fact") return null;
	if (isActionSurface(whisper.surface)) return null;
	const meta = whisper.metadata ?? {};
	const factId = meta.fact_id;
	const factType = typeof meta.fact_type === "string" ? meta.fact_type : null;
	if (!isFactId(factId)) return null;
	const kind = replyChipKindForFact(factType);
	if (!kind || !factType) return null;
	return {
		kind,
		label: REPLY_CHIP_LABELS[kind],
		factId,
		factType
	};
}
function peekLines(surface) {
	return isActionSurface(surface) ? 1 : 4;
}
/** Métadonnées de alma_cultural_fact_seen, ou null si le murmure n'est pas un fait. */
function factSeenPayload(whisper, display) {
	if (!whisper) return null;
	if (whisper.type !== "cultural_fact" && whisper.type !== "usage_nudge") return null;
	const meta = whisper.metadata ?? {};
	const factId = typeof meta.fact_id === "string" ? meta.fact_id : null;
	if (!factId) return null;
	return {
		fact_id: factId,
		fact_type: whisper.type === "usage_nudge" ? "usage_nudge" : typeof meta.fact_type === "string" ? meta.fact_type : "unknown",
		surface: whisper.surface ?? "unknown",
		display
	};
}
function isHumorFact(payload) {
	return payload?.fact_type === HUMOR_FACT_TYPE;
}
/**
* Un seul comptage par murmure : renvoie true la première fois qu'un
* identifiant est vu, false ensuite.
*/
function firstDisplayOf(seen, whisperId) {
	if (!whisperId || seen.has(whisperId)) return false;
	seen.add(whisperId);
	return true;
}
/**
* <AlmaDock />, présence persistante d'Alma en bas à droite.
*
* Remplace le rendu flottant indépendant des whispers (ancien AlmaWhisperOutlet).
* Le dock est monté une seule fois dans AppLayout (surfaces authentifiées).
*
* - État REPLIÉ : avatar Alma (image PNG réelle) posé dans un contenant arrondi
*   avec ombre de contact (grounded), petit label « Alma », animation de
*   respiration continue en motion-safe. Frétillement au survol.
* - État DÉPLIÉ : panneau au-dessus du dock affichant currentWhisper (message,
*   action principale, dismiss). Se déplie automatiquement quand un whisper
*   apparaît, se replie sur dismiss ou au clic sur le chevron.
* - Bouton silence : bascule profiles.alma_frequency entre "silent" et
*   "balanced". En silence, le dock reste visible mais ne s'ouvre plus tout seul.
*
* Ne change AUCUNE logique du scheduler (canEmit, queue, dismissCurrent).
* Ne rend jamais AlmaAvatarLottie.
*/
var STAGE_DOT_CLASS = {
	nouvelle: "bg-muted-foreground/70",
	eveillee: "bg-sky-500",
	complice: "bg-primary",
	fidele: "bg-amber-500"
};
var STAGE_SHORT_LABEL = {
	nouvelle: "Nouvelle",
	eveillee: "Éveillée",
	complice: "Proche",
	fidele: "Fidèle"
};
function buildProposition(evolution, activeRole) {
	if (!evolution) return null;
	const { signals } = evolution;
	if (profileNudgeAllowed(signals.profileCompletion)) return {
		message: "Complétons votre profil pour qu'Alma vous accompagne mieux.",
		ctaLabel: "Compléter mon profil",
		ctaTo: activeRole === "sitter" ? "/profile" : "/owner-profile"
	};
	if (!signals.identityVerified) return {
		message: "Vérifions votre identité pour rassurer la communauté.",
		ctaLabel: "Vérifier mon identité",
		ctaTo: "/settings?section=security&src=alma_dock"
	};
	if (activeRole === "owner") {
		if (signals.hasDraftSit) return {
			message: "Reprenons votre brouillon d'annonce, il n'attend que vous.",
			ctaLabel: "Reprendre le brouillon",
			ctaTo: "/sits"
		};
		if (signals.publishedSitsCount === 0 && signals.allSitsCount === 0) return {
			message: "Publions votre première annonce pour trouver une personne de confiance.",
			ctaLabel: "Publier une annonce",
			ctaTo: "/sits/create"
		};
	} else if (signals.applicationsCount === 0) return {
		message: "Trouvons une garde qui vous ressemble près de chez vous.",
		ctaLabel: "Voir les annonces",
		ctaTo: "/annonces"
	};
	return null;
}
function useIsRadixModalOpen() {
	const [isOpen, setIsOpen] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (typeof document === "undefined") return;
		const compute = () => {
			const hasOpenDialog = Array.from(document.querySelectorAll("[role=\"dialog\"][data-state=\"open\"], [role=\"alertdialog\"][data-state=\"open\"]")).some((dialog) => dialog.dataset.almaConversationDialog !== "true");
			setIsOpen(hasOpenDialog);
		};
		compute();
		const mo = new MutationObserver(compute);
		mo.observe(document.body, {
			childList: true,
			subtree: true,
			attributes: true,
			attributeFilter: ["data-state", "data-scroll-locked"]
		});
		return () => mo.disconnect();
	}, []);
	return isOpen;
}
var FREQUENCY_CHOICES = [
	{
		value: "silent",
		label: "Silencieuse"
	},
	{
		value: "low",
		label: "Peu bavarde"
	},
	{
		value: "balanced",
		label: "Modérée (recommandée)"
	},
	{
		value: "talkative",
		label: "Bavarde"
	}
];
/**
* Retour visible de la dictée : écoute en cours, transcription en cours,
* et message d'échec renvoyé par la fonction quand il existe.
*/
function VoiceStatusLine({ status, error }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"aria-live": "polite",
		className: "mt-1 min-h-[16px] px-1",
		children: [
			status === "recording" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "flex items-center gap-1.5 text-[11px] text-muted-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-2 w-2 rounded-full bg-destructive animate-pulse" }), "Je vous écoute"]
			}),
			status === "transcribing" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[11px] text-muted-foreground",
				children: "Je transcris"
			}),
			status === "idle" && error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[11px] text-muted-foreground",
				children: error
			})
		]
	});
}
function AlmaDock() {
	const { isAuthenticated } = useAuth();
	if (!isAuthenticated) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaDockInner, {});
}
function AlmaDockInner() {
	const { currentWhisper, dismissCurrent, requestNextTip } = useAlma();
	const { frequency, setFrequency, loading: frequencyLoading } = useAlmaFrequency();
	const { hidden, setHidden, loading: hiddenLoading } = useAlmaHidden();
	const { activeRole, user } = useAuth();
	const userId = user?.id ?? null;
	const { data: evolution } = useAlmaEvolution();
	const isModalOpen = useIsRadixModalOpen();
	const location = useLocation$1();
	const navigate = useNavigate$1();
	const { toast } = useToast();
	const [expanded, setExpanded] = (0, import_react.useState)(false);
	const pillHiddenHere = isAlmaPillHiddenOn(location.pathname);
	const compactHere = /^\/(recherche-gardiens|search|annonces(\/international)?)\/?$/.test(location.pathname);
	const readingCollapsed = useArticleReadingCollapse(!expanded && isArticleReadingPath(location.pathname), location.pathname);
	const { bond } = useAlmaBond(expanded || !pillHiddenHere);
	const bondLine = bondHeaderLine(bond, todayParis());
	const moment = useAlmaMoment({
		userId,
		bond,
		frequency,
		frequencyLoading,
		role: activeRole === "owner" ? "owner" : "sitter",
		enabled: !expanded && !pillHiddenHere && !compactHere && !hidden && !hiddenLoading
	});
	const [spontaneous, setSpontaneous] = (0, import_react.useState)(false);
	const [userCollapsed, setUserCollapsed] = (0, import_react.useState)(false);
	const [peekId, setPeekId] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!peekId) return;
		const t = setTimeout(() => setPeekId(null), ALMA_PEEK_DURATION_MS);
		return () => clearTimeout(t);
	}, [peekId]);
	(0, import_react.useEffect)(() => {
		if (!peekId) return;
		let armed = false;
		const arm = window.setTimeout(() => {
			armed = true;
		}, 800);
		const onScroll = () => {
			if (armed) setPeekId(null);
		};
		window.addEventListener("scroll", onScroll, {
			capture: true,
			passive: true
		});
		return () => {
			window.clearTimeout(arm);
			window.removeEventListener("scroll", onScroll, { capture: true });
		};
	}, [peekId]);
	const [entryContext, setEntryContext] = (0, import_react.useState)(null);
	const triggerRef = (0, import_react.useRef)(null);
	const conversation = (0, import_react.useSyncExternalStore)(subscribeAlmaConversation, getAlmaConversationState);
	useAlmaInstallSuggestion(!frequencyLoading && !hiddenLoading && !hidden && frequency !== "silent" && !isModalOpen && !conversation.open);
	const almaMood = useAlmaMood({
		silent: frequency === "silent",
		conversationOpen: conversation.open
	});
	(0, import_react.useEffect)(() => {
		setAlmaMoodContext({
			mood: almaMood.chatMood,
			line: almaMood.chatLine
		});
	}, [almaMood.chatMood, almaMood.chatLine]);
	const [reaction, setReaction] = (0, import_react.useState)(null);
	const lastAlmaCountRef = (0, import_react.useRef)(0);
	(0, import_react.useEffect)(() => {
		const almaCount = conversation.messages.filter((m) => m.role === "alma").length;
		if (almaCount > lastAlmaCountRef.current) {
			lastAlmaCountRef.current = almaCount;
			setReaction("happy");
			const t = setTimeout(() => setReaction(null), 2500);
			return () => clearTimeout(t);
		}
		lastAlmaCountRef.current = almaCount;
	}, [conversation.messages]);
	const playPlayful = (0, import_react.useCallback)(() => {
		setReaction("playful");
		setTimeout(() => setReaction((r) => r === "playful" ? null : r), 1500);
	}, []);
	const timerRef = (0, import_react.useRef)(null);
	const remainingRef = (0, import_react.useRef)(0);
	const startedAtRef = (0, import_react.useRef)(0);
	const pausedRef = (0, import_react.useRef)(false);
	const isSilent = frequency === "silent";
	(0, import_react.useEffect)(() => {
		if (currentWhisper) {
			setUserCollapsed(false);
			const arrival = decideWhisperArrival({
				isMobile: isMobileViewport(),
				pathname: location.pathname,
				spontaneousAlreadyUsed: spontaneousUsedThisSession(),
				formFieldFocused: isFormFieldFocused(),
				whisperType: currentWhisper.type
			});
			if (arrival === "open_spontaneous") {
				markSpontaneousUsed();
				setEntryContext(null);
				setSpontaneous(true);
				setExpanded(true);
				trackEvent("alma_dock_expanded", { metadata: {
					surface: surfaceFromPath(location.pathname, activeRole),
					origin: "whisper"
				} });
			} else if (arrival === "peek") setPeekId(currentWhisper.id);
		} else {
			setPeekId(null);
			if (userCollapsed) setExpanded(false);
		}
	}, [currentWhisper?.id]);
	(0, import_react.useEffect)(() => {
		const onOpen = (event) => {
			const detail = event.detail ?? {};
			triggerRef.current = detail.trigger ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
			setEntryContext(detail);
			setSpontaneous(false);
			setExpanded(true);
			setUserCollapsed(false);
			setFocusSignal((value) => value + 1);
		};
		window.addEventListener(ALMA_OPEN_DOCK_EVENT, onOpen);
		return () => window.removeEventListener(ALMA_OPEN_DOCK_EVENT, onOpen);
	}, []);
	const doDismiss = (0, import_react.useCallback)((reason, actionId) => {
		dismissCurrent(reason, actionId);
	}, [dismissCurrent]);
	(0, import_react.useEffect)(() => {
		if (!shouldScheduleAutoDismiss({
			hasWhisper: !!currentWhisper,
			conversationOpen: conversation.open
		})) {
			if (timerRef.current) window.clearTimeout(timerRef.current);
			timerRef.current = null;
			return;
		}
		const total = autoDismissDelay(currentWhisper?.autoDismissMs);
		suspendedRef.current = false;
		pausedRef.current = false;
		remainingRef.current = total;
		startedAtRef.current = Date.now();
		if (timerRef.current) window.clearTimeout(timerRef.current);
		timerRef.current = window.setTimeout(() => doDismiss("timeout"), total);
		return () => {
			if (timerRef.current) window.clearTimeout(timerRef.current);
			timerRef.current = null;
		};
	}, [
		currentWhisper?.id,
		conversation.open,
		doDismiss
	]);
	const suspendedRef = (0, import_react.useRef)(false);
	const suspendAutoDismiss = (0, import_react.useCallback)(() => {
		suspendedRef.current = true;
		if (timerRef.current) window.clearTimeout(timerRef.current);
		timerRef.current = null;
		pausedRef.current = true;
	}, []);
	const [focusSignal, setFocusSignal] = (0, import_react.useState)(0);
	const composerSeenRef = (0, import_react.useRef)(false);
	const composerFocusedRef = (0, import_react.useRef)(false);
	const composerTypedRef = (0, import_react.useRef)(false);
	const whisper = (() => {
		if (!currentWhisper) return null;
		const ctaAction = currentWhisper.metadata?.cta_action;
		const href = resolveAlmaCtaHref(ctaAction);
		if (href && currentWhisper.primaryAction) return {
			...currentWhisper,
			primaryAction: {
				...currentWhisper.primaryAction,
				onClick: () => navigate(href)
			}
		};
		return currentWhisper;
	})();
	const dockRendered = !hidden && !hiddenLoading && !isModalOpen;
	const peekVisible = dockRendered && !pillHiddenHere && !!peekId && !!whisper && !expanded && peekId === whisper.id;
	const panelShowsWhisper = dockRendered && expanded && !!whisper && !entryContext?.instantLine;
	const peekTrackedRef = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	const factSeenRef = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	(0, import_react.useEffect)(() => {
		if (!whisper) return;
		if (peekVisible && firstDisplayOf(peekTrackedRef.current, whisper.id)) trackEvent("alma_whisper_peek_shown", { metadata: {
			surface: surfaceFromPath(location.pathname, activeRole),
			whisper_type: whisper.type,
			chip: replyChipForWhisper(whisper)?.kind ?? null
		} });
		const display = peekVisible ? "peek" : panelShowsWhisper ? "panel" : null;
		if (!display) return;
		const payload = factSeenPayload(whisper, display);
		if (!payload || !firstDisplayOf(factSeenRef.current, whisper.id)) return;
		trackEvent("alma_cultural_fact_seen", { metadata: { ...payload } });
		if (isHumorFact(payload)) markHumorShown();
	}, [
		peekVisible,
		panelShowsWhisper,
		whisper?.id
	]);
	const handleAction = (onClick, actionId) => {
		if (!whisper) return;
		trackEvent("alma_whisper_action_clicked", { metadata: {
			whisper_type: whisper.type,
			action_id: actionId,
			fact_id: whisper.metadata?.fact_id ?? null
		} });
		onClick();
		doDismiss("action_clicked", actionId);
	};
	const changeFrequency = (0, import_react.useCallback)(async (next) => {
		if (next === frequency) return;
		await setFrequency(next);
		trackEvent("alma_frequency_changed", { metadata: {
			from: frequency,
			to: next,
			source: "dock_menu"
		} });
		if (next === "silent") {
			setExpanded(false);
			setUserCollapsed(true);
		}
	}, [frequency, setFrequency]);
	const handleHide = (0, import_react.useCallback)(async () => {
		await setHidden(true);
		trackEvent("alma_frequency_changed", { metadata: {
			hidden: true,
			source: "dock_menu",
			action: "hide"
		} });
		toast({
			title: "Alma est masquée.",
			description: "Vous pouvez la réafficher dans Réglages, section Alma."
		});
	}, [setHidden, toast]);
	const restoreTriggerFocus = (0, import_react.useCallback)(() => {
		const trigger = triggerRef.current;
		triggerRef.current = null;
		window.requestAnimationFrame(() => {
			if (trigger?.isConnected) trigger.focus({ preventScroll: true });
		});
	}, []);
	const collapse = () => {
		setExpanded(false);
		setUserCollapsed(true);
		if (whisper) doDismiss("closed_manually");
		restoreTriggerFocus();
	};
	const mood = whisper?.primaryAction ? "attentive" : "idle";
	const rawProposition = !whisper && !isSilent ? buildProposition(evolution, activeRole) : null;
	const proposition = rawProposition && rawProposition.ctaTo.split(/[?#]/)[0] === location.pathname ? null : rawProposition;
	const stage = bond?.stage ?? evolution?.stage ?? null;
	const avatarSize = stage ? {
		nouvelle: 40,
		eveillee: 44,
		complice: 46,
		fidele: 48
	}[stage] : 40;
	surfaceFromPath(location.pathname, activeRole);
	const panelAvatarMood = isSilent ? "sleepy" : conversation.sending ? "thinking" : reaction ? reaction : mood === "attentive" ? "attentive" : almaMood.avatar;
	const panelLine = resolvePanelLine({
		whisperMessage: entryContext?.instantLine ?? whisperPanelMessage(whisper),
		propositionMessage: proposition?.message ?? null,
		moodLine: isSilent ? null : almaMood.line
	});
	(0, import_react.useEffect)(() => {
		if (typeof document === "undefined") return;
		if (expanded) document.body.dataset.almaDockExpanded = "true";
		else delete document.body.dataset.almaDockExpanded;
		return () => {
			delete document.body.dataset.almaDockExpanded;
		};
	}, [expanded]);
	const openPanel = (0, import_react.useCallback)((origin, trigger) => {
		setPeekId(null);
		triggerRef.current = trigger ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
		setEntryContext(null);
		setSpontaneous(false);
		setExpanded(true);
		setUserCollapsed(false);
		composerSeenRef.current = false;
		composerFocusedRef.current = false;
		composerTypedRef.current = false;
		trackEvent("alma_dock_expanded", { metadata: {
			surface: surfaceFromPath(location.pathname, activeRole),
			origin
		} });
		setFocusSignal((value) => value + 1);
	}, [location.pathname, activeRole]);
	const peekChip = replyChipForWhisper(whisper);
	const [replyThread, setReplyThread] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!expanded) setReplyThread(false);
	}, [expanded]);
	const onPeekChip = (0, import_react.useCallback)((trigger) => {
		if (!whisper || !peekChip) return;
		const surface = surfaceFromPath(location.pathname, activeRole);
		trackEvent("alma_whisper_reply_clicked", { metadata: {
			chip: peekChip.kind,
			fact_id: peekChip.factId,
			fact_type: peekChip.factType,
			surface
		} });
		const factText = whisper.message;
		openPanel("reply_chip", trigger);
		sendAlmaReplyChip({
			factText,
			chipLabel: peekChip.label,
			factId: peekChip.factId,
			surface,
			activeRole: activeRole === "owner" ? "owner" : "sitter"
		});
		setReplyThread(true);
		doDismiss("action_clicked");
	}, [
		whisper,
		peekChip,
		location.pathname,
		activeRole,
		openPanel,
		doDismiss
	]);
	const openFromPill = (0, import_react.useCallback)((trigger) => {
		openPanel("pill", trigger);
	}, [openPanel]);
	const composerSurface = surfaceFromPath(location.pathname, activeRole);
	const promptSurface = promptSurfaceFromPath(location.pathname);
	const [listingWithoutApplication, setListingWithoutApplication] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!userId || !expanded || promptSurface !== "my_sits" || activeRole !== "owner") return;
		let alive = true;
		(async () => {
			try {
				const { data: sits } = await supabase.from("sits").select("id").eq("user_id", userId).eq("status", "published");
				const ids = (sits ?? []).map((s) => s.id);
				if (ids.length === 0) return;
				const { data: apps } = await supabase.from("applications").select("id").in("sit_id", ids).limit(1);
				if (alive) setListingWithoutApplication((apps?.length ?? 0) === 0);
			} catch {}
		})();
		return () => {
			alive = false;
		};
	}, [
		userId,
		expanded,
		promptSurface,
		activeRole
	]);
	const starterRecentKey = `${ALMA_STARTERS_RECENT_KEY}:${userId ?? "anon"}`;
	const [starterRecent, setStarterRecent] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		if (expanded) return;
		try {
			const raw = localStorage.getItem(starterRecentKey);
			const parsed = raw ? JSON.parse(raw) : [];
			setStarterRecent(Array.isArray(parsed) ? parsed.filter((s) => typeof s === "string") : []);
		} catch {
			setStarterRecent([]);
		}
	}, [expanded, starterRecentKey]);
	const defaultStarters = resolveVariedStarters({
		surface: promptSurface,
		ctx: {
			hasDraftSit: evolution?.signals.hasDraftSit ?? false,
			hasPublishedSitWithoutApplication: listingWithoutApplication,
			activeRole: activeRole === "owner" ? "owner" : "sitter"
		},
		whisperType: currentWhisper?.type ?? null,
		seed: Math.floor(Date.now() / 864e5),
		recent: starterRecent
	});
	const starters = entryContext?.readyReplies?.slice(0, 2) ?? defaultStarters;
	const onStartersShown = (0, import_react.useCallback)((shown) => {
		try {
			const raw = localStorage.getItem(starterRecentKey);
			const parsed = raw ? JSON.parse(raw) : [];
			const prev = Array.isArray(parsed) ? parsed.filter((s) => typeof s === "string") : [];
			localStorage.setItem(starterRecentKey, JSON.stringify(rememberStarters(prev, shown)));
		} catch {}
	}, [starterRecentKey]);
	const conversationAction = whisper?.primaryAction ? {
		label: whisper.primaryAction.label,
		onClick: () => handleAction(whisper.primaryAction.onClick, whisper.primaryAction.actionId)
	} : proposition ? {
		label: proposition.ctaLabel,
		onClick: () => {
			navigate(proposition.ctaTo);
			setExpanded(false);
		}
	} : null;
	const introKey = userId ? `${ALMA_COMPOSER_INTRO_STORAGE_KEY}:${userId}` : ALMA_COMPOSER_INTRO_STORAGE_KEY;
	const [showIntro, setShowIntro] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (typeof window === "undefined") return;
		setShowIntro(shouldShowComposerIntro(window.localStorage.getItem(introKey)));
	}, [introKey]);
	const onIntroSeen = (0, import_react.useCallback)(() => {
		if (typeof window !== "undefined") window.localStorage.setItem(introKey, "true");
	}, [introKey]);
	const whisperOwnsPanel = !!whisper && whisperPanelMessage(whisper) !== whisper.message;
	const { page: journal, markActed } = useAlmaJournal(userId ?? void 0, activeRole === "owner" ? "owner" : "sitter", expanded);
	const journalShownRef = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		if (!expanded) {
			journalShownRef.current = false;
			return;
		}
		if (journalShownRef.current || journal.entries.length === 0) return;
		journalShownRef.current = true;
		trackEvent("alma_journal_page_shown", { metadata: {
			surface: composerSurface,
			rule_keys: journal.entries.map((entry) => entry.ruleKey).join(","),
			entries_count: journal.entries.length
		} });
	}, [
		composerSurface,
		expanded,
		journal.entries
	]);
	const onJournalAction = (0, import_react.useCallback)((entry) => {
		markActed(entry.ruleKey);
		trackEvent("alma_journal_action_clicked", { metadata: {
			surface: composerSurface,
			rule_key: entry.ruleKey
		} });
	}, [composerSurface, markActed]);
	const onJournalReply = (0, import_react.useCallback)((reply, ruleKey) => {
		trackEvent("alma_journal_reply_clicked", { metadata: {
			surface: composerSurface,
			rule_key: ruleKey,
			label: reply
		} });
	}, [composerSurface]);
	const onStarterClick = (0, import_react.useCallback)((label) => {
		trackEvent("alma_prompt_suggestion_clicked", { metadata: {
			surface: composerSurface,
			label
		} });
	}, [composerSurface]);
	const onComposerSeen = (0, import_react.useCallback)(() => {
		if (composerSeenRef.current) return;
		composerSeenRef.current = true;
		trackEvent("alma_composer_seen", { metadata: { surface: composerSurface } });
	}, [composerSurface]);
	const onComposerFocused = (0, import_react.useCallback)(() => {
		suspendAutoDismiss();
		if (composerFocusedRef.current) return;
		composerFocusedRef.current = true;
		trackEvent("alma_composer_focused", { metadata: { surface: composerSurface } });
	}, [composerSurface, suspendAutoDismiss]);
	const onComposerTyped = (0, import_react.useCallback)(() => {
		suspendAutoDismiss();
		if (composerTypedRef.current) return;
		composerTypedRef.current = true;
		trackEvent("alma_composer_typed", { metadata: { surface: composerSurface } });
	}, [composerSurface, suspendAutoDismiss]);
	const askForTip = (0, import_react.useCallback)((source) => {
		trackEvent("alma_whisper_action_clicked", { metadata: {
			whisper_type: "on_demand_tip",
			action_id: `on_demand_${source}`
		} });
		requestNextTip({
			surface: surfaceFromPath(location.pathname, activeRole),
			preferNudge: false,
			onDemand: true,
			emptyMessage: "Rien de neuf pour l'instant, revenez un peu plus tard."
		});
		triggerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
		setEntryContext(null);
		setSpontaneous(false);
		setExpanded(true);
		setUserCollapsed(false);
		setFocusSignal((value) => value + 1);
	}, [
		location.pathname,
		activeRole,
		requestNextTip
	]);
	const startConversation = () => {
		openAlmaConversation(whisper?.message ?? proposition?.message ?? "Je vous écoute. Dites-moi ce que vous cherchez.");
		trackEvent("alma_conversation_opened", { metadata: { surface: surfaceFromPath(location.pathname, activeRole) } });
		triggerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
		setSpontaneous(false);
		setExpanded(true);
		setUserCollapsed(false);
		setFocusSignal((value) => value + 1);
	};
	if (isModalOpen) return null;
	if (hidden) return null;
	const hideCollapsedPill = isAlmaPillHiddenOn(location.pathname);
	if (hideCollapsedPill && !expanded) return null;
	const compactDock = !expanded && /^\/(recherche-gardiens|search|annonces(\/international)?)\/?$/.test(location.pathname);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("fixed z-40 pointer-events-none flex flex-col items-end", "left-3 right-3 md:left-auto md:right-6", "bottom-[calc(env(safe-area-inset-bottom,0px)+5.5rem+var(--cookie-banner-h,0px))] md:bottom-[calc(1.5rem+var(--cookie-banner-h,0px))]"),
		children: [
			expanded && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaConversation, {
				open: expanded,
				modal: !spontaneous,
				autoFocusInput: !spontaneous,
				onOpenChange: (open) => {
					if (open) return;
					setExpanded(false);
					setUserCollapsed(true);
					if (whisper) doDismiss("closed_manually");
					restoreTriggerFocus();
				},
				surface: surfaceFromPath(location.pathname, activeRole),
				activeRole: activeRole === "owner" ? "owner" : "sitter",
				initialMessage: panelLine,
				moodLine: isSilent || whisper ? null : almaMood.line,
				stageLabel: stage ? STAGE_SHORT_LABEL[stage] : void 0,
				stage: stage ?? void 0,
				bondLine,
				subject: entryContext?.subject,
				focusSignal,
				starters,
				showIntro,
				onIntroSeen,
				onStarterClick,
				onStartersShown,
				onExternalLinkFollowed: () => {
					if (whisper?.type !== "community_google_review") return;
					handleAction(() => {
						if (userId) markGoogleReviewInviteRead(userId);
					}, "google_review");
				},
				onSeen: onComposerSeen,
				onFocus: onComposerFocused,
				onTyped: onComposerTyped,
				action: conversationAction,
				journal: whisperOwnsPanel || replyThread ? null : journal,
				onJournalAction,
				onJournalReply
			}),
			!hideCollapsedPill && !compactDock && !expanded && !peekId && !isSilent && moment.celebration && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaMomentBubble, {
				celebration: moment.celebration,
				onDismiss: moment.dismiss,
				onAction: () => {
					const href = moment.celebration.action.href;
					moment.act();
					navigate(href);
				}
			}),
			peekVisible && whisper && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				"data-testid": "alma-whisper-peek-card",
				className: cn("pointer-events-auto mb-2 max-w-[min(24rem,100%)] border border-border bg-card/95 text-left shadow-md backdrop-blur", peekLines(whisper.surface) === 1 && !peekChip ? "rounded-full" : "rounded-2xl"),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"data-testid": "alma-whisper-peek",
					onClick: (e) => openPanel("peek", e.currentTarget),
					className: cn("block w-full px-3 text-left text-sm leading-snug text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", peekLines(whisper.surface) === 1 ? "rounded-full py-1.5" : "rounded-2xl pt-2", peekLines(whisper.surface) !== 1 && !peekChip && "pb-2"),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: peekLines(whisper.surface) === 1 ? "block truncate" : "line-clamp-4",
						children: whisper.message
					})
				}), peekChip && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "px-2 pb-1.5 pt-1",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"data-testid": "alma-whisper-peek-chip",
						onClick: (e) => onPeekChip(e.currentTarget),
						className: "inline-flex min-h-11 items-center rounded-full border border-border bg-background px-4 text-sm font-medium text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
						children: peekChip.label
					})
				})]
			}),
			!hideCollapsedPill && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: cn("relative pointer-events-auto flex items-center gap-2 rounded-full pl-1.5 pr-2 py-1.5", "bg-card/95 backdrop-blur border border-border shadow-lg"),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: (e) => {
									if (expanded) {
										setExpanded(false);
										setUserCollapsed(true);
										restoreTriggerFocus();
									} else openPanel("avatar", e.currentTarget);
								},
								onPointerEnter: playPlayful,
								onTouchStart: playPlayful,
								className: "relative inline-flex flex-col items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
								"aria-label": whisper ? "Voir le message d'Alma" : proposition ? "Voir la proposition d'Alma" : "Ouvrir Alma",
								"aria-expanded": expanded,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaAvatarAnimated, {
									size: avatarSize,
									mood: panelAvatarMood,
									stage: stage ?? void 0,
									showHalo: !isSilent
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": true,
									className: "absolute -bottom-0.5 h-1.5 w-8 rounded-full bg-foreground/25 blur-[3px]"
								})]
							}),
							whisper && !expanded && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": true,
								className: "absolute -top-1 left-0 h-3 w-3 rounded-full bg-warning ring-2 ring-card"
							}),
							stage && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": true,
								title: STAGE_SHORT_LABEL[stage] ? `Alma · ${STAGE_SHORT_LABEL[stage]}` : "Alma",
								className: cn("absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full ring-2 ring-card", STAGE_DOT_CLASS[stage])
							})
						]
					}),
					readingCollapsed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"data-testid": "alma-reading-ia",
						className: "pr-1 text-[10px] font-semibold text-muted-foreground",
						title: "Alma, compagne IA de Guardiens",
						children: "IA"
					}),
					!readingCollapsed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						tabIndex: -1,
						onClick: (e) => {
							if (expanded) {
								setExpanded(false);
								setUserCollapsed(true);
								restoreTriggerFocus();
							} else openPanel("avatar", e.currentTarget);
						},
						className: "flex flex-col items-start leading-tight pr-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
						"aria-hidden": true,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs font-semibold text-foreground/80",
								children: "Alma"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] text-muted-foreground",
								children: "Compagne IA de Guardiens"
							}),
							compactDock ? null : stage && STAGE_SHORT_LABEL[stage] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] font-medium text-muted-foreground",
								children: STAGE_SHORT_LABEL[stage]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] font-medium text-muted-foreground",
								children: "votre assistante"
							})
						]
					}),
					!compactDock && !readingCollapsed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"data-testid": "alma-ask-pill",
						onClick: (e) => openFromPill(e.currentTarget),
						className: "flex h-11 shrink-0 items-center rounded-full border border-border bg-muted/40 px-3 font-body text-[12px] text-muted-foreground hover:bg-muted hover:text-foreground transition focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "hidden sm:inline",
							children: "Posez moi une question"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "sm:hidden",
							children: "Question"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-6 w-px bg-border/70",
						"aria-hidden": true
					})] }),
					!readingCollapsed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenu, {
						modal: false,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuTrigger, {
							asChild: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-label": "Options d'Alma",
								className: "flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground transition focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ellipsis, {
									className: "h-5 w-5",
									"aria-hidden": true
								})
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuContent, {
							side: "top",
							align: "end",
							className: "w-72",
							sideOffset: 12,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuLabel, {
									className: "pb-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [stage && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											"aria-hidden": true,
											className: cn("h-2.5 w-2.5 rounded-full", STAGE_DOT_CLASS[stage])
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-sm font-semibold text-foreground",
											children: stage && STAGE_SHORT_LABEL[stage] ? `Alma, stade ${STAGE_SHORT_LABEL[stage]}` : "Alma, votre assistante"
										})]
									}), evolution?.nextMilestone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-xs font-normal text-muted-foreground leading-snug",
										children: evolution.nextMilestone
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuSeparator, {}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuItem, {
									className: "min-h-11 cursor-pointer",
									onSelect: () => navigate("/alma#carnet"),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Route, {
										className: "mr-2 h-4 w-4",
										"aria-hidden": true
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Notre carnet" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuItem, {
									className: "min-h-11 cursor-pointer",
									onSelect: (e) => {
										e.preventDefault();
										askForTip("popover");
									},
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lightbulb, {
										className: "mr-2 h-4 w-4",
										"aria-hidden": true
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Un conseil ?" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuItem, {
									className: "min-h-11 cursor-pointer",
									onSelect: (e) => {
										e.preventDefault();
										startConversation();
									},
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, {
										className: "mr-2 h-4 w-4",
										"aria-hidden": true
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Parler à Alma" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuItem, {
									className: "min-h-11 cursor-pointer",
									onSelect: (e) => {
										e.preventDefault();
										startConversation();
										openAlmaHumanContact();
									},
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, {
										className: "mr-2 h-4 w-4",
										"aria-hidden": true
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Écrire à Jérémie et Elisa" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuSeparator, {}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuLabel, {
									className: "text-xs font-medium text-muted-foreground",
									children: "Fréquence"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuRadioGroup, {
									value: frequency,
									onValueChange: (v) => {
										changeFrequency(v);
									},
									children: FREQUENCY_CHOICES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuRadioItem, {
										value: c.value,
										className: "min-h-11 cursor-pointer text-sm",
										children: c.label
									}, c.value))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuSeparator, {}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuItem, {
									className: "min-h-11 cursor-pointer text-destructive focus:text-destructive",
									onSelect: (e) => {
										e.preventDefault();
										handleHide();
									},
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, {
										className: "mr-2 h-4 w-4",
										"aria-hidden": true
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Masquer Alma" })]
								})
							]
						})]
					}),
					expanded && whisper && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: collapse,
						className: "flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground transition focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
						"aria-label": "Replier Alma",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "h-4 w-4" })
					})
				]
			}) })
		]
	});
}
//#endregion
export { AlmaDock, AlmaDock as default };
