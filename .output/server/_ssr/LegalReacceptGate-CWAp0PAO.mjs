import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { a as useLocation$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { r as useQueryClient } from "../_libs/tanstack__react-query2.mjs";
import { c as legalAcceptanceSettled, m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-BQ_bUnUG.mjs";
import { t as Checkbox } from "./checkbox-DLkrQXTn.mjs";
import { n as frenchDate, r as parisToday, t as LEGAL_VERSIONS } from "./legalVersions-Cy4tGIvB.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/LegalReacceptGate-CWAp0PAO.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot J2b : réacceptation des textes légaux (CGU v9, article 15.4).
*
* À sa première connexion après la date d'effet, le membre accepte la
* nouvelle version par une case à cocher. Jusque-là, il garde la consultation
* de ses données, la messagerie et la fermeture de son compte : la fenêtre
* reste absente des routes listées ici.
*
* Le serveur décide seul des documents à accepter (my_pending_legal_documents)
* et des versions enregistrées (record_my_legal_acceptance('reaccept')).
*/
/** Routes où le membre garde l'accès sans avoir accepté (CGU 15.4). */
var REACCEPT_EXEMPT_PREFIXES = [
	"/messages",
	"/settings",
	"/cgu",
	"/cgs",
	"/confidentialite",
	"/mentions-legales",
	"/cookies"
];
/** Paramètres, section de fermeture du compte (src/pages/Settings.tsx). */
var CLOSE_ACCOUNT_PATH = "/settings?section=danger";
function isReacceptExemptPath(pathname) {
	return REACCEPT_EXEMPT_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}
var DOCUMENT_TITLES = {
	cgu: "les Conditions Générales d'Utilisation",
	cgs: "les Conditions Générales de Services",
	privacy: "la Politique de confidentialité"
};
/**
* Dernières versions en vigueur qui exigent une acceptation expresse, dans
* l'ordre CGU, CGS, confidentialité.
*/
function reacceptVersionsInForce(today = parisToday()) {
	return [
		"cgu",
		"cgs",
		"privacy"
	].map((doc) => LEGAL_VERSIONS.filter((v) => v.document === doc && v.effectiveOn <= today).sort((a, b) => b.effectiveOn.localeCompare(a.effectiveOn))[0]).filter((v) => !!v && v.requiresReaccept);
}
/** Libellé de la case : « J'accepte les Conditions ... (version 9) et ... ». */
function reacceptCheckboxLabel(today = parisToday()) {
	const parts = reacceptVersionsInForce(today).map((v) => `${DOCUMENT_TITLES[v.document]} (version ${v.version})`);
	if (parts.length === 0) return "J'accepte les conditions en vigueur";
	const last = parts.pop();
	return `J'accepte ${parts.length ? `${parts.join(", ")} et ${last}` : last}`;
}
async function fetchMyPendingLegalDocuments() {
	const { data, error } = await supabase.rpc("my_pending_legal_documents");
	if (error) throw error;
	return Array.isArray(data) ? data : [];
}
/** Enregistre la réacceptation ; lève si le serveur ne confirme pas. */
async function recordMyReacceptance() {
	const { data, error } = await supabase.rpc("record_my_legal_acceptance", { p_source: "reaccept" });
	if (error) throw error;
	if (data !== true) throw new Error("reaccept_not_recorded");
}
/**
* Lot J2b : porte de réacceptation des textes légaux (CGU v9, article 15.4).
*
* Montée une seule fois pour un membre connecté (App.tsx), chargée seulement
* à partir de la plus proche date d'effet d'une version à réaccepter.
* Un appel my_pending_legal_documents par session (cache react-query), puis,
* s'il reste des documents à accepter, une fenêtre bloquante hors des routes
* laissées libres par l'article 15.4 (messagerie, paramètres, textes légaux).
* Une erreur de lecture laisse la navigation ouverte ; une erreur
* d'enregistrement garde la fenêtre avec un nouvel essai, sans toucher à la
* session.
*/
var LEGAL_PENDING_QUERY_KEY = "legal-pending-documents";
var REACCEPT_SUMMARY = [
	"Guardiens fournit les outils de mise en relation : les membres restent seuls parties à leurs gardes et à leurs coups de main.",
	"Les règles de garde, d'assurance et d'entraide sont précisées, et la garde d'enfants est exclue de l'entraide.",
	"Tout arrêt ou toute évolution du service est annoncé 30 jours à l'avance."
];
var LegalReacceptGate = () => {
	const { user } = useAuth();
	const userId = user?.id ?? null;
	const { pathname } = useLocation$1();
	const queryClient = useQueryClient();
	const checkboxId = (0, import_react.useId)();
	const [checked, setChecked] = (0, import_react.useState)(false);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [failed, setFailed] = (0, import_react.useState)(false);
	const queryKey = [LEGAL_PENDING_QUERY_KEY, userId];
	const { data: pending } = useQuery({
		queryKey,
		enabled: !!userId,
		queryFn: async () => {
			await legalAcceptanceSettled();
			return fetchMyPendingLegalDocuments();
		},
		staleTime: Infinity,
		gcTime: Infinity,
		retry: false,
		refetchOnMount: false,
		refetchOnWindowFocus: false,
		refetchOnReconnect: false
	});
	if (!userId || !pending || pending.length === 0) return null;
	if (isReacceptExemptPath(pathname)) return null;
	const effectiveOn = pending.map((d) => d.effective_on).sort().pop();
	const handleContinue = async () => {
		if (!checked || saving) return;
		setSaving(true);
		setFailed(false);
		try {
			await recordMyReacceptance();
			queryClient.setQueryData(queryKey, []);
		} catch {
			setFailed(true);
		} finally {
			setSaving(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
		open: true,
		onOpenChange: () => {},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, {
			className: "w-[calc(100%-2rem)] max-h-[90vh] overflow-y-auto rounded-2xl",
			onEscapeKeyDown: (e) => e.preventDefault(),
			"data-testid": "legal-reaccept-gate",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, {
					className: "text-xl",
					children: "Nos conditions évoluent"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, {
					className: "text-foreground/80",
					children: effectiveOn ? `Depuis le ${frenchDate(effectiveOn)}, de nouvelles versions de nos conditions s'appliquent. L'essentiel :` : "De nouvelles versions de nos conditions s'appliquent. L'essentiel :"
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "list-disc space-y-2 pl-5 text-sm text-foreground/80",
					children: REACCEPT_SUMMARY.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: line }, line))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-foreground/80",
					children: [
						"Les textes complets :",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: "/cgu",
							target: "_blank",
							rel: "noopener noreferrer",
							className: "text-primary underline-offset-2 hover:underline",
							children: "Conditions Générales d'Utilisation"
						}),
						" ",
						"et",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: "/cgs",
							target: "_blank",
							rel: "noopener noreferrer",
							className: "text-primary underline-offset-2 hover:underline",
							children: "Conditions Générales de Services"
						}),
						". Votre messagerie et vos paramètres restent accessibles."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
						id: checkboxId,
						checked,
						onCheckedChange: (v) => setChecked(v === true),
						className: "mt-0.5"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						htmlFor: checkboxId,
						className: "cursor-pointer text-sm leading-snug text-foreground",
						children: reacceptCheckboxLabel()
					})]
				}),
				failed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "alert",
					className: "text-sm text-destructive",
					children: "L'enregistrement a été interrompu. Vérifiez votre connexion, puis réessayez."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: CLOSE_ACCOUNT_PATH,
						className: "text-sm text-muted-foreground underline-offset-2 hover:underline",
						children: "Fermer mon compte"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: handleContinue,
						disabled: !checked || saving,
						children: failed ? "Réessayer" : "Continuer"
					})]
				})
			]
		})
	});
};
//#endregion
export { LEGAL_PENDING_QUERY_KEY, REACCEPT_SUMMARY, LegalReacceptGate as default };
