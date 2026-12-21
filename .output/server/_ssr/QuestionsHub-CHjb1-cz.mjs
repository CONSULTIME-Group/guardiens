import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { c as useSearchParams, o as useNavigate$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { r as isLookOn } from "./lookPreview-BVTqDLEb.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { h as useMyProfile, m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as ChevronDown } from "../_libs/lucide-react32.mjs";
import { t as Search } from "../_libs/lucide-react133.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as Skeleton } from "./skeleton-DiZLvPFt.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { t as PageBreadcrumb } from "./PageBreadcrumb-C5YFlIe1.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { a as DialogHeader, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { t as useIsMobile } from "./use-mobile-BHjt32rF.mjs";
import { t as LookMaybeFold } from "./LookMaybeFold-DVFgf43M.mjs";
import { a as DrawerHeader, i as DrawerDescription, o as DrawerTitle, r as DrawerContent, t as Drawer$1 } from "./drawer-Cpm_usuH.mjs";
import { a as isSearchActive, d as searchResultLine, i as askIdentityLine, l as questionsHubNoindex, n as QUESTIONS_PATH, r as QUESTION_BODY_MAX, s as questionMeta, t as QUESTIONS_COPY, u as searchAskTitle } from "./communityQuestions-GEZifxwu.mjs";
import { a as HubBody, n as HUB_SHELL, o as HubHeader, r as HUB_TABS, t as EntraideSortiesTabs } from "./EntraideSortiesTabs-BPf1jKjr.mjs";
import { a as questionCategoryLabel, i as ReportButton, n as COMMUNITY_CATEGORIES, o as useQuestionDetail, r as HelpfulButton, t as AnswerComposer } from "./ReportButton-DvWWJjyH.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/QuestionsHub-CHjb1-cz.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot QDC1 (08/12/2026) : une question repliée par ligne. Le titre et une ligne
* de repères ; ouverte, ses précisions, les réponses (la plus utile en tête),
* « Utile », « Signaler » et la réponse à écrire.
*/
var QuestionAccordionItem = ({ question, open, onToggle, onChanged }) => {
	const ref = (0, import_react.useRef)(null);
	const panelId = `question-panel-${question.id}`;
	const meta = questionMeta(question, questionCategoryLabel(question.category));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		ref,
		className: "scroll-mt-24 rounded-2xl border border-border bg-card",
		"data-testid": "question-item",
		"data-open": open ? "true" : "false",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
			className: "m-0",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: onToggle,
				"aria-expanded": open,
				"aria-controls": panelId,
				className: "flex min-h-[64px] w-full items-start justify-between gap-3 rounded-2xl px-4 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-5",
				"data-testid": "question-toggle",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "flex min-w-0 flex-col gap-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-body text-[16px] font-semibold leading-snug text-foreground",
						children: question.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `text-sm ${question.answers_count > 0 ? "text-muted-foreground" : "text-primary"}`,
						children: meta
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
					"aria-hidden": "true",
					className: `mt-1 h-5 w-5 shrink-0 text-muted-foreground transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`
				})]
			})
		}), open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionPanel, {
			id: panelId,
			question,
			anchor: ref,
			onChanged
		})]
	});
};
var QuestionPanel = ({ id, question, anchor, onChanged }) => {
	const { user } = useAuth();
	const { answers, loading, reload } = useQuestionDetail(question.id, { live: !!user });
	const topLevel = answers.filter((a) => !a.parent_answer_id);
	const bestId = topLevel.length > 1 && topLevel[0].helpful_count > 0 ? topLevel[0].id : null;
	(0, import_react.useEffect)(() => {
		anchor.current?.scrollIntoView?.({ block: "nearest" });
	}, [anchor]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		id,
		className: "flex flex-col gap-4 border-t border-border px-4 pb-4 pt-3 sm:px-5",
		"data-testid": "question-panel",
		children: [
			question.body.trim() && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "whitespace-pre-line text-[15px] leading-relaxed text-foreground",
				children: question.body
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-x-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportButton, {
					itemType: "question",
					itemId: question.id,
					authorId: question.author_id
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: `/questions/${question.id}`,
					className: "inline-flex min-h-11 items-center text-sm text-muted-foreground underline underline-offset-4",
					children: QUESTIONS_COPY.openAlone
				})]
			}),
			loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "h-16 animate-pulse rounded-xl bg-muted/50",
				"aria-busy": "true"
			}) : topLevel.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "flex flex-col gap-3",
				"data-testid": "question-answers",
				children: topLevel.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					id: `answer-${a.id}`,
					className: "rounded-xl bg-muted/40 px-3.5 py-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-semibold text-foreground",
								children: a.author_name || "Un membre"
							}), a.id === bestId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary",
								"data-testid": "answer-most-useful",
								children: QUESTIONS_COPY.mostUseful
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1.5 whitespace-pre-line text-[15px] leading-relaxed text-foreground",
							children: a.body
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-1 flex flex-wrap items-center gap-x-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HelpfulButton, {
								answerId: a.id,
								initialCount: a.helpful_count
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportButton, {
								itemType: "answer",
								itemId: a.id,
								authorId: a.author_id
							})]
						})
					]
				}, a.id))
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm font-semibold text-primary",
				children: QUESTIONS_COPY.firstAnswer
			}),
			user ? user.id !== question.author_id && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnswerComposer, {
				questionId: question.id,
				isFirstAnswer: topLevel.length === 0,
				placeholder: "Votre réponse, votre expérience, un conseil.",
				onPosted: () => {
					trackEvent("answer_posted", { metadata: {
						question_id: question.id,
						is_first_answer: topLevel.length === 0,
						source: "questions_hub"
					} });
					reload();
					onChanged();
				}
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				variant: "outline",
				className: "h-11 self-start rounded-xl",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: `/login?redirect=${encodeURIComponent(`/questions?ouvrir=${question.id}`)}`,
					children: QUESTIONS_COPY.loginToAnswer
				})
			})
		]
	});
};
/**
* Lot QDC1 (08/12/2026) : poser une question en une feuille.
* Une ligne de question (120 signes), des précisions facultatives, un sujet.
* La ville et le point se remplissent en base depuis le profil
* (community_questions_fill_place) : rien à saisir ici.
* Feuille du bas au téléphone, fenêtre à l'ordinateur.
*/
var AskQuestionSheet = ({ open, onOpenChange, initialTitle = "", onPosted }) => {
	const { user } = useAuth();
	const { data: profile } = useMyProfile(user?.id);
	const isMobile = useIsMobile();
	const [title, setTitle] = (0, import_react.useState)(initialTitle);
	const [body, setBody] = (0, import_react.useState)("");
	const [category, setCategory] = (0, import_react.useState)("autre");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [seeded, setSeeded] = (0, import_react.useState)(initialTitle);
	if (seeded !== initialTitle) {
		setSeeded(initialTitle);
		setTitle(initialTitle);
	}
	const city = profile?.city ?? null;
	const ready = title.trim().length >= 5;
	const submit = async () => {
		if (!user || !ready) return;
		setBusy(true);
		const { data, error } = await supabase.from("community_questions").insert({
			author_id: user.id,
			category,
			title: title.trim().slice(0, 120),
			body: body.trim()
		}).select("id").single();
		setBusy(false);
		if (error || !data) {
			const hint = String(error?.hint ?? "");
			toast.error(hint === "account_not_active" ? "Compte non actif. Écrivez-nous depuis la page Contact pour retrouver l'accès." : "Envoi interrompu. Réessayez dans un instant.");
			return;
		}
		trackEvent("question_posted", { metadata: {
			question_id: data.id,
			category,
			with_details: body.trim().length > 0
		} });
		toast.success(QUESTIONS_COPY.published);
		setTitle("");
		setBody("");
		setCategory("autre");
		onOpenChange(false);
		onPosted(data.id);
	};
	const form = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "flex flex-col gap-4",
		onSubmit: (e) => {
			e.preventDefault();
			submit();
		},
		"data-testid": "ask-question-form",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-1.5 text-sm font-semibold text-foreground",
				children: [
					QUESTIONS_COPY.questionLabel,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						value: title,
						onChange: (e) => setTitle(e.target.value),
						maxLength: 120,
						placeholder: QUESTIONS_COPY.questionPlaceholder,
						className: "h-12 text-base font-normal",
						autoFocus: true,
						"data-testid": "ask-question-title"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "self-end text-xs font-normal text-muted-foreground",
						children: [
							title.length,
							"/",
							120
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-1.5 text-sm font-semibold text-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
					QUESTIONS_COPY.detailsLabel,
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-normal text-muted-foreground",
						children: QUESTIONS_COPY.detailsHint
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
					value: body,
					onChange: (e) => setBody(e.target.value),
					maxLength: QUESTION_BODY_MAX,
					rows: 3,
					className: "text-base font-normal",
					"data-testid": "ask-question-body"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
				className: "flex flex-col gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
					className: "mb-2 text-sm font-semibold text-foreground",
					children: QUESTIONS_COPY.subjectLegend
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-2",
					children: COMMUNITY_CATEGORIES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-pressed": category === c.key,
						onClick: () => setCategory(c.key),
						className: `h-11 rounded-full border px-3.5 text-sm ${category === c.key ? "border-primary bg-primary/10 font-semibold text-primary" : "border-input bg-card font-medium text-foreground"}`,
						children: c.label
					}, c.key))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				"data-testid": "ask-question-identity",
				children: askIdentityLine(city)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "submit",
				size: "lg",
				className: "h-12 rounded-2xl text-base",
				disabled: busy || !ready,
				"data-testid": "ask-question-submit",
				children: busy ? "Publication…" : QUESTIONS_COPY.publish
			})
		]
	});
	if (isMobile) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Drawer$1, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DrawerContent, {
			className: "max-h-[92dvh]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DrawerHeader, {
				className: "text-left",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DrawerTitle, {
					className: "font-heading text-xl",
					children: QUESTIONS_COPY.sheetTitle
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DrawerDescription, {
					className: "sr-only",
					children: QUESTIONS_COPY.introShort
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-y-auto px-4 pb-6",
				children: form
			})]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-w-lg",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
				className: "font-heading text-xl",
				children: QUESTIONS_COPY.sheetTitle
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
				className: "sr-only",
				children: QUESTIONS_COPY.introShort
			})] }), form]
		})
	});
};
var LIST_COLUMNS = "id, author_id, category, title, body, city, answers_count";
var SEARCH_DEBOUNCE_MS = 300;
/**
* Lot QDC1 (08/12/2026, maquette Claude Design « Questions du coin », GO de
* Jérémie) : quatrième onglet de « Entraide & sorties ». Une recherche, une
* liste de questions repliées, « Poser une question ».
* ?poser=1 ouvre la feuille ; ?ouvrir=<id> déplie cette question.
*/
var QuestionsHub = () => {
	const lookPhone = useIsMobile() && isLookOn();
	const { isAuthenticated } = useAuth();
	const navigate = useNavigate$1();
	const [params, setParams] = useSearchParams();
	const [items, setItems] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [failed, setFailed] = (0, import_react.useState)(false);
	const [term, setTerm] = (0, import_react.useState)("");
	const [results, setResults] = (0, import_react.useState)(null);
	const [searching, setSearching] = (0, import_react.useState)(false);
	const [searchFailed, setSearchFailed] = (0, import_react.useState)(false);
	const [openId, setOpenId] = (0, import_react.useState)(params.get("ouvrir"));
	const [askOpen, setAskOpen] = (0, import_react.useState)(false);
	const [askTitle, setAskTitle] = (0, import_react.useState)("");
	const [reloadKey, setReloadKey] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		setFailed(false);
		supabase.from("community_questions").select(LIST_COLUMNS).eq("is_hidden", false).order("is_pinned", { ascending: false }).order("created_at", { ascending: false }).limit(50).then(async ({ data, error }) => {
			if (cancelled) return;
			if (error) setFailed(true);
			let rows = data ?? [];
			const target = params.get("ouvrir");
			if (target && !rows.some((r) => r.id === target)) {
				const { data: one } = await supabase.from("community_questions").select(LIST_COLUMNS).eq("id", target).eq("is_hidden", false).maybeSingle();
				if (cancelled) return;
				if (one) rows = [one, ...rows];
			}
			setItems(rows);
			setLoading(false);
		});
		return () => {
			cancelled = true;
		};
	}, [reloadKey]);
	(0, import_react.useEffect)(() => {
		if (!isSearchActive(term)) {
			setResults(null);
			setSearching(false);
			return;
		}
		setSearching(true);
		let cancelled = false;
		const t = window.setTimeout(async () => {
			const q = term.trim();
			const { data, error } = await supabase.rpc("search_community_questions", {
				p_query: q,
				p_limit: 30
			});
			if (cancelled) return;
			const rows = error ? [] : data ?? [];
			setSearchFailed(Boolean(error));
			setResults(rows);
			setSearching(false);
			trackEvent("questions_search", { metadata: {
				query_length: q.length,
				results: rows.length
			} });
		}, SEARCH_DEBOUNCE_MS);
		return () => {
			cancelled = true;
			window.clearTimeout(t);
		};
	}, [term, reloadKey]);
	const openAsk = (title = "") => {
		if (!isAuthenticated) {
			navigate(`/login?redirect=${encodeURIComponent(`${QUESTIONS_PATH}?poser=1`)}`);
			return;
		}
		setAskTitle(title);
		setAskOpen(true);
	};
	(0, import_react.useEffect)(() => {
		if (params.get("poser") !== "1") return;
		const next = new URLSearchParams(params);
		next.delete("poser");
		setParams(next, { replace: true });
		openAsk();
	}, []);
	const toggle = (id) => {
		const opening = openId !== id;
		setOpenId(opening ? id : null);
		if (opening) trackEvent("question_expanded", { metadata: {
			question_id: id,
			from_search: results !== null
		} });
	};
	const shown = results ?? items;
	const noindex = (0, import_react.useMemo)(() => questionsHubNoindex(items), [items]);
	const searchActive = results !== null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `${HUB_SHELL} flex flex-col gap-4 pb-24`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
				title: "Questions du coin : animaux, jardin, maison, garde",
				description: "Posez votre question aux membres Guardiens près de chez vous : animaux, potager, maison, garde. Les réponses utiles remontent en tête. Guardiens est gratuit.",
				path: QUESTIONS_PATH,
				noindex: loading || noindex
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "hidden md:block",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageBreadcrumb, { items: [{
						label: "Entraide & sorties",
						href: "/petites-missions"
					}, { label: QUESTIONS_COPY.tab }] })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: HUB_TABS,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EntraideSortiesTabs, { active: "questions" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubHeader, {
					title: QUESTIONS_COPY.title,
					phrase: QUESTIONS_COPY.intro,
					phraseShort: QUESTIONS_COPY.introShort,
					actions: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "lg",
						className: "h-[52px] rounded-2xl text-base sm:h-12",
						onClick: () => openAsk(),
						"data-testid": "questions-ask",
						children: QUESTIONS_COPY.ask
					}),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "relative block w-full md:max-w-md",
						"data-testid": "questions-search",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "sr-only",
								children: QUESTIONS_COPY.searchLabel
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
								"aria-hidden": "true",
								className: "pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								type: "search",
								value: term,
								onChange: (e) => setTerm(e.target.value),
								placeholder: QUESTIONS_COPY.searchPlaceholder,
								className: "h-12 rounded-xl pl-10 text-base",
								"data-testid": "questions-search-input"
							})
						]
					})
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubBody, {
				after: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookMaybeFold, {
					on: lookPhone,
					id: "comment",
					title: QUESTIONS_COPY.howTitle,
					sub: "Vous posez, les membres qui savent répondent",
					last: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
						className: "rounded-2xl border border-border bg-card px-5 py-4",
						"data-testid": "questions-how",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-heading text-lg font-semibold text-foreground",
							children: QUESTIONS_COPY.howTitle
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
							className: "mt-3 flex flex-col gap-2 text-sm leading-relaxed text-foreground",
							children: QUESTIONS_COPY.how.map((line, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex gap-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary",
									children: i + 1
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: line })]
							}, i))
						})]
					})
				}),
				list: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "questions-liste",
							className: "scroll-mt-24 font-heading text-xl font-semibold text-foreground sm:text-2xl",
							"aria-live": "polite",
							children: searchActive ? searchFailed ? `Recherche : « ${term.trim()} »` : searchResultLine(shown.length, term) : QUESTIONS_COPY.recent
						}),
						(loading || searching) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-col gap-3",
							"aria-busy": "true",
							children: [
								0,
								1,
								2
							].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-[72px] w-full rounded-2xl" }, i))
						}),
						searchActive && searchFailed && !searching && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							role: "alert",
							className: "rounded-xl border border-border bg-card px-4 py-3 text-sm",
							children: QUESTIONS_COPY.searchFailed
						}),
						failed && !searchActive && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							role: "alert",
							className: "rounded-xl border border-border bg-card px-4 py-3 text-sm",
							children: "Lecture impossible pour le moment. Rechargez la page dans un instant."
						}),
						!loading && !searching && shown.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "flex flex-col gap-3",
							"data-testid": "questions-list",
							children: shown.map((q) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionAccordionItem, {
								question: q,
								open: openId === q.id,
								onToggle: () => toggle(q.id),
								onChanged: () => setReloadKey((k) => k + 1)
							}, q.id))
						}),
						!loading && !searching && searchActive && !searchFailed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "flex flex-col items-start gap-3 rounded-2xl bg-accent/30 px-5 py-5",
							"data-testid": "questions-search-ask",
							children: [shown.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-heading text-lg font-semibold text-foreground",
								children: searchAskTitle(term)
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: shown.length > 0 ? "outline" : "default",
								className: "h-11 rounded-xl",
								onClick: () => openAsk(term.trim()),
								children: QUESTIONS_COPY.ask
							})]
						}),
						!loading && !failed && !searchActive && items.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "flex flex-col items-start gap-3 rounded-2xl bg-accent/30 px-5 py-5",
							"data-testid": "questions-empty",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-heading text-lg font-semibold text-foreground",
								children: "La première question du coin, c'est la vôtre."
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								className: "h-11 rounded-xl",
								onClick: () => openAsk(),
								children: QUESTIONS_COPY.ask
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted-foreground",
							children: [
								"Un coup de main concret ? ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/petites-missions/creer",
									className: "font-semibold text-primary underline underline-offset-4",
									children: "Demandez-le dans l'entraide"
								}),
								"."
							]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AskQuestionSheet, {
				open: askOpen,
				onOpenChange: setAskOpen,
				initialTitle: askTitle,
				onPosted: (id) => {
					setTerm("");
					setOpenId(id);
					setReloadKey((k) => k + 1);
				}
			})
		]
	});
};
//#endregion
export { QuestionsHub as default };
