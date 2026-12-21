import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { o as pinceauProps, r as isLookOn } from "./lookPreview-BVTqDLEb.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { t as useIsMobile } from "./use-mobile-BHjt32rF.mjs";
import { t as ENTRAIDE_COPY } from "./entraideCopy-BC_oe3qW.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/CanHelpDialog-bTLAkR0c.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Message posé par le « Je peux » en un clic de l'email (consume_mission_action_token). */
var QUICK_CAN_HELP_MESSAGE = "Je peux vous aider.";
/**
* Lot E18 : message d'un « Je peux » envoyé depuis la fenêtre. Le mot tapé
* par la personne passe tel quel ; sans mot, la réponse dit le geste et le
* jour choisi, comme le « Je peux » de l'email.
*/
function canHelpMessage(typed, dayLabel) {
	const text = (typed ?? "").trim();
	if (text) return text;
	const day = (dayLabel ?? "").trim().replace(/\.+$/, "").toLowerCase();
	return day ? `${QUICK_CAN_HELP_MESSAGE} Je suis libre le ${day}.` : QUICK_CAN_HELP_MESSAGE;
}
var respondToMission = async ({ missionId, userId, message, exchangeDate }) => {
	const day = typeof exchangeDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(exchangeDate) ? exchangeDate : null;
	const msg = (message ?? "").trim();
	if (!msg) return { kind: "empty" };
	if (msg.length < 10) return {
		kind: "too_short",
		min: 10
	};
	try {
		const { data: fresh } = await supabase.from("small_missions").select("status, user_id, title").eq("id", missionId).single();
		if (!fresh) return { kind: "missing" };
		if (fresh.status !== "open") return { kind: "closed" };
		if (fresh.user_id === userId) return { kind: "own_mission" };
		const { data: inserted, error } = await supabase.from("small_mission_responses").insert({
			mission_id: missionId,
			responder_id: userId,
			message: msg,
			...day ? { exchange_date: day } : {}
		}).select("*").single();
		if (error) {
			const hint = error.hint || "";
			const text = String(error.message || "");
			if (error.code === "23505") {
				const { data: reactivatedId } = await supabase.rpc("reactivate_my_mission_response", {
					p_mission_id: missionId,
					p_message: msg
				});
				if (reactivatedId) {
					if (day) await supabase.from("small_mission_responses").update({ exchange_date: day }).eq("id", reactivatedId);
					const { data: row } = await supabase.from("small_mission_responses").select("*").eq("id", reactivatedId).maybeSingle();
					return {
						kind: "sent",
						inserted: row ?? null
					};
				}
				return { kind: "duplicate" };
			}
			if (hint === "account_not_active" || text.includes("account_not_active")) return { kind: "account_not_active" };
			if (hint === "mission_closed" || text.includes("mission_closed")) return { kind: "closed" };
			if (hint === "own_mission" || text.includes("own_mission")) return { kind: "own_mission" };
			if (hint === "mission_missing" || text.includes("mission_missing")) return { kind: "missing" };
			if (hint === "mission_response_cap_reached" || text.includes("mission_response_cap_reached")) return { kind: "cap_reached" };
			return {
				kind: "failed",
				message: text || "Impossible d'envoyer votre réponse."
			};
		}
		return {
			kind: "sent",
			inserted: inserted ?? null
		};
	} catch (err) {
		return {
			kind: "failed",
			message: err instanceof Error ? err.message : "Impossible d'envoyer votre réponse."
		};
	}
};
var isoDay = (d) => {
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
var parseDay = (value) => {
	if (!value) return null;
	const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
	if (!m) return null;
	const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12);
	return Number.isNaN(d.getTime()) ? null : d;
};
function dayChipLabel(d) {
	const label = d.toLocaleDateString("fr-FR", {
		weekday: "long",
		day: "numeric",
		month: "short"
	});
	return label.charAt(0).toUpperCase() + label.slice(1);
}
function canHelpDayOptions(dateNeeded, endDate, now = /* @__PURE__ */ new Date()) {
	const start = parseDay(dateNeeded) ?? parseDay(endDate);
	if (!start) return [];
	const end = parseDay(endDate) ?? start;
	const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
	const options = [];
	for (let d = new Date(start); d.getTime() <= end.getTime() && options.length < 4; d.setDate(d.getDate() + 1)) {
		if (d.getTime() < today.getTime()) continue;
		options.push({
			value: isoDay(d),
			label: dayChipLabel(d)
		});
	}
	return options;
}
/**
* Fenêtre « Je peux », geste unique de réponse à un besoin.
* Lot E13 (24/10/2026) : la fenêtre redit le besoin (lieu, date, description,
* lien vers la fiche) avant le message, et défile sur un petit écran.
* Lot E18 (25/10/2026) : message vide avec un exemple en placeholder (le
* « Je peux vous aider. » prérempli faisait 2 réponses sur 13, n° 42) ;
* choix facultatif « Quand êtes-vous libre ? », enregistré dans
* small_mission_responses.exchange_date.
*/
var CanHelpDialog = ({ open, firstName, needTitle, needMeta, needDescription, detailPath, needDateNeeded, needEndDate, sending, onCancel, onSend }) => {
	const lookPhone = useIsMobile() && isLookOn();
	const [message, setMessage] = (0, import_react.useState)("");
	const [day, setDay] = (0, import_react.useState)(null);
	const [otherDay, setOtherDay] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		if (open) {
			setMessage("");
			setDay(null);
			setOtherDay("");
		}
	}, [open]);
	const dayOptions = (0, import_react.useMemo)(() => canHelpDayOptions(needDateNeeded, needEndDate), [needDateNeeded, needEndDate]);
	const name = firstName || "l'auteur du besoin";
	const typed = message.trim();
	const valid = typed.length === 0 || typed.length >= 10;
	const chosenDay = day === "other" ? otherDay || null : day;
	const chosenLabel = day === "other" ? null : dayOptions.find((o) => o.value === day)?.label ?? null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange: (next) => {
			if (!next) onCancel();
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-h-[90dvh] overflow-y-auto rounded-card sm:rounded-card",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, { children: ["Vous proposez votre aide à ", name] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
					className: "text-[15px] font-semibold leading-snug text-foreground",
					children: needTitle
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					"aria-label": "Le besoin",
					className: "space-y-2 rounded-card border border-border bg-muted/30 p-3",
					"data-testid": "can-help-need",
					children: [
						needMeta && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-foreground",
							children: needMeta
						}),
						needDescription && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "max-h-48 overflow-y-auto whitespace-pre-line text-sm leading-relaxed text-foreground",
							"data-testid": "can-help-description",
							children: needDescription
						}),
						detailPath && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: detailPath,
							className: "inline-flex min-h-11 items-center text-sm font-semibold text-primary underline underline-offset-2",
							children: ENTRAIDE_COPY.readWholeNeed
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
					className: "space-y-2",
					"data-testid": "can-help-days",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("legend", {
							className: "text-sm font-semibold text-foreground",
							children: [
								ENTRAIDE_COPY.whenFree,
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-normal text-muted-foreground",
									children: "(facultatif)"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2",
							children: [dayOptions.map((option) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-pressed": day === option.value,
								onClick: () => setDay(day === option.value ? null : option.value),
								className: `min-h-11 rounded-field border px-3 text-sm font-medium transition-colors ${day === option.value ? "border-primary bg-primary/10 text-foreground" : "border-field bg-card text-foreground hover:border-primary/60"}`,
								children: option.label
							}, option.value)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-pressed": day === "other",
								onClick: () => setDay(day === "other" ? null : "other"),
								className: `min-h-11 rounded-field border px-3 text-sm font-medium transition-colors ${day === "other" ? "border-primary bg-primary/10 text-foreground" : "border-field bg-card text-foreground hover:border-primary/60"}`,
								children: "Un autre jour"
							})]
						}),
						day === "other" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "can-help-day",
								className: "text-sm text-foreground",
								children: "Le jour qui vous va"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "can-help-day",
								type: "date",
								value: otherDay,
								min: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
								onChange: (event) => setOtherDay(event.target.value),
								className: "block min-h-11 w-full rounded-field border border-field bg-card px-3 text-base text-foreground"
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					htmlFor: "can-help-message",
					className: "text-sm font-semibold text-foreground",
					children: [
						"Un mot pour ",
						name,
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-normal text-muted-foreground",
							children: "(facultatif)"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
					id: "can-help-message",
					value: message,
					maxLength: 500,
					onChange: (event) => setMessage(event.target.value),
					placeholder: "Par exemple : je passe samedi matin, j'ai l'habitude de ce genre de coup de main.",
					rows: 3,
					className: "rounded-field border-field"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-muted-foreground",
					children: [name, " voit votre prénom et vous répond dans la messagerie. La rencontre reste libre."]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, {
					className: "gap-2",
					children: [!lookPhone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "ghost",
						className: "rounded-full",
						onClick: onCancel,
						children: "Revenir au besoin"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						className: lookPhone ? "w-full" : "rounded-full",
						size: lookPhone ? "lg" : void 0,
						...lookPhone ? pinceauProps(firstName ? `Envoyer à ${firstName}` : ENTRAIDE_COPY.send) : {},
						onClick: () => onSend(canHelpMessage(typed, chosenLabel ?? (chosenDay ? formatIsoDay(chosenDay) : null)), chosenDay),
						disabled: !valid || sending,
						children: sending ? "Envoi..." : firstName ? `Envoyer à ${firstName}` : ENTRAIDE_COPY.send
					})]
				})
			]
		})
	});
};
function formatIsoDay(iso) {
	const d = /* @__PURE__ */ new Date(`${iso}T12:00:00`);
	if (Number.isNaN(d.getTime())) return null;
	return d.toLocaleDateString("fr-FR", {
		weekday: "long",
		day: "numeric",
		month: "long"
	});
}
//#endregion
export { respondToMission as n, CanHelpDialog as t };
