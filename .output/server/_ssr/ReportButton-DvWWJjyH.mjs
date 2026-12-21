import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as Flag } from "../_libs/lucide-react67.mjs";
import { t as ThumbsUp } from "../_libs/lucide-react151.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-BQ_bUnUG.mjs";
import { n as publicFirstName } from "./displayName-Cn8PBXP8.mjs";
import { a as stringType, i as objectType } from "../_libs/zod.mjs";
import { t as QUESTIONS_COPY } from "./communityQuestions-GEZifxwu.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ReportButton-DvWWJjyH.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var HelpfulButton = ({ answerId, initialCount }) => {
	const { user } = useAuth();
	const [count, setCount] = (0, import_react.useState)(initialCount);
	const [voted, setVoted] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		let cancelled = false;
		supabase.from("community_answer_votes").select("id").eq("answer_id", answerId).eq("user_id", user.id).maybeSingle().then(({ data }) => {
			if (!cancelled) setVoted(!!data);
		});
		return () => {
			cancelled = true;
		};
	}, [answerId, user]);
	const toggle = async () => {
		if (!user) {
			toast.error("Connectez-vous pour voter.");
			return;
		}
		if (busy) return;
		setBusy(true);
		if (voted) {
			const { error } = await supabase.from("community_answer_votes").delete().eq("answer_id", answerId).eq("user_id", user.id);
			if (!error) {
				setVoted(false);
				setCount((c) => Math.max(c - 1, 0));
			}
		} else {
			const { error } = await supabase.from("community_answer_votes").insert({
				answer_id: answerId,
				user_id: user.id
			});
			if (!error) {
				setVoted(true);
				setCount((c) => c + 1);
				trackEvent("answer_helpful_click", { metadata: { answer_id: answerId } });
			}
		}
		setBusy(false);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick: toggle,
		disabled: busy,
		className: cn("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition-colors", voted ? "bg-primary text-primary-foreground border-primary" : "bg-card text-foreground/70 border-border hover:bg-accent"),
		"aria-pressed": voted,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThumbsUp, { className: "h-3.5 w-3.5" }), count]
	});
};
var schema = objectType({ body: stringType().trim().min(10, "10 caractères minimum").max(4e3, "4000 caractères maximum") });
var AnswerComposer = ({ questionId, parentAnswerId = null, isFirstAnswer, onPosted, placeholder }) => {
	const { user } = useAuth();
	const [body, setBody] = (0, import_react.useState)("");
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const submit = async () => {
		if (!user) {
			toast.error("Connectez-vous pour répondre.");
			return;
		}
		const parsed = schema.safeParse({ body });
		if (!parsed.success) {
			toast.error(parsed.error.issues[0].message);
			return;
		}
		setSubmitting(true);
		const { error } = await supabase.from("community_answers").insert({
			question_id: questionId,
			author_id: user.id,
			parent_answer_id: parentAnswerId,
			body: parsed.data.body
		});
		setSubmitting(false);
		if (error) {
			const hint = error?.hint || "";
			const msg = String(error.message || "");
			if (hint === "account_not_active" || msg.includes("account_not_active")) {
				toast.error("Compte non actif. Contactez le support pour rétablir l'accès à l'entraide.");
				return;
			}
			toast.error("Impossible de publier votre réponse.");
			return;
		}
		setBody("");
		trackEvent("answer_submit", { metadata: {
			question_id: questionId,
			is_first_answer: !!isFirstAnswer,
			is_reply: !!parentAnswerId
		} });
		toast.success("Réponse publiée.");
		onPosted?.();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
			value: body,
			onChange: (e) => setBody(e.target.value),
			placeholder: placeholder ?? "Partagez votre retour, votre expérience ou un conseil.",
			rows: 4,
			maxLength: 4e3
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "text-xs text-foreground/55",
				children: [body.length, "/4000"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				onClick: submit,
				disabled: submitting || body.trim().length < 10,
				children: submitting ? "Publication…" : "Publier ma réponse"
			})]
		})]
	});
};
var useQuestionDetail = (questionId, options = {}) => {
	const live = options.live !== false;
	const [question, setQuestion] = (0, import_react.useState)(null);
	const [answers, setAnswers] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [error, setError] = (0, import_react.useState)(null);
	const load = (0, import_react.useCallback)(async () => {
		if (!questionId) return;
		setLoading(true);
		setError(null);
		const [qRes, aRes] = await Promise.all([supabase.from("community_questions").select("id, author_id, category, title, body, city, status, answers_count, helpful_count, accepted_answer_id, is_pinned, created_at").eq("id", questionId).maybeSingle(), supabase.from("community_answers").select("id, question_id, author_id, parent_answer_id, body, helpful_count, is_author_pick, created_at").eq("question_id", questionId).eq("is_hidden", false).order("is_author_pick", { ascending: false }).order("helpful_count", { ascending: false }).order("created_at", { ascending: true })]);
		if (qRes.error) setError(qRes.error.message);
		setQuestion(qRes.data || null);
		const rows = aRes.data || [];
		const authorIds = Array.from(new Set(rows.map((r) => r.author_id)));
		if (authorIds.length > 0) {
			const { data: profiles } = await supabase.from("public_profiles").select("id, first_name, avatar_url").in("id", authorIds);
			const byId = new Map((profiles || []).map((p) => [p.id, p]));
			setAnswers(rows.map((r) => ({
				...r,
				author_name: publicFirstName(byId.get(r.author_id)?.first_name) || null,
				author_avatar: byId.get(r.author_id)?.avatar_url ?? null
			})));
		} else setAnswers(rows);
		setLoading(false);
	}, [questionId]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	(0, import_react.useEffect)(() => {
		if (!questionId || !live) return;
		const channel = supabase.channel(`community_answers_${questionId}`).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "community_answers",
			filter: `question_id=eq.${questionId}`
		}, () => {
			load();
		}).subscribe();
		return () => {
			supabase.removeChannel(channel);
		};
	}, [
		questionId,
		load,
		live
	]);
	return {
		question,
		answers,
		loading,
		error,
		reload: load
	};
};
var COMMUNITY_CATEGORIES = [
	{
		key: "animaux",
		label: "Animaux",
		hint: "Comportement, santé, garde"
	},
	{
		key: "jardin",
		label: "Jardin",
		hint: "Plantes, potager, arrosage"
	},
	{
		key: "maison",
		label: "Maison",
		hint: "Bricolage, entretien"
	},
	{
		key: "garde",
		label: "Garde de maison",
		hint: "Vie pratique entre gardiens et propriétaires"
	},
	{
		key: "autre",
		label: "Autre",
		hint: "Tout le reste"
	}
];
var CATEGORY_LABEL = COMMUNITY_CATEGORIES.reduce((acc, c) => ({
	...acc,
	[c.key]: c.label
}), {});
/** Libellé sûr pour une valeur venue de la base, y compris inconnue. */
function questionCategoryLabel(value) {
	if (!value) return "Autre";
	return CATEGORY_LABEL[value] || "Autre";
}
/**
* Lot QDC1 (08/12/2026) : « Signaler » une question ou une réponse.
* report_community_item compte un signalement par membre ; au troisième,
* le déclencheur existant masque le contenu (is_hidden) en attendant l'équipe.
* Rien à signaler sur son propre contenu : le bouton ne s'affiche pas.
*/
var ReportButton = ({ itemType, itemId, authorId }) => {
	const { user } = useAuth();
	const [open, setOpen] = (0, import_react.useState)(false);
	const [reason, setReason] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	if (!user || user.id === authorId) return null;
	const send = async () => {
		setBusy(true);
		const { data, error } = await supabase.rpc("report_community_item", {
			p_type: itemType,
			p_id: itemId,
			p_reason: reason.trim() || null
		});
		setBusy(false);
		if (error) {
			toast.error("Envoi interrompu. Réessayez dans un instant.");
			return;
		}
		const already = Boolean(data?.already);
		trackEvent("community_report", { metadata: {
			item_type: itemType,
			item_id: itemId,
			already
		} });
		toast.success(already ? QUESTIONS_COPY.reportAlready : QUESTIONS_COPY.reportDone);
		setOpen(false);
		setReason("");
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick: () => setOpen(true),
		className: "inline-flex min-h-11 items-center gap-1.5 px-1 text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
		"data-testid": `report-${itemType}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flag, {
			"aria-hidden": "true",
			className: "h-4 w-4"
		}), QUESTIONS_COPY.report]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
		open,
		onOpenChange: setOpen,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: QUESTIONS_COPY.reportTitle }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, { children: QUESTIONS_COPY.reportText })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-1.5 text-sm font-medium text-foreground",
				children: [QUESTIONS_COPY.reportReasonLabel, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
					value: reason,
					onChange: (e) => setReason(e.target.value),
					maxLength: 300,
					rows: 3
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, {
				disabled: busy,
				children: "Annuler"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				onClick: send,
				disabled: busy,
				"data-testid": "report-confirm",
				children: QUESTIONS_COPY.reportConfirm
			})] })
		] })
	})] });
};
//#endregion
export { questionCategoryLabel as a, ReportButton as i, COMMUNITY_CATEGORIES as n, useQuestionDetail as o, HelpfulButton as r, AnswerComposer as t };
