import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as Archive } from "../_libs/lucide-react4.mjs";
import { t as CircleCheck } from "../_libs/lucide-react38.mjs";
import { t as Copy } from "../_libs/lucide-react50.mjs";
import { t as ExternalLink } from "../_libs/lucide-react61.mjs";
import { t as GitPullRequest } from "../_libs/lucide-react71.mjs";
import { t as History } from "../_libs/lucide-react82.mjs";
import { t as Info } from "../_libs/lucide-react91.mjs";
import { t as RefreshCw } from "../_libs/lucide-react126.mjs";
import { t as Search } from "../_libs/lucide-react133.mjs";
import { t as ShieldAlert } from "../_libs/lucide-react138.mjs";
import { t as Trash2 } from "../_libs/lucide-react153.mjs";
import { t as TriangleAlert } from "../_libs/lucide-react156.mjs";
import { t as WandSparkles } from "../_libs/lucide-react163.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
import { t as formatDistanceToNow } from "../_libs/date-fns19.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, r as CardDescription, t as Card } from "./card-uiWJze1z.mjs";
import { n as reportAdminReadError, t as UNAVAILABLE_LABEL } from "./readError-XAr8jo_E.mjs";
import { g as adminLabel, s as ERROR_SEVERITY_LABELS } from "./labels-C8lv1-8x.mjs";
import { t as fetchAllRows } from "./fetchAllRows-DXLshja5.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { t as AdminPageHeader } from "./AdminPageHeader-DzqRUvGy.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-C6V9g5Np.mjs";
import { c as SelectValue, i as SelectItem, n as SelectContent, s as SelectTrigger, t as Select } from "./select-Cd8WiE0p.mjs";
import { t as Badge } from "./badge-BkDxt5Of.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { a as DialogHeader, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { t as ConfirmDialog } from "./ConfirmDialog-Bw1PazPn.mjs";
import { i as sanitizeUrlSecrets } from "./errorLogger-Da5MGSie.mjs";
import { t as networkFingerprintKey } from "./networkFingerprint-BvPuWYWV.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminErrors-fLn7Q9VI.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Lot ERR2 : heure de passage de la tâche planifiée, affichée dans l'admin. */
var FIX_TASK_SCHEDULE_LABEL = "chaque matin vers 7 h";
/**
* Lot ERR2 : état d'une demande de correction confiée à Claude.
* requested : en attente du prochain passage ; pr_opened : PR à fusionner ;
* attempted : passage sans PR (la note dit pourquoi).
*/
function fixRequestState(row) {
	if (!row.fix_requested_at) return "none";
	const requested = new Date(row.fix_requested_at).getTime();
	const attempted = row.fix_attempted_at ? new Date(row.fix_attempted_at).getTime() : null;
	if (attempted === null || attempted < requested) return "requested";
	return row.fix_pr_url ? "pr_opened" : "attempted";
}
/** Lot ERR2 : incident que l'on peut confier (ni refus attendu, ni hors du site, ni déjà en attente). */
function canRequestFix(row) {
	return !row.resolved_at && !row.refusalReason && !row.hostingReason && fixRequestState(row) !== "requested";
}
/** Lot ERR2 : lien de PR affichable (GitHub du dépôt seulement). */
function safePrUrl(url) {
	return typeof url === "string" && /^https:\/\/github\.com\/CONSULTIME-Group\/guardiens\/pull\/\d+$/.test(url) ? url : null;
}
function safeLogText(text) {
	return (sanitizeUrlSecrets(text) ?? "").replace(/([?&#](?:password|authorization|api_key|client_secret|secret|[\w]*token))=[^&#\s]*/gi, "$1=[redacted]").replace(/\bBearer\s+[A-Za-z0-9._~+/=-]+/gi, "Bearer [redacted]");
}
function maskLogValue(value) {
	if (typeof value === "string") {
		try {
			const parsed = JSON.parse(value);
			if (parsed && typeof parsed === "object") return JSON.stringify(maskLogValue(parsed));
		} catch {}
		return safeLogText(value);
	}
	if (Array.isArray(value)) return value.map(maskLogValue);
	if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, item]) => {
		const secret = !(key === "pg_code" || key === "code" && typeof item === "string" && /^(?:[0-9]{2}[A-Z0-9]{3}|P[0-9]{4})$/.test(item)) && /token|password|authorization|secret|api[_-]?key|^(?:code|oauth[_-]?code)$/i.test(key);
		return [safeLogText(key), secret ? "[redacted]" : maskLogValue(item)];
	}));
	return value;
}
function expectedRefusal(row) {
	const ctx = row.context ?? {};
	let body = {};
	try {
		body = typeof ctx.response_body === "string" ? JSON.parse(ctx.response_body) : ctx.response_body ?? {};
	} catch {}
	if ((ctx.pg_code ?? body?.code) === "P0001" && (ctx.pg_hint ?? body?.hint) === "duplicate_small_mission") return "Publication refusée : un coup de main identique existe déjà.";
	const url = typeof ctx.url === "string" ? ctx.url : row.url ?? "";
	if (ctx.status === 410 && /\/send-owner-activation-campaign(?:[?#]|$)/.test(url) && body?.retired === true) return "Cette campagne d'activation a été retirée.";
	return null;
}
/**
* Lot ERR1 : dossier né hors du code du site (mesure d'audience de
* l'hébergeur). Le site ne l'enregistre plus depuis le lot ERR1 ; les
* dossiers anciens s'affichent comme tels.
*/
function hostingNoise(row) {
	const ctx = row.context ?? {};
	const url = typeof ctx.url === "string" ? ctx.url : row.message ?? "";
	if (/\/__l5e\//.test(url)) return "Mesure d'audience de l'hébergeur, hors du code du site. Rien à corriger.";
	return null;
}
/**
* Lot ERR1 : famille d'un dossier, stable d'une mise en ligne à l'autre
* (réseau : méthode, chemin, statut ; application : message sans nom de
* fichier compilé). Sert à repérer une récidive après résolution.
*/
function errorFamilyKey(row) {
	const ctx = row.context ?? {};
	if (row.source === "NetworkErrorMonitor" && typeof ctx.status === "number" && typeof ctx.url === "string") return networkFingerprintKey(typeof ctx.method === "string" ? ctx.method : "GET", ctx.url, ctx.status);
	return `app|${(row.message ?? "").replace(/-[A-Za-z0-9_-]{8}\.js/g, ".js").trim()}`;
}
function presentError(row) {
	const safe = maskLogValue(row);
	let safeHref = null;
	if (row.url && safe.url === row.url && !/\[redacted\]/i.test(safe.url)) try {
		const url = new URL(row.url);
		if (/^https?:$/.test(url.protocol) && !url.username && !url.password) safeHref = safe.url;
	} catch {}
	return {
		...safe,
		safeHref,
		refusalReason: expectedRefusal(row),
		hostingReason: hostingNoise(safe),
		familyKey: errorFamilyKey(safe)
	};
}
/**
* Lot ERR1 : pour chaque dossier non résolu, la dernière résolution d'un
* dossier de la même famille, vue avant sa première occurrence (récidive).
*/
function priorResolutions(rows) {
	const resolvedByFamily = /* @__PURE__ */ new Map();
	for (const r of rows) {
		if (!r.resolved_at) continue;
		const list = resolvedByFamily.get(r.familyKey) ?? [];
		list.push({
			resolved_at: r.resolved_at,
			admin_notes: r.admin_notes
		});
		resolvedByFamily.set(r.familyKey, list);
	}
	const out = /* @__PURE__ */ new Map();
	for (const r of rows) {
		if (r.resolved_at) continue;
		const firstSeen = new Date(r.first_seen_at).getTime();
		const prior = (resolvedByFamily.get(r.familyKey) ?? []).filter((p) => new Date(p.resolved_at).getTime() <= firstSeen).sort((a, b) => b.resolved_at.localeCompare(a.resolved_at))[0];
		if (prior) out.set(r.id, prior);
	}
	return out;
}
function filterErrors(rows, filters, now = Date.now()) {
	const hours = {
		all: null,
		"24h": 24,
		"7d": 168,
		"30d": 720
	}[filters.period];
	const query = filters.search.trim().toLowerCase();
	return rows.filter((row) => (filters.state === "all" || (filters.state === "unresolved" ? !row.resolved_at : !!row.resolved_at)) && (filters.severity === "all" ? row.severity !== "ignored_third_party" : row.severity === filters.severity) && (hours === null || new Date(row.last_seen_at).getTime() >= now - hours * 36e5) && (!query || [
		row.message,
		row.url,
		row.source,
		row.user_email,
		JSON.stringify(row.context)
	].some((text) => text?.toLowerCase().includes(query))));
}
function errorViewStats(rows, now = Date.now()) {
	const idsByEmail = new Map(rows.filter((r) => r.user_id && r.user_email).map((r) => [r.user_email?.toLowerCase(), r.user_id]));
	const accounts = new Set(rows.map((r) => r.user_id || (r.user_email ? idsByEmail.get(r.user_email.toLowerCase()) || `email:${r.user_email.toLowerCase()}` : null)).filter(Boolean));
	return {
		unresolved: rows.filter((r) => !r.resolved_at).length,
		totalOcc: rows.reduce((sum, r) => sum + (r.occurrences ?? 1), 0),
		last24h: rows.filter((r) => new Date(r.last_seen_at).getTime() > now - 864e5).length,
		affected: accounts.size,
		app: rows.filter((r) => r.source !== "NetworkErrorMonitor").length,
		network: rows.filter((r) => r.source === "NetworkErrorMonitor").length,
		expected: rows.filter((r) => r.refusalReason).length,
		hosting: rows.filter((r) => r.hostingReason).length
	};
}
var NetworkErrorsSection = ({ rows, prior, loading, loadError, onRetry, onSelect }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
	className: "text-lg",
	children: "Dossiers réseau"
}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Les filtres et chiffres ci-dessus couvrent aussi ces dossiers." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
	className: "p-0",
	children: loadError ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "p-8 text-center",
		children: ["Indisponible ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			variant: "outline",
			onClick: onRetry,
			children: "Réessayer"
		})]
	}) : loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "p-8 text-center text-muted-foreground",
		children: "Chargement…"
	}) : rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "p-8 text-center text-muted-foreground",
		children: "Aucun dossier réseau dans cette vue."
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "overflow-x-auto",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Statut" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Route et requête" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Situation" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Occurrences" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Dernière vue" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Détail" })
		] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: rows.map((row) => {
			const ctx = row.context ?? {};
			const status = typeof ctx.status === "number" ? ctx.status : null;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
					variant: status && status >= 500 ? "destructive" : "secondary",
					children: status ?? "Non renseigné"
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
					className: "max-w-[400px] break-all text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: typeof ctx.route === "string" ? ctx.route : "Route non renseignée" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-muted-foreground",
						children: [
							typeof ctx.method === "string" ? ctx.method : "",
							" ",
							typeof ctx.url === "string" ? ctx.url : row.message
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
					className: "max-w-[260px]",
					children: [
						row.refusalReason ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: "outline",
							children: "Refus attendu"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs",
							children: row.refusalReason
						})] }) : row.hostingReason ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: "outline",
							children: "Hors du site"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs",
							children: row.hostingReason
						})] }) : "Incident technique",
						prior?.get(row.id) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: "destructive",
								children: "Récidive"
							})
						}),
						fixRequestState(row) === "requested" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: "secondary",
								children: "Confiée à Claude"
							})
						}),
						fixRequestState(row) === "pr_opened" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: "outline",
								children: "PR à fusionner"
							})
						}),
						row.admin_notes && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-xs line-clamp-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium",
									children: "Note :"
								}),
								" ",
								row.admin_notes
							]
						}),
						row.resolved_at && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "Marqué résolu"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: row.occurrences }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "text-xs",
					children: formatDistanceToNow(new Date(row.last_seen_at), {
						addSuffix: true,
						locale: fr
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					size: "sm",
					onClick: () => onSelect(row),
					children: "Détails"
				}) })
			] }, row.id);
		}) })] })
	})
})] });
/**
* Lot ERR1 : brief de correction prêt à coller dans Claude, construit depuis
* /admin/errors pour un dossier ou pour la vue filtrée.
*
* Aucune donnée de membre : ni email, ni identifiant de compte, ni adresse
* complète avec paramètres (les valeurs passent déjà par maskLogValue dans
* presentError, et seules les clés de contexte techniques sont reprises).
*/
var FIX_BRIEF_REPO = "CONSULTIME-Group/guardiens";
var FIX_BRIEF_LOVABLE_PROJECT = "71c949a9-436e-45af-9d49-b7cdedafa6da";
/** Clés de contexte reprises dans le brief (techniques, sans donnée de membre). */
var CONTEXT_KEYS = [
	"route",
	"pathname",
	"search",
	"method",
	"status",
	"url",
	"pg_code",
	"pg_message",
	"pg_details",
	"pg_hint",
	"response_body",
	"component",
	"visibility",
	"online",
	"network",
	"viewport",
	"language"
];
var EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
var MAX_STACK_LINES = 8;
var clean = (value) => String(value).replace(EMAIL_RE, "[email masqué]").slice(0, 600);
var day = (iso) => format(new Date(iso), "dd/MM/yyyy HH:mm", { locale: fr });
function title(row) {
	const ctx = row.context ?? {};
	if (row.source === "NetworkErrorMonitor") {
		const status = typeof ctx.status === "number" ? ctx.status : "?";
		const method = typeof ctx.method === "string" ? ctx.method : "";
		let target = typeof ctx.url === "string" ? ctx.url : row.message;
		try {
			target = new URL(target, "https://guardiens.fr").pathname;
		} catch {}
		const route = typeof ctx.route === "string" ? ctx.route : typeof ctx.pathname === "string" ? ctx.pathname : "route inconnue";
		return `[Réseau ${status}] ${method} ${target} sur ${route}`.replace(/\s+/g, " ");
	}
	const route = typeof ctx.pathname === "string" ? ctx.pathname : "route inconnue";
	return `[${row.severity === "unhandled_rejection" ? "Promesse rejetée" : "Erreur"}] ${row.message.slice(0, 160)} sur ${route}`;
}
function contextLines(row) {
	const ctx = row.context ?? {};
	const lines = [];
	for (const key of CONTEXT_KEYS) {
		const v = ctx[key];
		if (v === void 0 || v === null || v === "") continue;
		lines.push(`${key} = ${clean(typeof v === "object" ? JSON.stringify(v) : v)}`);
	}
	return lines;
}
function buildFixBrief(rows, opts = {}) {
	const now = opts.now ?? /* @__PURE__ */ new Date();
	const head = [
		`Demande de correction depuis l'admin Guardiens (/admin/errors), le ${format(now, "dd/MM/yyyy HH:mm", { locale: fr })}.`,
		`Dépôt : ${FIX_BRIEF_REPO}. Base de production : projet Lovable ${FIX_BRIEF_LOVABLE_PROJECT}, lecture seule pour le diagnostic (table error_logs).`,
		"Méthode : lire AGENTS.md, reproduire ou expliquer chaque dossier, corriger la cause (pas le symptôme), tests, branche et PR. Un dossier hors du code du site se classe sans correctif. Après mise en ligne, écrire la cause et le correctif dans error_logs.admin_notes et marquer le dossier résolu.",
		"",
		`${rows.length} dossier${rows.length > 1 ? "s" : ""} :`
	];
	const body = rows.map((row, i) => {
		const lines = [`${i + 1}. ${title(row)}`];
		lines.push(`   Message : ${clean(row.message)}`);
		lines.push(`   Occurrences : ${row.occurrences}, du ${day(row.first_seen_at)} au ${day(row.last_seen_at)}`);
		lines.push(`   Dossier : id ${row.id}, empreinte ${row.fingerprint}, sévérité ${row.severity}`);
		if (row.refusalReason) lines.push(`   Lecture actuelle : refus attendu (${row.refusalReason})`);
		if (row.hostingReason) lines.push(`   Lecture actuelle : ${row.hostingReason}`);
		const prior = opts.prior?.get(row.id);
		if (prior) lines.push(`   Récidive : même famille marquée résolue le ${day(prior.resolved_at)}${prior.admin_notes ? `, note : ${clean(prior.admin_notes)}` : ""}`);
		if (row.admin_notes) lines.push(`   Note admin : ${clean(row.admin_notes)}`);
		const ctx = contextLines(row);
		if (ctx.length) lines.push("   Contexte :", ...ctx.map((l) => `     ${l}`));
		if (row.stack) {
			const stack = row.stack.split("\n").slice(0, MAX_STACK_LINES).map((l) => `     ${clean(l.trim())}`);
			lines.push("   Trace :", ...stack);
		}
		if (row.user_agent) lines.push(`   Navigateur : ${clean(row.user_agent).slice(0, 160)}`);
		return lines.join("\n");
	});
	return [
		...head,
		"",
		body.join("\n\n")
	].join("\n");
}
/** Lot ERR1 : copie dans le presse-papiers, avec repli pour les navigateurs sans API. */
async function copyText(text) {
	try {
		if (navigator.clipboard?.writeText) {
			await navigator.clipboard.writeText(text);
			return true;
		}
	} catch {}
	try {
		const area = document.createElement("textarea");
		area.value = text;
		area.setAttribute("readonly", "");
		area.style.position = "fixed";
		area.style.opacity = "0";
		document.body.appendChild(area);
		area.select();
		const ok = document.execCommand("copy");
		document.body.removeChild(area);
		return ok;
	} catch {
		return false;
	}
}
/**
* Erreurs filtrées automatiquement parce qu'elles proviennent de JS injecté
* par une source tierce (WebView in-app, extension, pixel marketing…).
* Voir src/lib/errorLogger.ts → detectThirdPartySource.
*/
var THIRD_PARTY_REASON_LABELS = {
	in_app_webview: {
		label: "WebView in-app (FB, IG, TikTok…)",
		explanation: "L'utilisateur a ouvert le site depuis le navigateur intégré d'une application (Facebook FB_IAB/FBAV, Instagram, TikTok, Snapchat…). Ces WebViews injectent du JS instable (autofill, bridges natifs, trackers) qui génère des erreurs hors de notre contrôle. Toutes les erreurs reçues depuis ces sessions sont automatiquement écartées."
	},
	webview_bridge: {
		label: "Bridge WebView in-app",
		explanation: "L'erreur a été déclenchée par un script natif injecté par l'application Facebook, Instagram, TikTok… (ex : autofill de contact). Ce code ne fait pas partie de notre bundle et nous ne pouvons pas le corriger."
	},
	extension: {
		label: "Extension navigateur",
		explanation: "L'erreur provient d'une extension installée par l'utilisateur (chrome-extension://, moz-extension://…). Hors de notre périmètre."
	},
	tracking_pixel: {
		label: "Pixel marketing / analytics",
		explanation: "L'erreur vient d'un script tiers de tracking (Google Tag Manager, Meta Pixel, Hotjar, Intercom…). Non actionnable depuis notre code."
	},
	cross_origin_script: {
		label: "Script cross-origin",
		explanation: "L'erreur provient d'un script chargé depuis un autre domaine que le nôtre. Probablement un service tiers intégré."
	},
	anonymous_inline: {
		label: "Script inline anonyme",
		explanation: "Aucune source identifiable et stack majoritairement anonyme, typique d'un JS injecté inline par un WebView ou un script tiers."
	},
	browser_injected: {
		label: "Script du navigateur (Chrome sur iPhone)",
		explanation: "Chrome sur iPhone injecte ses propres scripts dans la page (traduction, remplissage). Leur récursion se produit hors des fichiers du site : le parcours du membre continue (cas du 09/11/2026 : inscription et accueil menés à bout)."
	},
	empty_source: {
		label: "Source vide",
		explanation: "Le navigateur n'a pas fourni de source pour cette erreur (souvent cross-origin masqué)."
	}
};
function getThirdPartyInfo(ctx) {
	if (!ctx || ctx.filtered !== true) return null;
	const reason = typeof ctx.filter_reason === "string" ? ctx.filter_reason : null;
	if (!reason) return null;
	return {
		reason,
		...THIRD_PARTY_REASON_LABELS[reason] ?? {
			label: "Source tierce",
			explanation: "Erreur ignorée car elle ne provient pas de notre code."
		}
	};
}
var AdminErrors = () => {
	const [errors, setErrors] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [filter, setFilter] = (0, import_react.useState)("unresolved");
	const [severityFilter, setSeverityFilter] = (0, import_react.useState)("all");
	const [search, setSearch] = (0, import_react.useState)("");
	const [selected, setSelected] = (0, import_react.useState)(null);
	const [loadError, setLoadError] = (0, import_react.useState)(false);
	const [period, setPeriod] = (0, import_react.useState)("all");
	const [truncated, setTruncated] = (0, import_react.useState)(false);
	const readVersion = (0, import_react.useRef)(0);
	const load = async () => {
		const version = ++readVersion.current;
		setLoading(true);
		setLoadError(false);
		setErrors([]);
		setTruncated(false);
		try {
			const { rows, truncated: partial } = await fetchAllRows((from, to) => supabase.from("error_logs").select("*").order("last_seen_at", { ascending: false }).order("id").range(from, to));
			if (version !== readVersion.current) return;
			setErrors(rows.map(presentError));
			setTruncated(partial);
		} catch (e) {
			if (version !== readVersion.current) return;
			setLoadError(true);
			reportAdminReadError("Erreurs", e);
		}
		if (version === readVersion.current) setLoading(false);
	};
	(0, import_react.useEffect)(() => {
		load();
		return () => {
			readVersion.current++;
		};
	}, []);
	const filtered = (0, import_react.useMemo)(() => filterErrors(errors, {
		state: filter,
		severity: severityFilter,
		period,
		search
	}), [
		errors,
		filter,
		severityFilter,
		period,
		search
	]);
	const prior = (0, import_react.useMemo)(() => priorResolutions(errors), [errors]);
	const fixable = (0, import_react.useMemo)(() => filtered.filter((e) => !e.resolved_at && !e.refusalReason && !e.hostingReason), [filtered]);
	const delegable = (0, import_react.useMemo)(() => filtered.filter(canRequestFix), [filtered]);
	const pendingFix = (0, import_react.useMemo)(() => errors.filter((e) => !e.resolved_at && fixRequestState(e) === "requested").length, [errors]);
	const stats = (0, import_react.useMemo)(() => errorViewStats(filtered), [filtered]);
	const appErrors = filtered.filter((e) => e.source !== "NetworkErrorMonitor");
	const networkErrors = filtered.filter((e) => e.source === "NetworkErrorMonitor");
	const metric = (value) => loadError ? UNAVAILABLE_LABEL : loading ? "Chargement…" : value;
	const resolve = async (id) => {
		const { data: { user } } = await supabase.auth.getUser();
		const { error } = await supabase.from("error_logs").update({
			resolved_at: (/* @__PURE__ */ new Date()).toISOString(),
			resolved_by: user?.id
		}).eq("id", id);
		if (error) toast.error("Échec");
		else {
			toast.success("Erreur marquée résolue");
			window.dispatchEvent(new Event("admin-badges-refresh"));
			load();
			setSelected(null);
		}
	};
	const reopen = async (id) => {
		const { error } = await supabase.from("error_logs").update({
			resolved_at: null,
			resolved_by: null
		}).eq("id", id);
		if (error) toast.error("Échec");
		else {
			load();
			setSelected(null);
			window.dispatchEvent(new Event("admin-badges-refresh"));
		}
	};
	const remove = async (id) => {
		const { error } = await supabase.from("error_logs").delete().eq("id", id);
		if (error) toast.error("Échec");
		else {
			toast.success("Supprimée");
			load();
			setSelected(null);
			window.dispatchEvent(new Event("admin-badges-refresh"));
		}
	};
	const requestFix = async (rows) => {
		if (rows.length === 0) {
			toast.info("Aucun incident à corriger dans cette vue");
			return;
		}
		if (!await copyText(buildFixBrief(rows, { prior }))) {
			toast.error("Copie impossible", { description: "Le navigateur a refusé l'accès au presse-papiers." });
			return;
		}
		toast.success(`Brief copié (${rows.length} dossier${rows.length > 1 ? "s" : ""})`, {
			description: "À coller dans une conversation Claude du projet Guardiens, pour une correction immédiate.",
			duration: 1e4,
			action: {
				label: "Ouvrir Claude",
				onClick: () => {
					window.open("https://claude.ai/new", "_blank", "noopener");
				}
			}
		});
	};
	const [delegating, setDelegating] = (0, import_react.useState)(false);
	const delegateFix = async (rows) => {
		const targets = rows.filter(canRequestFix);
		if (targets.length === 0) {
			toast.info("Aucun incident à confier dans cette vue");
			return;
		}
		setDelegating(true);
		const { data: { user } } = await supabase.auth.getUser();
		const at = (/* @__PURE__ */ new Date()).toISOString();
		const ids = targets.map((e) => e.id);
		const { error } = await supabase.from("error_logs").update({
			fix_requested_at: at,
			fix_requested_by: user?.id ?? null
		}).in("id", ids);
		setDelegating(false);
		if (error) {
			toast.error("Demande non enregistrée");
			return;
		}
		toast.success(`${ids.length} incident${ids.length > 1 ? "s" : ""} confié${ids.length > 1 ? "s" : ""} à Claude`, { description: `Reprise ${FIX_TASK_SCHEDULE_LABEL} : correctif et PR à fusionner, note dans chaque dossier.` });
		const patch = (e) => ids.includes(e.id) ? {
			...e,
			fix_requested_at: at,
			fix_requested_by: user?.id ?? null
		} : e;
		setErrors((prev) => prev.map(patch));
		setSelected((prev) => prev ? patch(prev) : prev);
	};
	const cancelFix = async (id) => {
		const { error } = await supabase.from("error_logs").update({
			fix_requested_at: null,
			fix_requested_by: null
		}).eq("id", id);
		if (error) {
			toast.error("Échec");
			return;
		}
		toast.success("Demande retirée");
		const patch = (e) => e.id === id ? {
			...e,
			fix_requested_at: null,
			fix_requested_by: null
		} : e;
		setErrors((prev) => prev.map(patch));
		setSelected((prev) => prev ? patch(prev) : prev);
	};
	const [noteDraft, setNoteDraft] = (0, import_react.useState)("");
	const [savingNote, setSavingNote] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		setNoteDraft(selected?.admin_notes ?? "");
	}, [selected?.id, selected?.admin_notes]);
	const saveNote = async (id) => {
		setSavingNote(true);
		const note = noteDraft.trim() || null;
		const { error } = await supabase.from("error_logs").update({ admin_notes: note }).eq("id", id);
		setSavingNote(false);
		if (error) {
			toast.error("Note non enregistrée");
			return;
		}
		toast.success("Note enregistrée");
		setErrors((prev) => prev.map((e) => e.id === id ? {
			...e,
			admin_notes: note
		} : e));
		setSelected((prev) => prev && prev.id === id ? {
			...prev,
			admin_notes: note
		} : prev);
	};
	const [archiving, setArchiving] = (0, import_react.useState)(false);
	const archiveAll = async () => {
		const targets = filtered.filter((e) => !e.resolved_at);
		if (targets.length === 0) {
			toast.info("Aucun résultat non résolu à marquer");
			return;
		}
		setArchiving(true);
		const { data: { user } } = await supabase.auth.getUser();
		const ids = targets.map((e) => e.id);
		const { error } = await supabase.from("error_logs").update({
			resolved_at: (/* @__PURE__ */ new Date()).toISOString(),
			resolved_by: user?.id
		}).in("id", ids);
		setArchiving(false);
		if (error) toast.error("Échec de la mise à jour");
		else {
			toast.success(`${ids.length} dossier(s) marqué(s) résolu(s)`);
			window.dispatchEvent(new Event("admin-badges-refresh"));
			load();
		}
	};
	const unresolvedCount = filtered.filter((e) => !e.resolved_at).length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPageHeader, {
				title: "Erreurs",
				description: "Dossiers JavaScript et réseau captés dans le navigateur, avec leurs occurrences historiques."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap items-center justify-end",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
							trigger: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "outline",
								size: "sm",
								className: "gap-2",
								disabled: archiving || loading || loadError || unresolvedCount === 0,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Archive, { className: "h-4 w-4" }), archiving ? "Mise à jour…" : `Marquer les résultats résolus (${unresolvedCount})`]
							}),
							title: `Marquer ${unresolvedCount} dossiers résolus ?`,
							description: "Cette action renseigne la date de résolution des dossiers non résolus de la vue filtrée. Elle ne répare aucun incident. Vous pourrez les rouvrir individuellement.",
							confirmLabel: "Marquer les résultats résolus",
							onConfirm: archiveAll
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
							trigger: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								className: "gap-2",
								disabled: delegating || loading || loadError || delegable.length === 0,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WandSparkles, { className: "h-4 w-4" }),
									" Confier à Claude (",
									delegable.length,
									")"
								]
							}),
							title: `Confier ${delegable.length} incident${delegable.length > 1 ? "s" : ""} à Claude ?`,
							description: `Claude reprend les demandes ${FIX_TASK_SCHEDULE_LABEL} : diagnostic, correctif testé, PR sur GitHub et note dans chaque dossier. Rien n'est fusionné ni mis en ligne sans vous.`,
							confirmLabel: "Confier à Claude",
							onConfirm: () => delegateFix(delegable)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							onClick: () => void requestFix(fixable),
							variant: "outline",
							size: "sm",
							className: "gap-2",
							disabled: loading || loadError || fixable.length === 0,
							title: "Copie un brief complet des incidents non résolus de la vue, à coller dans Claude pour une correction immédiate",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "h-4 w-4" }),
								" Copier le brief (",
								fixable.length,
								")"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							onClick: load,
							variant: "outline",
							size: "sm",
							className: "gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4" }), " Actualiser"]
						})
					]
				})
			}),
			loadError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm",
				children: ["Indisponible ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: load,
					variant: "outline",
					size: "sm",
					children: "Réessayer"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 md:grid-cols-4 gap-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
						className: "pb-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Non résolues" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-3xl font-bold text-destructive",
						children: metric(stats.unresolved)
					}) })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
						className: "pb-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Occurrences totales" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-3xl font-bold",
						children: metric(stats.totalOcc)
					}) })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
						className: "pb-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Dernières 24h" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-3xl font-bold",
						children: metric(stats.last24h)
					}) })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
						className: "pb-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Comptes identifiés" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-3xl font-bold",
						children: metric(stats.affected)
					}) })] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-3 items-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: filter,
						onValueChange: (v) => setFilter(v),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
							className: "w-[180px]",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "unresolved",
								children: "Non résolues"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "resolved",
								children: "Résolues"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "all",
								children: "Toutes"
							})
						] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: severityFilter,
						onValueChange: setSeverityFilter,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
							className: "w-[220px]",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "all",
								children: "Toutes sévérités"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "error",
								children: "Erreur"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "unhandled_rejection",
								children: "Promise rejetée"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "warning",
								children: "Avertissement"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "ignored_third_party",
								children: "Ignorée (script tiers)"
							})
						] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: period,
						onValueChange: (v) => setPeriod(v),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
							className: "w-[180px]",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "all",
								children: "Toutes périodes"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "24h",
								children: "Dernières 24h"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "7d",
								children: "7 derniers jours"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "30d",
								children: "30 derniers jours"
							})
						] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative flex-1 min-w-[200px]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							placeholder: "Rechercher message, URL, email…",
							value: search,
							onChange: (e) => setSearch(e.target.value),
							className: "pl-9"
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted-foreground",
				children: [
					loadError ? "Indisponible" : loading ? "Chargement…" : `${filtered.length} ${filtered.length > 1 ? "dossiers" : "dossier"} dans la vue filtrée : ${stats.app} application, ${stats.network} réseau. ${stats.expected} refus attendus, ${stats.hosting} hors du site.`,
					!loading && !loadError && pendingFix > 0 && ` ${pendingFix} confié${pendingFix > 1 ? "s" : ""} à Claude, reprise chaque matin vers 7 h.`,
					truncated && " Données partielles : plafond de lecture atteint.",
					" Les sessions anonymes ne sont pas comptées parmi les comptes identifiés."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NetworkErrorsSection, {
				rows: networkErrors,
				prior,
				loading,
				loadError,
				onRetry: load,
				onSelect: setSelected
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
				className: "p-0",
				children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-8 text-center text-muted-foreground",
					children: "Chargement…"
				}) : loadError ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-8 text-center",
					children: ["Indisponible ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: load,
						children: "Réessayer"
					})]
				}) : appErrors.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-8 text-center text-muted-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-10 w-10 mx-auto mb-2 text-primary" }), loadError ? "Liste indisponible, la lecture a échoué." : "Aucune erreur d'application dans cette vue."]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "divide-y divide-border",
					children: appErrors.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "p-4 hover:bg-accent/40 cursor-pointer transition-colors",
						onClick: () => setSelected(e),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex items-start justify-between gap-4",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 mb-1 flex-wrap",
										children: [
											(() => {
												const tp = getThirdPartyInfo(e.context);
												if (tp) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
													className: "bg-warning/15 text-warning dark:text-warning border border-warning/40 hover:bg-warning/20 gap-1",
													title: tp.explanation,
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "h-3 w-3" }),
														"Ignorée · ",
														tp.label
													]
												});
												return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
													variant: e.severity === "error" ? "destructive" : "secondary",
													children: adminLabel(e.severity, ERROR_SEVERITY_LABELS)
												});
											})(),
											e.refusalReason && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
												variant: "outline",
												title: e.refusalReason,
												children: "Refus attendu"
											}),
											e.hostingReason && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
												variant: "outline",
												title: e.hostingReason,
												children: "Hors du site"
											}),
											prior.get(e.id) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
												variant: "destructive",
												className: "gap-1",
												title: "Une erreur de la même famille avait été marquée résolue",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "h-3 w-3" }), "Récidive"]
											}),
											(() => {
												const st = fixRequestState(e);
												if (st === "requested") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
													variant: "secondary",
													className: "gap-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WandSparkles, { className: "h-3 w-3" }), "Confiée à Claude"]
												});
												if (st === "pr_opened") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
													variant: "outline",
													className: "gap-1 text-primary border-primary",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GitPullRequest, { className: "h-3 w-3" }), "PR à fusionner"]
												});
												if (st === "attempted") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
													variant: "outline",
													children: "Examinée par Claude"
												});
												return null;
											})(),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
												variant: "outline",
												children: ["×", e.occurrences]
											}),
											e.resolved_at && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
												variant: "outline",
												className: "text-primary border-primary",
												children: "résolue"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs text-muted-foreground",
												children: formatDistanceToNow(new Date(e.last_seen_at), {
													addSuffix: true,
													locale: fr
												})
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-medium text-foreground line-clamp-2",
										children: e.message
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-muted-foreground mt-1 truncate",
										children: [e.url ?? "·", e.source ? ` · ${e.source}${e.line_no ? `:${e.line_no}` : ""}` : ""]
									}),
									e.user_email && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-muted-foreground mt-0.5",
										children: ["Membre : ", e.user_email]
									}),
									e.admin_notes && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-foreground mt-1 line-clamp-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-medium",
												children: "Note :"
											}),
											" ",
											e.admin_notes
										]
									})
								]
							})
						})
					}, e.id))
				})
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: !!selected,
				onOpenChange: (o) => !o && setSelected(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogContent, {
					className: "max-w-3xl max-h-[85vh] overflow-y-auto",
					children: selected && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-5 w-5 text-destructive" }), "Détails de l'erreur"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogDescription, { children: [
						"Vue ×",
						selected.occurrences,
						" fois, première fois",
						" ",
						format(new Date(selected.first_seen_at), "Pp", { locale: fr })
					] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4 mt-2",
						children: [
							selected.refusalReason && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										variant: "outline",
										children: "Refus attendu"
									}),
									" ",
									selected.refusalReason
								]
							}),
							selected.hostingReason && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										variant: "outline",
										children: "Hors du site"
									}),
									" ",
									selected.hostingReason
								]
							}),
							(() => {
								const p = prior.get(selected.id);
								if (!p) return null;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
											variant: "destructive",
											className: "gap-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "h-3 w-3" }), "Récidive"]
										}),
										" ",
										"Même famille marquée résolue le ",
										format(new Date(p.resolved_at), "Pp", { locale: fr }),
										p.admin_notes ? ` : ${p.admin_notes}` : "."
									]
								});
							})(),
							(() => {
								const tp = getThirdPartyInfo(selected.context);
								if (!tp) return null;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-lg border border-warning/40 bg-warning/10 p-4 flex gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "h-5 w-5 text-warning dark:text-warning shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1.5 text-sm",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "font-semibold text-warning-foreground dark:text-warning flex items-center gap-2 flex-wrap",
												children: ["Erreur ignorée automatiquement", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
													variant: "outline",
													className: "border-warning/50 text-warning dark:text-warning font-normal",
													children: tp.label
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-warning-foreground/80 dark:text-warning/80 leading-relaxed",
												children: tp.explanation
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-xs text-warning-foreground/70 dark:text-warning/70 flex items-center gap-1 pt-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, { className: "h-3 w-3" }), "Conservée à titre informatif (1 entrée max par heure et par empreinte). Aucune action requise."]
											})
										]
									})]
								});
							})(),
							(() => {
								const st = fixRequestState(selected);
								if (st === "none") return null;
								const pr = safePrUrl(selected.fix_pr_url);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-lg border border-border p-3 text-sm space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "font-medium flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WandSparkles, { className: "h-4 w-4" }), st === "requested" ? `Confiée à Claude le ${format(new Date(selected.fix_requested_at), "Pp", { locale: fr })}, reprise chaque matin vers 7 h.` : st === "pr_opened" ? "Correctif proposé par Claude, à relire et fusionner." : "Examinée par Claude sans PR : voir la note de correction."]
									}), pr && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
										href: pr,
										target: "_blank",
										rel: "noopener noreferrer",
										className: "text-primary hover:underline inline-flex items-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GitPullRequest, { className: "h-3 w-3" }), pr.replace("https://github.com/", "")]
									})]
								});
							})(),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs uppercase text-muted-foreground mb-1",
								children: "Message"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-mono bg-muted p-3 rounded",
								children: selected.message
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-4 text-sm",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs uppercase text-muted-foreground mb-1",
										children: "Sévérité"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										variant: selected.severity === "error" ? "destructive" : "secondary",
										children: selected.severity
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs uppercase text-muted-foreground mb-1",
										children: "Empreinte"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-mono text-xs",
										children: selected.fingerprint
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs uppercase text-muted-foreground mb-1",
										children: "Première vue"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: format(new Date(selected.first_seen_at), "PPp", { locale: fr }) })] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs uppercase text-muted-foreground mb-1",
										children: "Dernière vue"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: format(new Date(selected.last_seen_at), "PPp", { locale: fr }) })] })
								]
							}),
							selected.user_email && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs uppercase text-muted-foreground mb-1",
								children: "Utilisateur"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm",
								children: selected.user_email
							})] }),
							selected.url && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs uppercase text-muted-foreground mb-1",
								children: "URL"
							}), selected.safeHref ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: selected.safeHref,
								target: "_blank",
								rel: "noopener noreferrer",
								className: "text-sm text-primary hover:underline inline-flex items-center gap-1 break-all",
								children: [
									selected.url,
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-3 w-3" })
								]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm break-all",
								children: [selected.url, " (lien désactivé)"]
							})] }),
							selected.source && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs uppercase text-muted-foreground mb-1",
								children: "Source"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm font-mono",
								children: [
									selected.source,
									selected.line_no ? `:${selected.line_no}` : "",
									selected.col_no ? `:${selected.col_no}` : ""
								]
							})] }),
							selected.stack && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs uppercase text-muted-foreground mb-1",
								children: "Trace technique"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
								className: "text-xs font-mono bg-muted p-3 rounded overflow-x-auto whitespace-pre-wrap max-h-64",
								children: selected.stack
							})] }),
							selected.context && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs uppercase text-muted-foreground mb-1",
								children: "Contexte"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
								className: "text-xs font-mono bg-muted p-3 rounded overflow-x-auto whitespace-pre-wrap max-h-48",
								children: JSON.stringify(selected.context, null, 2)
							})] }),
							selected.user_agent && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs uppercase text-muted-foreground mb-1",
								children: "Navigateur"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground break-all",
								children: selected.user_agent
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs uppercase text-muted-foreground mb-1",
									children: "Note de correction"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
									value: noteDraft,
									onChange: (ev) => setNoteDraft(ev.target.value),
									placeholder: "Cause et correctif (PR, date de mise en ligne)",
									className: "text-sm min-h-[72px]"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-2 flex justify-end",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "outline",
										size: "sm",
										disabled: savingNote || (noteDraft.trim() || null) === (selected.admin_notes ?? null),
										onClick: () => void saveNote(selected.id),
										children: savingNote ? "Enregistrement…" : "Enregistrer la note"
									})
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-2 pt-3 border-t border-border",
								children: [
									canRequestFix(selected) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										className: "gap-2",
										disabled: delegating,
										onClick: () => void delegateFix([selected]),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WandSparkles, { className: "h-4 w-4" }), " Confier à Claude"]
									}),
									fixRequestState(selected) === "requested" && !selected.resolved_at && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "outline",
										onClick: () => void cancelFix(selected.id),
										children: "Retirer la demande"
									}),
									!selected.resolved_at && !selected.refusalReason && !selected.hostingReason && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										variant: "outline",
										className: "gap-2",
										onClick: () => void requestFix([selected]),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "h-4 w-4" }), " Copier le brief"]
									}),
									selected.resolved_at ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
										trigger: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											variant: "outline",
											children: "Rouvrir"
										}),
										title: "Rouvrir ce dossier ?",
										description: "Le dossier sera de nouveau marqué non résolu.",
										confirmLabel: "Rouvrir",
										onConfirm: () => reopen(selected.id)
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
										trigger: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											className: "gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4" }), " Marquer résolu"]
										}),
										title: "Marquer ce dossier résolu ?",
										description: "Cette action renseigne une date de résolution, sans réparer l'incident.",
										confirmLabel: "Marquer résolu",
										onConfirm: () => resolve(selected.id)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
										trigger: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											variant: "destructive",
											className: "gap-2 ml-auto",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4" }), " Supprimer"]
										}),
										title: "Supprimer cette erreur ?",
										description: "L'erreur et son historique d'occurrences seront supprimés définitivement de la base.",
										confirmLabel: "Supprimer",
										destructive: true,
										onConfirm: () => remove(selected.id)
									})
								]
							})
						]
					})] })
				})
			})
		]
	});
};
//#endregion
export { AdminErrors as default };
