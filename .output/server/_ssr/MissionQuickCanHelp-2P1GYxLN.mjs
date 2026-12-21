import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { c as useSearchParams, t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, r as CardDescription, t as Card } from "./card-uiWJze1z.mjs";
import { r as needHeadline, t as ENTRAIDE_COPY } from "./entraideCopy-BC_oe3qW.mjs";
import { i as meetupWordRetainedNotice, n as MeetupAnswer, t as MEETUP_CANCELLED_TEXT } from "./meetupOutcome-G2WO21dV.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/MissionQuickCanHelp-2P1GYxLN.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var INVALID_TEXT = {
	invalid: "Ouvrez le besoin depuis le site pour répondre.",
	expired: "Ce lien a expiré. Le besoin reste consultable sur le site.",
	already_used: "Votre réponse à ce besoin est déjà partie. Merci.",
	mission_closed: "Ce besoin est clos, merci pour votre attention."
};
/**
* Deux gestes d'entraide en un clic depuis un email :
*  - « Je peux » sur un besoin ;
*  - la fin d'échange « Le coup de main a eu lieu ? » (paramètre a=rencontre).
* Lot E18 (25/10/2026) : prénom de l'auteur (peek_mission_action_token, migration
* 0102) et accroche partagée avec l'email aux aidants (needHeadline).
*
* Rien n'est exécuté au chargement : la lecture du jeton décrit seulement la
* situation, la réponse ne part qu'après confirmation explicite.
*/
function MissionQuickCanHelp() {
	const [params] = useSearchParams();
	const token = params.get("t") || "";
	const isMeetup = params.get("a") === "rencontre";
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [peek, setPeek] = (0, import_react.useState)(null);
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const [done, setDone] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		const run = async () => {
			if (!token) {
				setPeek({
					valid: false,
					reason: "invalid"
				});
				setLoading(false);
				return;
			}
			const { data, error } = await supabase.functions.invoke("mission-quick-action", { body: {
				token,
				mode: "peek",
				kind: isMeetup ? "meetup" : "can_help"
			} });
			if (cancelled) return;
			setPeek(error ? {
				valid: false,
				reason: "invalid"
			} : data);
			setLoading(false);
		};
		run();
		return () => {
			cancelled = true;
		};
	}, [token, isMeetup]);
	const confirm = async () => {
		if (!peek?.valid) return;
		setSubmitting(true);
		const { data, error } = await supabase.functions.invoke("mission-quick-action", { body: {
			token,
			mode: "confirm"
		} });
		setSubmitting(false);
		const result = error ? {
			ok: false,
			reason: "error"
		} : data;
		setDone({
			ok: !!result?.ok,
			reason: result?.reason
		});
		try {
			trackEvent("mission_can_help", {
				source: "email",
				metadata: {
					mission_id: peek.mission_id ?? null,
					ok: !!result?.ok
				}
			});
		} catch {}
	};
	const confirmMeetup = async (outcome, word, publicOk) => {
		if (!peek?.valid) return;
		setSubmitting(true);
		const happened = outcome === "happened";
		const { data, error } = await supabase.functions.invoke("mission-quick-action", { body: {
			token,
			kind: "meetup",
			mode: "confirm",
			outcome,
			word: happened ? word : "",
			public_ok: happened ? publicOk : false
		} });
		setSubmitting(false);
		const result = error ? {
			ok: false,
			reason: "error"
		} : data;
		setDone({
			ok: !!result?.ok,
			reason: result?.reason,
			happened: result?.happened,
			reopened: result?.reopened,
			cancelled: result?.cancelled,
			wordRefused: result?.word_refused,
			wordRule: result?.word_rule ?? null
		});
	};
	const missionLink = peek?.mission_id ? `/petites-missions/${peek.mission_id}` : "/petites-missions";
	const otherName = peek?.other_first_name || peek?.owner_first_name || "cette personne";
	const meetupDoneText = () => {
		if (!done?.ok) return INVALID_TEXT[done?.reason ?? "invalid"] ?? INVALID_TEXT.invalid;
		if (done.cancelled) return MEETUP_CANCELLED_TEXT;
		if (done.happened) return done.wordRefused ? `C'est noté, merci. ${meetupWordRetainedNotice(done.wordRule)}` : "C'est noté, merci. Votre coup de main compte pour le coin.";
		return done.reopened ? `C'est noté. Le besoin reste ouvert : convenez d'un autre moment avec ${otherName} dans la conversation.` : "C'est noté. Vous pouvez convenir d'un autre moment directement dans la conversation.";
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
		title: isMeetup ? ENTRAIDE_COPY.happened : "Je peux aider",
		description: "Répondez en un clic à propos d'un coup de main près de chez vous.",
		noindex: true
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		id: "main-content",
		className: "mx-auto w-full max-w-lg px-4 py-10",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "flex items-center gap-2 py-10 text-muted-foreground",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }), " Chargement du besoin."]
		}) : done ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: isMeetup ? done.ok ? "Merci pour votre réponse" : "Réponse en attente" : done.ok ? "C'est envoyé, merci" : "Réponse en attente" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: isMeetup ? meetupDoneText() : done.ok ? `${peek?.owner_first_name || "La personne qui demande"} est prévenue et vous écrit dans la messagerie pour caler les détails.` : INVALID_TEXT[done.reason ?? "invalid"] ?? INVALID_TEXT.invalid })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: missionLink,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "outline",
				className: "w-full",
				children: "Voir le détail"
			})
		}) })] }) : peek?.valid ? isMeetup ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: ENTRAIDE_COPY.happened }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardDescription, { children: [
			"À propos de « ",
			peek.mission_title,
			" »",
			peek.mission_city ? `, à ${peek.mission_city}` : "",
			", avec ",
			otherName,
			"."
		] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MeetupAnswer, {
			otherFirstName: otherName,
			busy: submitting,
			missionId: peek.mission_id,
			onYes: (word, publicOk) => void confirmMeetup("happened", word, publicOk),
			onNo: () => void confirmMeetup("not_happened", "", false),
			onCancelled: () => void confirmMeetup("cancelled", "", false)
		}) })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Vous pouvez donner un coup de main" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardDescription, { children: [needHeadline(peek.owner_first_name, null, peek.mission_title), peek.mission_city ? ` À ${peek.mission_city}.` : ""] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "space-y-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				className: "w-full rounded-full",
				onClick: confirm,
				disabled: submitting,
				children: submitting ? "Envoi en cours" : ENTRAIDE_COPY.canHelp
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: missionLink,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					className: "w-full",
					children: "Voir le détail avant de répondre"
				})
			})]
		})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Lien indisponible" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: INVALID_TEXT[peek?.reason ?? "invalid"] ?? INVALID_TEXT.invalid })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/petites-missions",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "outline",
				className: "w-full",
				children: "Voir les besoins du coin"
			})
		}) })] }) })
	})] });
}
//#endregion
export { MissionQuickCanHelp as default };
