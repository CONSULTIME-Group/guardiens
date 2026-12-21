import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { i as allowsImmediateEffect, o as findModerationRule } from "./moderation-rules-BAypOQOm.mjs";
import { t as ModerationRuleSelect } from "./ModerationRuleSelect-DTAU_dhr.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AccountMeasureDialog-D2MtN4hu.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot J2c (14/10/2026) : suspension et résiliation motivées depuis l'espace
* admin (CGU 11.3, 11.4, 11.5, 14.5).
*
* Trois modes :
*  - « notice » : procédure ordinaire de l'article 11.3. Aucun changement de
*    compte, un email d'avertissement donne les faits, la règle, la mesure
*    envisagée et le délai pour présenter ses observations ;
*  - « immediate » : cas de l'article 11.4 seulement. La mesure s'applique
*    puis l'email de décision part, la suspension est conservatoire ;
*  - « after_notice » : décision prise après un avertissement envoyé, au vu
*    des observations.
*
* Chaque mesure passe par send-transactional-email (gabarit transactionnel
* moderation-decision, clé d'idempotence par mesure, garde-fous existants)
* et se journalise dans admin_action_logs. Logique pure testée par
* src/__tests__/j2c/.
*/
var SUSPENSION_DURATIONS = [
	{
		value: 7,
		label: "7 jours"
	},
	{
		value: 15,
		label: "15 jours"
	},
	{
		value: 30,
		label: "30 jours"
	},
	{
		value: 90,
		label: "90 jours"
	},
	{
		value: null,
		label: "Le temps de l'examen"
	}
];
var LONG_DASH = new RegExp(`[${String.fromCharCode(8211, 8212)}]`);
var MEASURE_LOG_ACTIONS = {
	notice: "moderation_notice",
	suspend: "suspend_account",
	terminate: "terminate_account"
};
/** Date de Paris au format AAAA-MM-JJ. */
function parisDay(d) {
	return new Intl.DateTimeFormat("en-CA", {
		timeZone: "Europe/Paris",
		year: "numeric",
		month: "2-digit",
		day: "2-digit"
	}).format(d);
}
function addDays(now, days) {
	return new Date(now.getTime() + days * 24 * 60 * 60 * 1e3);
}
/** Message d'erreur à afficher, ou null si la mesure peut partir. */
function validateAccountMeasure(i) {
	if (!i.userId) return "Membre introuvable.";
	if (!findModerationRule(i.ruleId)) return "Choisissez la règle appliquée.";
	const facts = i.facts.trim();
	if (!facts) return "Décrivez les faits en une phrase.";
	if (facts.length > 300) return `Les faits tiennent en 300 caractères au plus.`;
	if (LONG_DASH.test(facts)) return "Remplacez les tirets longs par une virgule ou deux-points.";
	if (i.mode === "notice") {
		if (!Number.isInteger(i.observationDays) || i.observationDays < 1 || i.observationDays > 60) return `Le délai d'observations va de 1 à 60 jours.`;
	}
	if (i.mode === "immediate" && !allowsImmediateEffect(i.ruleId)) return "L'effet immédiat demande un cas de l'article 11.4.";
	if (i.mode === "after_notice" && !i.priorNoticeAt) return "Aucun avertissement préalable n'est enregistré pour ce membre.";
	if (i.measure === "suspend" && i.mode !== "notice" && i.durationDays !== null) {
		if (!Number.isInteger(i.durationDays) || i.durationDays < 1 || i.durationDays > 365) return "La durée de suspension va de 1 à 365 jours.";
	}
	return null;
}
/** Données du gabarit moderation-decision, à partir des seuls choix de l'équipe. */
function accountMeasureEmailData(i, now) {
	const rule = findModerationRule(i.ruleId);
	const base = {
		firstName: i.firstName?.trim() || void 0,
		action: i.measure,
		targetType: "profile",
		facts: i.facts.trim(),
		origin: i.origin,
		automated: i.automated,
		ruleStatement: rule?.statement
	};
	if (i.mode === "notice") return {
		...base,
		kind: "notice",
		observationDays: i.observationDays,
		observationUntil: parisDay(addDays(now, i.observationDays))
	};
	if (i.measure === "suspend") return {
		...base,
		kind: "decision",
		durationDays: i.durationDays,
		...i.durationDays ? { untilDate: parisDay(addDays(now, i.durationDays)) } : {},
		conservatory: i.mode === "immediate"
	};
	return {
		...base,
		kind: "decision"
	};
}
/** Écriture sur profiles, null pour un avertissement (aucun changement de compte). */
function accountMeasureProfileUpdate(i, adminId, now) {
	if (i.mode === "notice") return null;
	const reason = `${findModerationRule(i.ruleId)?.label ?? i.ruleId} : ${i.facts.trim()}`;
	return {
		account_status: i.measure === "suspend" ? "suspended" : "deleted",
		suspended_at: now.toISOString(),
		suspended_by: adminId,
		suspended_until: i.measure === "suspend" && i.durationDays ? addDays(now, i.durationDays).toISOString() : null,
		suspension_reason: reason
	};
}
function accountMeasureIdempotencyKey(i) {
	return `moderation-${i.mode === "notice" ? "notice" : i.measure}-${i.userId}-${i.measureId}`;
}
/** Adresse de référence résolue côté serveur : l'adresse du membre ne passe jamais par le navigateur. */
function memberEmailReference(userId) {
	return `user-${userId}@notification.guardiens.invalid`;
}
function emailOutcome(res) {
	if (res.error) return {
		sent: false,
		reason: res.error.message || "erreur d'envoi"
	};
	const d = res.data ?? {};
	if (d.error) return {
		sent: false,
		reason: String(d.error)
	};
	if (d.success === true) return { sent: true };
	return {
		sent: false,
		reason: String(d.reason ?? "refusé par la fonction d'envoi")
	};
}
async function executeAccountMeasure(client, i, adminId, now = /* @__PURE__ */ new Date()) {
	const invalid = validateAccountMeasure(i);
	if (invalid) return {
		ok: false,
		error: invalid,
		applied: false,
		email: {
			sent: false,
			reason: "non envoyé"
		}
	};
	const update = accountMeasureProfileUpdate(i, adminId, now);
	if (update) {
		const { error } = await client.from("profiles").update(update).eq("id", i.userId);
		if (error) return {
			ok: false,
			error: `Mesure non appliquée : ${error.message}`,
			applied: false,
			email: {
				sent: false,
				reason: "non envoyé"
			}
		};
		await client.from("profile_moderation").upsert({
			profile_id: i.userId,
			suspension_reason: update.suspension_reason
		}, { onConflict: "profile_id" });
	}
	let email;
	try {
		email = emailOutcome(await client.functions.invoke("send-transactional-email", { body: {
			templateName: "moderation-decision",
			recipientEmail: memberEmailReference(i.userId),
			idempotencyKey: accountMeasureIdempotencyKey(i),
			templateData: accountMeasureEmailData(i, now)
		} }));
	} catch (e) {
		email = {
			sent: false,
			reason: e instanceof Error ? e.message : "erreur d'envoi"
		};
	}
	const rule = findModerationRule(i.ruleId);
	await client.from("admin_action_logs").insert({
		admin_id: adminId,
		action: MEASURE_LOG_ACTIONS[i.mode === "notice" ? "notice" : i.measure],
		target_type: "profile",
		target_id: i.userId,
		note: i.facts.trim(),
		metadata: {
			measure: i.measure,
			mode: i.mode,
			rule_id: rule?.id ?? null,
			origin: i.origin,
			automated: i.automated,
			duration_days: i.measure === "suspend" && i.mode !== "notice" ? i.durationDays : null,
			observation_days: i.mode === "notice" ? i.observationDays : null,
			measure_id: i.measureId,
			email_sent: email.sent,
			email_reason: email.sent ? null : email.reason
		}
	});
	return {
		ok: true,
		applied: !!update,
		email
	};
}
/** Dernier avertissement envoyé au membre (procédure de l'article 11.3). */
async function fetchLastMeasureNotice(client, userId) {
	try {
		const { data, error } = await client.from("admin_action_logs").select("created_at").eq("target_id", userId).eq("action", MEASURE_LOG_ACTIONS.notice).order("created_at", { ascending: false }).limit(1);
		if (error || !Array.isArray(data) || data.length === 0) return null;
		return typeof data[0]?.created_at === "string" ? data[0].created_at : null;
	} catch {
		return null;
	}
}
var TITLES = {
	suspend: "Suspendre le compte",
	terminate: "Résilier le compte"
};
function newMeasureId() {
	try {
		return crypto.randomUUID();
	} catch {
		return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
	}
}
function frenchDay(iso) {
	const d = new Date(iso);
	return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("fr-FR", { timeZone: "Europe/Paris" });
}
var AccountMeasureDialog = ({ target, measure, origin = "initiative", automated = "none", defaultDurationDays = 7, factsHint, onClose, onDone }) => {
	const open = !!target;
	const [ruleId, setRuleId] = (0, import_react.useState)("");
	const [facts, setFacts] = (0, import_react.useState)("");
	const [durationDays, setDurationDays] = (0, import_react.useState)(defaultDurationDays);
	const [mode, setMode] = (0, import_react.useState)("notice");
	const [observationDays, setObservationDays] = (0, import_react.useState)(7);
	const [priorNoticeAt, setPriorNoticeAt] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const measureIdRef = (0, import_react.useRef)("");
	(0, import_react.useEffect)(() => {
		if (!target) return;
		measureIdRef.current = newMeasureId();
		setRuleId("");
		setFacts("");
		setDurationDays(defaultDurationDays);
		setMode("notice");
		setObservationDays(7);
		setPriorNoticeAt(null);
		let alive = true;
		fetchLastMeasureNotice(supabase, target.userId).then((at) => {
			if (alive) setPriorNoticeAt(at);
		});
		return () => {
			alive = false;
		};
	}, [target?.userId, defaultDurationDays]);
	const immediateAllowed = allowsImmediateEffect(ruleId);
	(0, import_react.useEffect)(() => {
		if (mode === "immediate" && ruleId && !immediateAllowed) setMode("notice");
	}, [
		ruleId,
		immediateAllowed,
		mode
	]);
	if (!target) return null;
	const input = {
		measureId: measureIdRef.current,
		userId: target.userId,
		firstName: target.firstName ?? null,
		measure,
		mode,
		ruleId,
		facts,
		durationDays: measure === "suspend" ? durationDays : null,
		observationDays,
		origin,
		automated,
		priorNoticeAt
	};
	const invalid = validateAccountMeasure(input);
	const confirmLabel = mode === "notice" ? "Envoyer l'avertissement" : measure === "suspend" ? "Suspendre et notifier" : "Résilier et notifier";
	const submit = async () => {
		if (busy || invalid) return;
		setBusy(true);
		try {
			const { data: userData } = await supabase.auth.getUser();
			const adminId = userData.user?.id;
			if (!adminId) {
				toast.error("Session admin introuvable.");
				return;
			}
			const result = await executeAccountMeasure(supabase, input, adminId);
			if (!result.ok) {
				toast.error(result.error ?? "Mesure non appliquée.");
				return;
			}
			const done = mode === "notice" ? "Avertissement enregistré" : measure === "suspend" ? "Compte suspendu" : "Compte résilié";
			if (result.email.sent) toast.success(`${done}, email envoyé au membre.`);
			else toast.warning(`${done}, email non parti (${result.email.reason}). Prévenez le membre par écrit.`);
			onDone?.(result, input);
			onClose();
		} finally {
			setBusy(false);
		}
	};
	const radio = (value, label, enabled, hint) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: `flex items-start gap-2 text-sm ${enabled ? "" : "opacity-50"}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			type: "radio",
			name: "measure-mode",
			value,
			checked: mode === value,
			disabled: !enabled || busy,
			onChange: () => setMode(value),
			className: "mt-1"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "font-medium",
			children: label
		}), hint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "block text-xs text-muted-foreground",
			children: hint
		})] })]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange: (o) => !o && !busy && onClose(),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-h-[90vh] overflow-y-auto",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: TITLES[measure] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogDescription, { children: [
					"Membre : ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: target.userName }),
					". Le membre reçoit un email motivé (CGU 14.5)."
				] })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "measure-rule",
								className: "text-sm font-medium",
								children: "Règle appliquée"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModerationRuleSelect, {
								id: "measure-rule",
								value: ruleId,
								onChange: setRuleId,
								disabled: busy
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									htmlFor: "measure-facts",
									className: "text-sm font-medium",
									children: "Faits retenus, en une phrase"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
									id: "measure-facts",
									value: facts,
									onChange: (e) => setFacts(e.target.value),
									rows: 2,
									maxLength: 300,
									disabled: busy,
									placeholder: "Par exemple : une somme a été demandée à un gardien pour la garde du 12/10/2026."
								}),
								factsHint && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted-foreground",
									children: ["Signal : ", factsHint]
								})
							]
						}),
						measure === "suspend" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "measure-duration",
								className: "text-sm font-medium",
								children: "Durée de la suspension"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								id: "measure-duration",
								value: durationDays === null ? "review" : String(durationDays),
								disabled: busy,
								onChange: (e) => setDurationDays(e.target.value === "review" ? null : Number(e.target.value)),
								className: "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm",
								children: SUSPENSION_DURATIONS.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: d.value === null ? "review" : String(d.value),
									children: d.label
								}, d.label))
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
							className: "space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
									className: "text-sm font-medium mb-1",
									children: "Mode"
								}),
								radio("notice", "Prévenir et demander ses observations", true, "Email d'avertissement avec délai, le compte reste actif (article 11.3)."),
								mode === "notice" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "pl-6 flex items-center gap-2 text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										htmlFor: "measure-observation-days",
										children: "Délai en jours"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										id: "measure-observation-days",
										type: "number",
										min: 1,
										max: 60,
										value: observationDays,
										disabled: busy,
										onChange: (e) => setObservationDays(Number(e.target.value)),
										className: "h-9 w-20 rounded-md border border-input bg-background px-2"
									})]
								}),
								radio("immediate", "Effet immédiat (cas de l'article 11.4)", immediateAllowed, immediateAllowed ? "La mesure s'applique tout de suite, puis l'email de décision part. Le membre présente ses observations." : "Choisissez un cas de l'article 11.4 pour l'activer."),
								radio("after_notice", "Décider après le délai d'observations", !!priorNoticeAt, priorNoticeAt ? `Avertissement envoyé le ${frenchDay(priorNoticeAt)}.` : "Disponible après un avertissement envoyé à ce membre.")
							]
						}),
						invalid && (ruleId || facts) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-destructive",
							children: invalid
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					onClick: onClose,
					disabled: busy,
					children: "Annuler"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: mode === "notice" ? "default" : "destructive",
					onClick: () => {
						submit();
					},
					disabled: busy || !!invalid,
					children: busy ? "En cours…" : confirmLabel
				})] })
			]
		})
	});
};
//#endregion
export { AccountMeasureDialog as t };
