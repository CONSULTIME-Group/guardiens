import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { o as useNavigate$1, s as useParams$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as PageBreadcrumb } from "./PageBreadcrumb-C5YFlIe1.mjs";
import { n as AvatarFallback, r as AvatarImage, t as Avatar } from "./avatar-CNkpB1gL.mjs";
import { c as questionNoindex, n as QUESTIONS_PATH, o as questionDescription } from "./communityQuestions-GEZifxwu.mjs";
import { a as questionCategoryLabel, i as ReportButton, o as useQuestionDetail, r as HelpfulButton, t as AnswerComposer } from "./ReportButton-DvWWJjyH.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/QuestionDetail-DeZhifDF.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var formatRelative = (iso) => {
	const diff = Date.now() - new Date(iso).getTime();
	const m = Math.floor(diff / 6e4);
	if (m < 1) return "à l'instant";
	if (m < 60) return `il y a ${m} min`;
	const h = Math.floor(m / 60);
	if (h < 24) return `il y a ${h} h`;
	return `il y a ${Math.floor(h / 24)} j`;
};
var AnswerThread = ({ answers, questionId, onPosted }) => {
	const [replyingTo, setReplyingTo] = (0, import_react.useState)(null);
	const { roots, repliesByParent } = (0, import_react.useMemo)(() => {
		const roots = [];
		const byParent = /* @__PURE__ */ new Map();
		for (const a of answers) if (a.parent_answer_id) {
			const arr = byParent.get(a.parent_answer_id) ?? [];
			arr.push(a);
			byParent.set(a.parent_answer_id, arr);
		} else roots.push(a);
		return {
			roots,
			repliesByParent: byParent
		};
	}, [answers]);
	if (answers.length === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-foreground/60 italic",
		children: "Pas encore de réponse. Soyez la première personne à partager votre expérience."
	});
	const renderAnswer = (a, depth = 0) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: depth === 0 ? "" : "ml-4 sm:ml-8 mt-3 border-l-2 border-border pl-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "p-3 rounded-xl bg-card border border-border",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 mb-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Avatar, {
							className: "h-7 w-7",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, { src: a.author_avatar ?? void 0 }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarFallback, { children: (a.author_name ?? "?").slice(0, 1).toUpperCase() })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: `/gardiens/${a.author_id}`,
							className: "text-sm font-semibold hover:underline",
							children: a.author_name ?? "Membre"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-xs text-foreground/50",
							children: ["· ", formatRelative(a.created_at)]
						}),
						a.is_author_pick && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 ml-auto",
							children: "Choisi par l'auteur"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-foreground/85 whitespace-pre-line leading-relaxed",
					children: a.body
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 mt-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HelpfulButton, {
						answerId: a.id,
						initialCount: a.helpful_count
					}), depth === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						size: "sm",
						className: "h-7 px-2 text-xs",
						onClick: () => setReplyingTo(replyingTo === a.id ? null : a.id),
						children: replyingTo === a.id ? "Annuler" : "Répondre"
					})]
				}),
				replyingTo === a.id && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnswerComposer, {
						questionId,
						parentAnswerId: a.id,
						onPosted: () => {
							setReplyingTo(null);
							onPosted?.();
						},
						placeholder: "Répondez à ce message…"
					})
				})
			]
		}), (repliesByParent.get(a.id) ?? []).map((r) => renderAnswer(r, depth + 1))]
	}, a.id);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "space-y-3",
		children: roots.map((a) => renderAnswer(a, 0))
	});
};
var SITE_URL = "https://guardiens.fr";
var QuestionDetail = () => {
	const { id } = useParams$1();
	const { user } = useAuth();
	const navigate = useNavigate$1();
	const { question, answers, loading, reload } = useQuestionDetail(id);
	(0, import_react.useEffect)(() => {
		if (id) trackEvent("question_view", { metadata: { id } });
	}, [id]);
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen bg-background",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-3xl mx-auto px-4 sm:px-6 py-8",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-8 w-2/3 bg-muted/40 rounded animate-pulse mb-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-40 bg-muted/40 rounded-xl animate-pulse" })]
		})
	});
	if (!question) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen bg-background flex items-center justify-center px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "text-center",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-heading text-lg mb-4",
				children: "Question introuvable."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: QUESTIONS_PATH,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					children: "Voir les questions du coin"
				})
			})]
		})
	});
	const url = `${SITE_URL}/questions/${question.id}`;
	const qaPageSchema = {
		"@context": "https://schema.org",
		"@type": "QAPage",
		mainEntity: {
			"@type": "Question",
			name: question.title,
			text: question.body.trim() || question.title,
			answerCount: question.answers_count,
			dateCreated: question.created_at,
			...answers.length > 0 && { suggestedAnswer: answers.slice(0, 5).map((a) => ({
				"@type": "Answer",
				text: a.body,
				upvoteCount: a.helpful_count,
				dateCreated: a.created_at,
				url: `${url}#answer-${a.id}`
			})) },
			...question.accepted_answer_id && answers.find((a) => a.id === question.accepted_answer_id) && { acceptedAnswer: {
				"@type": "Answer",
				text: answers.find((a) => a.id === question.accepted_answer_id).body
			} }
		}
	};
	const markResolved = async () => {
		if (!user || user.id !== question.author_id) return;
		const { error } = await supabase.from("community_questions").update({ status: "resolved" }).eq("id", question.id);
		if (error) {
			toast.error("Action impossible.");
			return;
		}
		trackEvent("question_mark_resolved", { metadata: {
			id: question.id,
			answers_count: question.answers_count
		} });
		toast.success("Question marquée comme résolue.");
		reload();
	};
	const isAuthor = user?.id === question.author_id;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
			title: `${question.title.slice(0, 60)}, Questions & conseils`,
			description: questionDescription(question),
			path: `/questions/${question.id}`,
			noindex: questionNoindex(answers.length)
		}),
		answers.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", {
			type: "application/ld+json",
			children: JSON.stringify(qaPageSchema)
		}) }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-h-screen bg-background",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageBreadcrumb, { items: [
				{
					label: "Entraide & sorties",
					href: "/petites-missions"
				},
				{
					label: "Questions",
					href: QUESTIONS_PATH
				},
				{ label: question.title.slice(0, 40) + (question.title.length > 40 ? "…" : "") }
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "max-w-3xl mx-auto px-4 sm:px-6 py-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 mb-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary",
								children: questionCategoryLabel(question.category)
							}),
							question.status === "resolved" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700",
								children: "Résolu"
							}),
							question.city && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-foreground/55",
								children: question.city
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-heading text-2xl sm:text-3xl font-bold text-foreground",
						children: question.title
					}),
					question.body.trim() && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-foreground/85 mt-4 whitespace-pre-line leading-relaxed",
						children: question.body
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportButton, {
							itemType: "question",
							itemId: question.id,
							authorId: question.author_id
						})
					}),
					isAuthor && question.status === "open" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							size: "sm",
							onClick: markResolved,
							children: "Marquer comme résolue"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-10",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "font-heading text-xl font-semibold mb-4",
							children: [
								answers.length,
								" réponse",
								answers.length > 1 ? "s" : ""
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnswerThread, {
							answers,
							questionId: question.id,
							onPosted: reload
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-8 pt-6 border-t border-border",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-heading text-lg font-semibold mb-3",
							children: "Votre réponse"
						}), user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnswerComposer, {
							questionId: question.id,
							isFirstAnswer: answers.length === 0,
							onPosted: reload
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-4 rounded-xl bg-accent/40 border border-border",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-foreground/80 mb-3",
								children: "Connectez-vous pour répondre."
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								onClick: () => navigate(`/login?redirect=/questions/${question.id}`),
								children: "Se connecter"
							})]
						})]
					})
				]
			})]
		})
	] });
};
//#endregion
export { QuestionDetail as default };
