import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as CircleCheck } from "../_libs/lucide-react38.mjs";
import { t as CircleX } from "../_libs/lucide-react43.mjs";
import { t as Clock } from "../_libs/lucide-react46.mjs";
import { t as Inbox } from "../_libs/lucide-react90.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { t as Send } from "../_libs/lucide-react134.mjs";
import { t as Star } from "../_libs/lucide-react146.mjs";
import { t as ThumbsUp } from "../_libs/lucide-react151.mjs";
import { t as TriangleAlert } from "../_libs/lucide-react156.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { c as SelectValue, i as SelectItem, n as SelectContent, s as SelectTrigger, t as Select } from "./select-Cd8WiE0p.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-Bj_w_qst.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { t as avatarImageUrl } from "./storageImage-nyidlxFN.mjs";
import { t as StarRating } from "./StarRating-2SWAYTVT.mjs";
import { i as sortReviewsNewestFirst, t as attachSitPeriods } from "./reviewDates-PbEaHzIk.mjs";
import { t as ReviewDatesText } from "./ReviewDatesText-VOp72J4E.mjs";
import { t as hydrateReviewers } from "./hydrateReviewers-DNk49pWn.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/MesAvis-CFKfoxz6.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var CATEGORIES = [
	{
		value: "faux",
		label: "Avis manifestement faux"
	},
	{
		value: "diffamation",
		label: "Propos diffamatoires ou injurieux"
	},
	{
		value: "inapproprie",
		label: "Contenu inapproprié"
	},
	{
		value: "erreur_identite",
		label: "Erreur d'identité (ce n'est pas moi)"
	},
	{
		value: "autre",
		label: "Autre motif"
	}
];
var MIN_LENGTH = 30;
var MAX_LENGTH = 1e3;
var DisputeReviewDialog = ({ open, onOpenChange, reviewId, onSubmitted }) => {
	const [category, setCategory] = (0, import_react.useState)("");
	const [reason, setReason] = (0, import_react.useState)("");
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const handleSubmit = async () => {
		if (!category || reason.trim().length < MIN_LENGTH) return;
		setSubmitting(true);
		const { error } = await supabase.rpc("create_review_dispute", {
			p_review_id: reviewId,
			p_category: category,
			p_reason: reason.trim()
		});
		setSubmitting(false);
		if (error) {
			toast.error(error.message || "Une erreur est survenue.");
			return;
		}
		toast.success("Contestation envoyée. Notre équipe l'examine.");
		setCategory("");
		setReason("");
		onOpenChange(false);
		onSubmitted?.();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "sm:max-w-md",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-5 w-5 text-warning" }), "Contester cet avis"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Votre demande sera examinée par un administrateur. Si elle est acceptée, l'avis sera retiré. Délai : 30 jours après le dépôt de l'avis." })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4 py-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "text-sm font-medium mb-1.5 block",
							children: "Motif"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
							value: category,
							onValueChange: setCategory,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Choisir un motif…" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: CATEGORIES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: c.value,
								children: c.label
							}, c.value)) })]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-sm font-medium mb-1.5 block",
							children: ["Explication détaillée ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-muted-foreground font-normal",
								children: [
									"(",
									MIN_LENGTH,
									" caractères min.)"
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
								placeholder: "Expliquez précisément pourquoi cet avis devrait être retiré (faits, contexte, preuves disponibles)…",
								value: reason,
								onChange: (e) => setReason(e.target.value.slice(0, MAX_LENGTH)),
								rows: 5,
								className: "resize-none"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: `absolute bottom-2 right-3 text-xs ${reason.length < MIN_LENGTH ? "text-destructive" : "text-muted-foreground"}`,
								children: [
									reason.length,
									"/",
									MAX_LENGTH
								]
							})]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground bg-muted/50 rounded-md p-3",
							children: "ℹ️ Une contestation abusive ou répétée peut entraîner des sanctions sur votre compte."
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, {
					className: "gap-2 sm:gap-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						onClick: () => onOpenChange(false),
						disabled: submitting,
						children: "Annuler"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: handleSubmit,
						disabled: !category || reason.trim().length < MIN_LENGTH || submitting,
						children: [submitting && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-2 h-4 w-4 animate-spin" }), "Envoyer la contestation"]
					})]
				})
			]
		})
	});
};
var MesAvis = () => {
	const { user } = useAuth();
	const [received, setReceived] = (0, import_react.useState)([]);
	const [given, setGiven] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [disputes, setDisputes] = (0, import_react.useState)({});
	const loadAll = async () => {
		if (!user) return;
		setLoading(true);
		const [recRes, givRes, dispRes] = await Promise.all([
			supabase.from("reviews").select("*").eq("reviewee_id", user.id).eq("published", true).eq("moderation_status", "valide").order("created_at", { ascending: false }),
			supabase.from("reviews").select("*").eq("reviewer_id", user.id).order("created_at", { ascending: false }),
			supabase.from("review_disputes").select("review_id, status").eq("disputer_id", user.id)
		]);
		const recRows = sortReviewsNewestFirst(recRes.data || []);
		const givRows = sortReviewsNewestFirst(givRes.data || []);
		const sitReviewIds = Array.from(new Set([...recRows, ...givRows].filter((r) => r.sit_id).map((r) => r.id))).slice(0, 200);
		let periodRows = [];
		if (sitReviewIds.length > 0) {
			const { data: periods, error: periodsError } = await supabase.rpc("review_sit_periods", { p_review_ids: sitReviewIds });
			if (!periodsError) periodRows = periods ?? [];
		}
		const enrichedReceived = await hydrateReviewers(attachSitPeriods(recRows, periodRows), { includeReviewee: true });
		const enrichedGiven = await hydrateReviewers(attachSitPeriods(givRows, periodRows), { includeReviewee: true });
		const dispMap = {};
		(dispRes.data || []).forEach((d) => {
			if (!dispMap[d.review_id] || d.status === "pending") dispMap[d.review_id] = { status: d.status };
		});
		setReceived(enrichedReceived);
		setGiven(enrichedGiven);
		setDisputes(dispMap);
		setLoading(false);
	};
	(0, import_react.useEffect)(() => {
		loadAll();
	}, [user]);
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "p-6 max-w-2xl mx-auto text-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Veuillez vous connecter pour consulter vos avis." })
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "p-4 md:p-8 max-w-3xl mx-auto",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Head, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("title", { children: "Mes avis, Guardiens" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
				name: "robots",
				content: "noindex,nofollow"
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "mb-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-heading text-2xl md:text-3xl font-bold text-foreground",
					children: "Mes avis"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground mt-1",
					children: "Retrouvez les avis que vous avez reçus et ceux que vous avez laissés."
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
				defaultValue: "received",
				className: "w-full",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, {
						className: "grid h-auto w-full grid-cols-2 mb-6",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
							value: "received",
							className: "min-h-11 gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Inbox, { className: "h-4 w-4" }),
								"Reçus (",
								received.length,
								")"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
							value: "given",
							className: "min-h-11 gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-4 w-4" }),
								"Laissés (",
								given.length,
								")"
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "received",
						children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "Chargement…"
						}) : received.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyMessage, {
							title: "Aucun avis reçu pour le moment",
							subtitle: "Vos avis apparaîtront ici dès qu'un membre en aura laissé un sur votre profil."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReviewsList, {
							reviews: received,
							mode: "received",
							disputes,
							onDisputeChange: loadAll
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "given",
						children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "Chargement…"
						}) : given.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyMessage, {
							title: "Vous n'avez encore laissé aucun avis",
							subtitle: "Après chaque garde terminée, vous pourrez évaluer l'autre partie depuis la fiche de la garde."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReviewsList, {
							reviews: given,
							mode: "given",
							disputes: {}
						})
					})
				]
			})
		]
	});
};
var EmptyMessage = ({ title, subtitle }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "rounded-xl border border-border bg-card p-5 md:p-8 text-center",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "h-10 w-10 text-muted-foreground mx-auto mb-3" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "font-heading font-semibold text-foreground mb-1",
			children: title
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted-foreground",
			children: subtitle
		})
	]
});
var ReviewsList = ({ reviews, mode, disputes, onDisputeChange }) => {
	const [disputeReviewId, setDisputeReviewId] = (0, import_react.useState)(null);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3",
		children: [reviews.map((r) => {
			const otherParty = mode === "received" ? r.reviewer : r.reviewee;
			const otherName = otherParty?.first_name || "Membre";
			const otherAvatar = otherParty?.avatar_url;
			const labelPrefix = mode === "received" ? "Par" : "Pour";
			const isPending = mode === "given" && !r.published;
			const dispute = disputes[r.id];
			const ageMs = Date.now() - new Date(r.created_at).getTime();
			const canDispute = mode === "received" && !dispute && ageMs < 2592e6;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border border-border bg-card p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3 mb-2",
						children: [
							otherAvatar ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: avatarImageUrl(otherAvatar, 40),
								alt: "",
								className: "w-10 h-10 rounded-full object-cover"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-10 h-10 rounded-full bg-muted flex items-center justify-center text-sm font-bold text-muted-foreground",
								children: otherName.charAt(0).toUpperCase()
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex-1 min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm font-medium text-foreground",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-muted-foreground font-normal",
										children: [labelPrefix, " "]
									}), otherName]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted-foreground",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReviewDatesText, { review: r }),
										r.review_type === "annulation" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "ml-2 inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-[10px]",
											children: "Annulation"
										}),
										isPending && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "ml-2 inline-flex items-center rounded-full bg-warning/10 text-warning px-2 py-0.5 text-[10px]",
											children: "En attente de publication"
										})
									]
								})]
							}),
							r.overall_rating ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StarRating, {
								value: r.overall_rating,
								readonly: true,
								size: "sm"
							}) : null
						]
					}),
					r.cancellation_reason && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-foreground/80 italic mt-2",
						children: r.cancellation_reason
					}),
					r.comment && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-foreground/80 whitespace-pre-line mt-2",
						children: r.comment
					}),
					r.would_recommend && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1 text-xs text-primary font-medium mt-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThumbsUp, { className: "h-3 w-3" }), " Recommandé"]
					}),
					mode === "given" && isPending && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground mt-3 italic",
						children: "Cet avis sera publié dès que l'autre partie aura déposé le sien (système double-aveugle)."
					}),
					dispute?.status === "pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1.5 text-xs text-warning mt-3 bg-warning/5 rounded-md px-2.5 py-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-3.5 w-3.5" }), "Contestation en cours d'examen"]
					}),
					dispute?.status === "accepted" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1.5 text-xs text-success mt-3 bg-success/5 rounded-md px-2.5 py-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-3.5 w-3.5" }), "Contestation acceptée, l'avis a été retiré"]
					}),
					dispute?.status === "rejected" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1.5 text-xs text-muted-foreground mt-3 bg-muted/50 rounded-md px-2.5 py-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-3.5 w-3.5" }), "Contestation refusée par la modération"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between mt-3 gap-2 flex-wrap",
						children: [r.sit_id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: `/sits/${r.sit_id}`,
							className: "inline-flex min-h-11 items-center text-xs text-primary hover:underline",
							children: "Voir la garde concernée →"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {}), canDispute && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => setDisputeReviewId(r.id),
							className: "inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive transition-colors",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-3 w-3" }), "Contester cet avis"]
						})]
					})
				]
			}, r.id);
		}), disputeReviewId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DisputeReviewDialog, {
			open: !!disputeReviewId,
			onOpenChange: (o) => !o && setDisputeReviewId(null),
			reviewId: disputeReviewId,
			onSubmitted: onDisputeChange
		})]
	});
};
//#endregion
export { MesAvis as default };
