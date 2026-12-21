import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { a as SheetHeader, i as SheetDescription, o as SheetTitle, r as SheetContent, t as Sheet } from "./sheet-DGgMQ8EH.mjs";
import { i as startConversation } from "./conversation-CF0uIE-S.mjs";
import { i as storyDate } from "./dashboardStory-B2bLyymO.mjs";
import { i as moderateContent, r as describeRetainedText } from "./moderation-9YaRgA8i.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/PrepareSitSheet-BwQ0rUJS.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot L9 (09/11/2026, arène tableau de bord v2, emprunt A-15) : « Préparer
* votre garde ». Le gardien retenu choisit son heure d'arrivée et, s'il le
* souhaite, une rencontre avant la garde ; le message envoyé au propriétaire
* ne cite que ces choix, la date enregistrée et les prénoms déclarés.
* La rencontre reste facultative : aucune option n'est choisie d'office.
*/
var ARRIVAL_SLOTS = [
	{
		value: "matin",
		label: "Le matin",
		phrase: "dans la matinée"
	},
	{
		value: "midi",
		label: "Vers midi",
		phrase: "vers midi"
	},
	{
		value: "apres_midi",
		label: "L'après-midi",
		phrase: "dans l'après-midi"
	},
	{
		value: "soir",
		label: "En soirée",
		phrase: "en soirée"
	}
];
var MEETING_CHOICES = [{
	value: "appel",
	label: "Un appel avant",
	phrase: "Si vous le souhaitez, nous pouvons nous appeler avant la garde."
}, {
	value: "visite",
	label: "Une visite avant",
	phrase: "Si vous le souhaitez, je peux passer vous rencontrer avant la garde."
}];
var firstWord = (s) => (s ?? "").trim().split(/\s+/)[0] ?? "";
/** Message proposé, modifiable avant l'envoi. Vide tant que l'heure d'arrivée manque. */
function prepareMessage(i) {
	if (!i.slot) return "";
	const owner = firstWord(i.ownerFirstName);
	const sitter = firstWord(i.sitterFirstName);
	const date = storyDate(i.startDate);
	const slot = ARRIVAL_SLOTS.find((s) => s.value === i.slot).phrase;
	const lines = [
		owner ? `Bonjour ${owner},` : "Bonjour,",
		"",
		date ? `J'arriverai le ${date} ${slot}.` : `J'arriverai le premier jour de la garde ${slot}.`
	];
	const meeting = i.meeting ? MEETING_CHOICES.find((m) => m.value === i.meeting)?.phrase : null;
	if (meeting) lines.push(meeting);
	lines.push("", sitter ? `À bientôt,\n${sitter}` : "À bientôt.");
	return lines.join("\n");
}
/** Événements de mesure de la feuille. */
var PREPARE_EVENTS = {
	opened: "dashboard_prepare_sheet_opened",
	sent: "dashboard_prepare_sheet_sent"
};
/**
* Lot L9 (09/11/2026, arène tableau de bord v2, emprunt A-15 depuis B-13) :
* « Préparer votre arrivée ». Feuille du bas ouverte par le récit du gardien
* retenu (garde confirmée, guide ouvert). Le gardien choisit son heure
* d'arrivée (obligatoire) et, s'il le souhaite, un appel ou une visite avant
* la garde ; le message proposé ne cite que ces choix, la date de la garde
* et les prénoms, il reste modifiable. Un seul bouton plein.
*/
var MESSAGE_MAX = 1e3;
var chip = (on) => cn("min-h-[44px] rounded-full border-[1.5px] px-[14px] text-[14px] font-semibold transition-colors", on ? "border-primary bg-primary/10 text-foreground" : "border-border bg-card text-foreground");
function PrepareSitSheet({ open, onOpenChange, target, userId, sitterFirstName, chapter }) {
	const [slot, setSlot] = (0, import_react.useState)(null);
	const [meeting, setMeeting] = (0, import_react.useState)(null);
	const [text, setText] = (0, import_react.useState)("");
	const [edited, setEdited] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [retained, setRetained] = (0, import_react.useState)(null);
	const openedRef = (0, import_react.useRef)(false);
	const owner = (target?.ownerFirstName ?? "").trim().split(/\s+/)[0] || null;
	const proposed = (0, import_react.useMemo)(() => prepareMessage({
		ownerFirstName: owner,
		sitterFirstName,
		startDate: target?.startDate,
		slot,
		meeting
	}), [
		owner,
		sitterFirstName,
		target?.startDate,
		slot,
		meeting
	]);
	(0, import_react.useEffect)(() => {
		if (!edited) setText(proposed);
	}, [proposed, edited]);
	(0, import_react.useEffect)(() => {
		if (open && !openedRef.current) {
			openedRef.current = true;
			trackEvent(PREPARE_EVENTS.opened, {
				source: "/dashboard",
				metadata: { chapter: chapter ?? null }
			});
		}
		if (!open) {
			openedRef.current = false;
			setRetained(null);
		}
	}, [open, chapter]);
	const canSend = !!target && !!slot && text.trim().length > 0 && !busy;
	const onSend = async () => {
		if (!target || !slot || !text.trim()) return;
		setBusy(true);
		setRetained(null);
		try {
			const verdict = await moderateContent("message", text.trim());
			if (verdict.status === "block") {
				setRetained(describeRetainedText("message", verdict));
				return;
			}
			const { conversationId } = await startConversation({
				otherUserId: target.ownerId,
				context: "sit_application",
				sitId: target.sitId
			});
			if (!conversationId) throw new Error("conversation_missing");
			const { error } = await supabase.from("messages").insert({
				conversation_id: conversationId,
				sender_id: userId,
				content: text.trim(),
				is_system: false
			});
			if (error) throw error;
			trackEvent(PREPARE_EVENTS.sent, {
				source: "/dashboard",
				metadata: {
					slot,
					meeting: meeting ?? "none",
					edited,
					chapter: chapter ?? null
				}
			});
			toast.success(owner ? `Message envoyé à ${owner}.` : "Message envoyé.");
			onOpenChange(false);
			setSlot(null);
			setMeeting(null);
			setEdited(false);
		} catch {
			toast.error("L'envoi n'a pas abouti. Votre message est gardé, réessayez dans un instant.");
		} finally {
			setBusy(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
			side: "bottom",
			className: "max-h-[90dvh] overflow-y-auto overflow-x-hidden rounded-t-3xl px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]",
			"data-testid": "prepare-sheet",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeader, {
					className: "pr-10 text-left",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, {
						className: "font-heading text-[22px]",
						children: "Préparer votre arrivée"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetDescription, {
						className: "text-[15px]",
						children: [owner ? `${owner} saura quand vous arrivez.` : "Le propriétaire saura quand vous arrivez.", " Se rencontrer avant reste au choix."]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					id: "prepare-slot-label",
					className: "mt-4 text-[14px] font-semibold text-foreground",
					children: "Vous arrivez"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-2 flex flex-wrap gap-[8px]",
					role: "group",
					"aria-labelledby": "prepare-slot-label",
					"data-testid": "prepare-slots",
					children: ARRIVAL_SLOTS.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-pressed": slot === s.value,
						onClick: () => setSlot(s.value),
						className: chip(slot === s.value),
						children: s.label
					}, s.value))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					id: "prepare-meeting-label",
					className: "mt-4 text-[14px] font-semibold text-foreground",
					children: ["Se rencontrer avant ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-normal text-foreground/70",
						children: "(facultatif)"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-2 flex flex-wrap gap-[8px]",
					role: "group",
					"aria-labelledby": "prepare-meeting-label",
					"data-testid": "prepare-meeting",
					children: MEETING_CHOICES.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-pressed": meeting === m.value,
						onClick: () => setMeeting((cur) => cur === m.value ? null : m.value),
						className: chip(meeting === m.value),
						children: m.label
					}, m.value))
				}),
				slot && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					htmlFor: "prepare-message",
					className: "mt-4 block text-[14px] font-semibold text-foreground",
					children: owner ? `${owner} lira :` : "Le propriétaire lira :"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					id: "prepare-message",
					value: text,
					maxLength: MESSAGE_MAX,
					rows: 6,
					onChange: (e) => {
						setEdited(true);
						setText(e.target.value);
					},
					className: "mt-1 w-full resize-none rounded-xl border border-field bg-background p-3 text-[16px] leading-snug",
					"data-testid": "prepare-message"
				})] }),
				retained && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "alert",
					className: "mt-3 text-[14px] leading-snug text-destructive",
					"data-testid": "prepare-retained",
					children: retained
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "sticky bottom-[calc(-1.25rem-env(safe-area-inset-bottom))] -mx-5 mt-2 bg-background px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-2",
					"data-testid": "prepare-send-bar",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						disabled: !canSend,
						onClick: () => {
							onSend();
						},
						className: "flex min-h-[50px] w-full items-center justify-center rounded-full bg-primary px-5 text-center text-[16px] font-semibold text-primary-foreground disabled:opacity-60",
						"data-testid": "prepare-send",
						children: busy ? "Envoi…" : slot ? owner ? `Envoyer à ${owner}` : "Envoyer" : "Choisissez votre heure d'arrivée"
					})
				})
			]
		})
	});
}
//#endregion
export { PrepareSitSheet as default };
