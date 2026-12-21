import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { c as useSearchParams, t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as capitalizeFirstName } from "./displayName-Cn8PBXP8.mjs";
import { n as chosenText } from "./missionOfferConversation-DzXiQAqR.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/MissionChooseHelper-CPMGPcYU.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var REASON_TEXT = {
	invalid: "Ce lien a expiré. Vous pouvez choisir depuis votre messagerie.",
	expired: "Ce lien a expiré. Vous pouvez choisir depuis votre messagerie.",
	already_used: "Votre choix est déjà enregistré. Merci.",
	mission_closed: "Ce besoin est déjà en cours ou clos."
};
/**
* Lot E17 : le choix écarte les autres réponses, qui reçoivent « Merci, c'est pourvu ».
* Lot ENT-MSG1 : la conversation existe depuis le « Je peux », avec la
* proposition de la personne choisie ; aucun message n'est écrit au nom de l'auteur.
*/
var CHOSEN_TEXT = chosenText(null);
function confirmText(helper) {
	return `En confirmant, votre besoin passe en cours avec ${helper}. Votre conversation avec ${helper} reste dans la messagerie, et les autres personnes reçoivent un merci.`;
}
function chooseConversationPath(conversationId) {
	return conversationId ? `/messages/${conversationId}` : "/messages";
}
/** Arrivée du lien « Choisir {prénom} » : lecture du jeton, puis choix sur confirmation, sans connexion. */
function MissionChooseHelper() {
	const [params] = useSearchParams();
	const token = params.get("t") || "";
	const [peek, setPeek] = (0, import_react.useState)(null);
	const [sending, setSending] = (0, import_react.useState)(false);
	const [done, setDone] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let active = true;
		if (!token) {
			setPeek({
				valid: false,
				reason: "invalid"
			});
			return;
		}
		supabase.functions.invoke("mission-choose-action", { body: {
			token,
			mode: "peek"
		} }).then(({ data, error }) => {
			if (active) setPeek(error ? {
				valid: false,
				reason: "invalid"
			} : data);
		});
		return () => {
			active = false;
		};
	}, [token]);
	const confirm = async () => {
		setSending(true);
		const { data, error } = await supabase.functions.invoke("mission-choose-action", { body: {
			token,
			mode: "confirm"
		} });
		setSending(false);
		const result = error ? {
			ok: false,
			reason: "invalid"
		} : data;
		setDone({
			ok: result.ok,
			reason: result.reason,
			helper: result.helper_first_name,
			slug: result.mission_slug,
			conversationId: result.conversation_id ?? null
		});
	};
	const helper = capitalizeFirstName(done?.helper || peek?.helper_first_name) || "cette personne";
	const slug = done?.slug || peek?.mission_slug;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto flex min-h-[60vh] w-full min-w-0 max-w-xl flex-col gap-6 px-5 py-16",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
			title: "Choisir la personne qui vous aide, Guardiens",
			description: "Confirmez la personne qui vous aide pour votre besoin.",
			path: "/entraide/choisir",
			noindex: true
		}), !peek ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-muted-foreground",
			"aria-busy": "true",
			children: "Chargement..."
		}) : done?.ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "flex flex-col gap-4",
			"aria-live": "polite",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
					className: "font-heading text-3xl font-semibold text-foreground",
					children: [
						"C'est noté, ",
						helper,
						" vous aide."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-muted-foreground",
					children: chosenText(helper)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					className: "self-start min-h-11",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: chooseConversationPath(done.conversationId),
						children: ["Ouvrir la conversation avec ", helper]
					})
				})
			]
		}) : done && !done.ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "flex flex-col gap-4",
			"aria-live": "polite",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-heading text-3xl font-semibold text-foreground",
					children: "Lien indisponible"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-muted-foreground",
					children: REASON_TEXT[done.reason || "invalid"] || REASON_TEXT.invalid
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					variant: "outline",
					className: "self-start",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/messages",
						children: "Ouvrir la messagerie"
					})
				})
			]
		}) : peek.valid ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "flex flex-col gap-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
					className: "font-heading text-3xl font-semibold text-foreground",
					children: [
						"C'est ",
						helper,
						" qui vous aide ?"
					]
				}),
				peek.mission_title && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "rounded-lg border border-border bg-card p-4 font-semibold text-foreground",
					children: peek.mission_title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-muted-foreground",
					children: confirmText(helper)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: confirm,
					disabled: sending,
					className: "self-start",
					children: sending ? "Enregistrement en cours..." : `Choisir ${helper}`
				}),
				slug && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: `/petites-missions/${slug}`,
					className: "text-sm font-semibold text-primary underline underline-offset-4",
					children: "Voir le besoin"
				})
			]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "flex flex-col gap-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-heading text-3xl font-semibold text-foreground",
					children: "Lien indisponible"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-muted-foreground",
					children: REASON_TEXT[peek.reason || "invalid"] || REASON_TEXT.invalid
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					variant: "outline",
					className: "self-start",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/messages",
						children: "Ouvrir la messagerie"
					})
				})
			]
		})]
	});
}
//#endregion
export { CHOSEN_TEXT, chooseConversationPath, confirmText, MissionChooseHelper as default };
