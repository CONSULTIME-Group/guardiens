import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { a as useLocation$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { t as Label } from "./label-BPuF5-mq.mjs";
import { t as Checkbox } from "./checkbox-DLkrQXTn.mjs";
import { a as automatedRuleStatement, t as HUMAN_REVIEW_SENTENCE } from "./moderation-rules-BAypOQOm.mjs";
import { i as meetupWordContactMessage, r as detectMeetupWordContacts } from "./contact-details-BCrTC-ih.mjs";
import { t as ReportButton } from "./ReportButton-BUKUsy-t.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/meetupOutcome-G2WO21dV.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Lot E19 : libellés de la fin d'un coup de main, repris par les tests. */
var MEETUP_LABELS = {
	yes: "Oui, c'est fait",
	no: "À reprogrammer",
	cancelled: "Le coup de main a été annulé",
	publicOk: "Mon prénom et ce mot peuvent apparaître sur Guardiens, près de chez nous",
	report: "Un souci pendant l'échange ?"
};
/** Phrase sous la case : un prénom public demande l'accord des deux personnes. */
function publicConsentHint(otherFirstName) {
	return `Vos deux prénoms s'affichent quand ${otherFirstName.trim() || "l'autre personne"} l'accepte aussi. Avec un seul accord, la ville seule apparaît.`;
}
/**
* « Le coup de main a eu lieu ? » : trois issues (oui, à reprogrammer,
* annulé) et un mot facultatif sur la personne.
*
* Lot E19 : la case de publication est décochée par défaut ; un prénom
* n'apparaît publiquement qu'avec l'accord des deux personnes ; un mot qui
* contient un numéro, un email ou une adresse est signalé avant l'envoi
* (le serveur le vérifie aussi par moderate-content) ; l'issue « annulé »
* n'enregistre ni rencontre ni avis, et le lien Signaler reste à portée.
*/
var MeetupAnswer = ({ otherFirstName, onYes, onNo, onCancelled, missionId, busy = false }) => {
	const [open, setOpen] = (0, import_react.useState)(false);
	const [word, setWord] = (0, import_react.useState)("");
	const [publicOk, setPublicOk] = (0, import_react.useState)(false);
	const who = otherFirstName.trim() || "cette personne";
	const contactKinds = detectMeetupWordContacts(word);
	const wordBlocked = contactKinds.length > 0;
	if (!open) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-col gap-2 sm:flex-row sm:flex-wrap",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					onClick: () => setOpen(true),
					disabled: busy,
					children: MEETUP_LABELS.yes
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					variant: "outline",
					onClick: onNo,
					disabled: busy,
					children: MEETUP_LABELS.no
				}),
				onCancelled && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					variant: "ghost",
					onClick: onCancelled,
					disabled: busy,
					"data-testid": "meetup-cancelled",
					children: MEETUP_LABELS.cancelled
				})
			]
		}), missionId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MeetupReportLine, { missionId })]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
				htmlFor: "meetup-word",
				className: "text-sm font-semibold text-foreground",
				children: [
					"Un mot sur ",
					who,
					" ?"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
				id: "meetup-word",
				value: word,
				maxLength: 140,
				rows: 3,
				placeholder: "Facultatif, en une phrase.",
				"aria-invalid": wordBlocked || void 0,
				"aria-describedby": wordBlocked ? "meetup-word-contact" : void 0,
				onChange: (event) => setWord(event.target.value.slice(0, 140))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-muted-foreground",
				children: [
					word.length,
					" / ",
					140
				]
			}),
			wordBlocked && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				id: "meetup-word-contact",
				role: "alert",
				className: "text-sm text-destructive",
				children: meetupWordContactMessage(contactKinds)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
					id: "meetup-public",
					checked: publicOk,
					onCheckedChange: (value) => setPublicOk(value === true)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "meetup-public",
						className: "text-sm font-normal leading-relaxed text-muted-foreground",
						children: MEETUP_LABELS.publicOk
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: publicConsentHint(otherFirstName)
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "button",
				className: "w-full",
				onClick: () => onYes(word.trim(), publicOk),
				disabled: busy || wordBlocked,
				children: busy ? "Envoi en cours" : "Valider"
			})
		]
	});
};
/**
* Session lue sans exiger le fournisseur : useAuth appelle toujours
* useContext (ordre des hooks stable), seule son exception est absorbée.
*/
function useSignedInUser() {
	try {
		return useAuth().user ?? null;
	} catch {
		return null;
	}
}
/** Lien Signaler : la modale existante pour un membre connecté, la connexion sinon. */
function MeetupReportLine({ missionId }) {
	const user = useSignedInUser();
	const location = useLocation$1();
	const redirect = `${location.pathname}${location.search}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-2 text-xs text-muted-foreground",
		"data-testid": "meetup-report",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: MEETUP_LABELS.report }), user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportButton, {
			targetId: missionId,
			targetType: "small_mission"
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: `/login?redirect=${encodeURIComponent(redirect)}`,
			className: "underline underline-offset-4 hover:text-foreground",
			children: "Signaler"
		})]
	});
}
/**
* Lot E19 : issues de la fin d'un coup de main et textes associés.
*
* « happened » (le coup de main a eu lieu), « not_happened » (à
* reprogrammer), « cancelled » (le coup de main a été annulé : ni rencontre
* ni avis). L'issue part explicitement vers mission-quick-action, qui la
* transmet à confirm_mission_meetup (p_outcome).
*/
var MEETUP_CANCELLED_TEXT = "C'est noté : le coup de main est annulé. Merci de nous l'avoir dit.";
/** Toast du tableau de bord après une réponse enregistrée. */
function meetupSavedToast(outcome) {
	if (outcome === "happened") return "C'est noté, merci.";
	if (outcome === "cancelled") return "C'est noté. Le coup de main est annulé.";
	return "C'est noté. Votre besoin reste suivi.";
}
/**
* Mot retenu par moderate-content (CGU 14.4 et 14.5) : la réponse est
* enregistrée, le mot est retiré, la règle et l'examen humain sont cités.
*/
function meetupWordRetainedNotice(rule) {
	return [
		"Votre mot est retenu par une vérification automatique et retiré de votre réponse.",
		`Règle en cause : ${automatedRuleStatement(rule)}`,
		HUMAN_REVIEW_SENTENCE
	].join(" ");
}
//#endregion
export { meetupWordRetainedNotice as i, MeetupAnswer as n, meetupSavedToast as r, MEETUP_CANCELLED_TEXT as t };
