import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { o as useNavigate$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { r as isLookOn } from "./lookPreview-BVTqDLEb.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as Calendar } from "../_libs/lucide-react25.mjs";
import { t as LifeBuoy } from "../_libs/lucide-react97.mjs";
import { t as MapPin } from "../_libs/lucide-react106.mjs";
import { t as MessageSquare } from "../_libs/lucide-react113.mjs";
import { t as Search } from "../_libs/lucide-react133.mjs";
import { t as Star } from "../_libs/lucide-react146.mjs";
import { t as TriangleAlert } from "../_libs/lucide-react156.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
import { t as formatDistanceToNow } from "../_libs/date-fns19.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-BQ_bUnUG.mjs";
import { t as Label } from "./label-BPuF5-mq.mjs";
import { n as AvatarFallback, r as AvatarImage, t as Avatar } from "./avatar-CNkpB1gL.mjs";
import { t as useIsMobile } from "./use-mobile-BHjt32rF.mjs";
import { n as RadioGroupItem, t as RadioGroup } from "./radio-group-DqJbfafE.mjs";
import { n as logger } from "./logger-Yp1Jdho3.mjs";
import { t as sendTransactionalEmail } from "./sendTransactionalEmail-3Pp8_ch6.mjs";
import { n as useToast } from "./use-toast-KrvZ-dr_.mjs";
import { a as sitterWaitingDays, o as sitterWaitingNote } from "./applicationsAwaiting-C35glh59.mjs";
import { t as getOptimizedImageUrl } from "./imageOptim-C27gM3Ui.mjs";
import { n as isSitReviewable } from "./reviewEligibility-BSSEjFZb.mjs";
import { t as EmptyState } from "./EmptyState-DUzx50N3.mjs";
import { n as formatSitPeriod } from "./dateRange-XhQCxsYU.mjs";
import { t as ProBadge } from "./ProBadge-B51gBNep.mjs";
import { n as specialtyLabel } from "./proSpecialties-Dds3Bwrv.mjs";
import { i as showsOwnerResponsePending, n as fetchOwnerResponsePendingIds } from "./ownerResponsePending-aI0_jR1x.mjs";
import { a as sitStateNote, i as isOpenApplicationStatus, n as cancelledApplicationLabel, r as groupApplications, t as canShowSitContent } from "./applicationSitState-DpV83rXl.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/MesCandidatures-xFt_D7Rc.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Bouton + dialog « Besoin d'aide » affiché sur le bandeau « garde en cours »
* côté propriétaire et côté gardien.
*
* Trois catégories :
*   - animal   : question sur l'animal
*   - logement : question sur le logement
*   - urgence  : message urgent (préfixé [URGENCE]) + email transactionnel
*                immédiat via `help-during-sit`.
*
* L'implémentation ne crée aucune infra dédiée : elle réutilise la
* conversation existante pour ce sit (owner ↔ sitter) et le pipeline
* transactionnel standard. La notification "nouveau message" est déjà
* gérée par le trigger existant sur `messages`.
*/
var CATEGORY_LABEL = {
	animal: "Question sur l'animal",
	logement: "Question sur le logement",
	urgence: "Urgence"
};
var CATEGORY_TAG = {
	animal: "[Aide, animal]",
	logement: "[Aide, logement]",
	urgence: "[URGENCE]"
};
var HelpDuringSitDialog = ({ sitId, sitTitle, recipientUserId, senderFirstName, triggerLabel = "Besoin d'aide", size = "sm", variant = "outline", className }) => {
	const { user } = useAuth();
	const { toast } = useToast();
	const [open, setOpen] = (0, import_react.useState)(false);
	const [category, setCategory] = (0, import_react.useState)("animal");
	const [message, setMessage] = (0, import_react.useState)("");
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const reset = () => {
		setCategory("animal");
		setMessage("");
	};
	const submit = async () => {
		if (!user || !message.trim()) return;
		setSubmitting(true);
		try {
			const { data: convData, error: convErr } = await supabase.rpc("get_or_create_conversation", {
				p_other_user_id: recipientUserId,
				p_context_type: "sit_application",
				p_sit_id: sitId
			});
			if (convErr) throw convErr;
			const conversationId = typeof convData === "string" ? convData : convData?.conversation_id || convData?.id;
			if (!conversationId) throw new Error("conversation_missing");
			const prefixed = `${CATEGORY_TAG[category]} ${message.trim()}`;
			const { error: insErr } = await supabase.from("messages").insert({
				conversation_id: conversationId,
				sender_id: user.id,
				content: prefixed,
				is_system: false
			});
			if (insErr) throw insErr;
			if (category === "urgence") sendTransactionalEmail({
				templateName: "help-during-sit",
				recipientUserId,
				idempotencyKey: `help-urgence-${sitId}-${Date.now()}`,
				templateData: {
					sitTitle: sitTitle || "votre garde",
					senderName: senderFirstName || "L'autre partie",
					category: "urgence",
					messageExcerpt: message.trim().slice(0, 240),
					conversationHref: `https://guardiens.fr/messages/${conversationId}`
				}
			}).catch((e) => logger.warn("help-during-sit email failed", { error: String(e) }));
			toast({
				title: category === "urgence" ? "Message d'urgence envoyé" : "Message envoyé",
				description: category === "urgence" ? "Un email prioritaire a également été envoyé." : "Votre message a bien été transmis dans la conversation."
			});
			reset();
			setOpen(false);
		} catch (e) {
			logger.error("HelpDuringSitDialog.submit", { error: String(e) });
			toast({
				title: "Envoi impossible",
				description: e?.message || "Une erreur est survenue, réessayez.",
				variant: "destructive"
			});
		} finally {
			setSubmitting(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
		type: "button",
		variant,
		size,
		className,
		onClick: () => setOpen(true),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LifeBuoy, {
			className: "h-4 w-4 mr-1.5",
			"aria-hidden": "true"
		}), triggerLabel]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange: (v) => {
			setOpen(v);
			if (!v) reset();
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-w-md",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Besoin d'aide pendant la garde" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Envoyez un message rapide à votre interlocuteur. En cas d'urgence, un email prioritaire est également envoyé." })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4 py-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioGroup, {
							value: category,
							onValueChange: (v) => setCategory(v),
							className: "space-y-2",
							children: [
								"animal",
								"logement",
								"urgence"
							].map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioGroupItem, {
									value: c,
									id: `help-${c}`,
									className: "mt-1"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
									htmlFor: `help-${c}`,
									className: "cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: c === "urgence" ? "font-semibold text-destructive-text" : "",
										children: CATEGORY_LABEL[c]
									}), c === "urgence" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block text-xs text-muted-foreground mt-0.5",
										children: "Notification et email prioritaires envoyés immédiatement."
									})]
								})]
							}, c))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "help-message",
							className: "text-sm",
							children: "Votre message"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							id: "help-message",
							value: message,
							onChange: (e) => setMessage(e.target.value),
							placeholder: category === "urgence" ? "Décrivez brièvement la situation d'urgence." : "Précisez votre question pour une réponse rapide.",
							rows: 4,
							className: "mt-1.5"
						})] }),
						category === "urgence" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start gap-2 rounded-lg bg-destructive/5 border border-destructive/20 p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, {
								className: "h-4 w-4 text-destructive-text mt-0.5 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-destructive-text",
								children: "Un email prioritaire sera envoyé en plus de la notification. À utiliser uniquement en cas de réelle urgence."
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, {
					className: "gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "ghost",
						onClick: () => setOpen(false),
						children: "Annuler"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						onClick: submit,
						disabled: submitting || !message.trim(),
						children: submitting ? "Envoi..." : "Envoyer"
					})]
				})
			]
		})
	})] });
};
/**
* /mes-candidatures, page dédiée gardien
*
* Liste TOUTES les candidatures du gardien, quel que soit l'état de l'annonce,
* via la RPC sécurisée `get_my_applications` (le contenu des annonces en
* brouillon reste masqué). Trois sections : candidatures en cours, gardes
* réalisées (lot Z, avec accès à l'avis), puis candidatures sans suite avec
* la mention explicite de l'état de l'annonce.
*
* Realtime : subscribe sur `applications` filtré sur sitter_id = auth.uid().
*
* Editorial : vouvoiement, aucun emoji, pas de tiret cadratin.
*/
var appStatusBadge = {
	pending: {
		label: () => "En attente de réponse du propriétaire",
		className: "bg-primary/10 text-primary"
	},
	viewed: {
		label: (viewedAt) => viewedAt ? `Vue par le propriétaire ${formatDistanceToNow(new Date(viewedAt), {
			addSuffix: true,
			locale: fr
		})}` : "Vue par le propriétaire",
		className: "bg-secondary/10 text-secondary"
	},
	discussing: {
		label: () => "En discussion",
		className: "bg-accent text-foreground"
	},
	accepted: {
		label: () => "Acceptée",
		className: "bg-success-soft text-success border border-success-border"
	},
	rejected: {
		label: () => "Déclinée",
		className: "bg-muted text-muted-foreground"
	},
	cancelled: {
		label: () => "Retirée",
		className: "bg-muted text-muted-foreground"
	}
};
var MesCandidatures = () => {
	const lookPhone = useIsMobile() && isLookOn();
	const { user } = useAuth();
	const navigate = useNavigate$1();
	const { toast } = useToast();
	const [apps, setApps] = (0, import_react.useState)([]);
	const [proposalBySit, setProposalBySit] = (0, import_react.useState)({});
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [ownerPendingIds, setOwnerPendingIds] = (0, import_react.useState)(/* @__PURE__ */ new Set());
	const prevStatusRef = (0, import_react.useRef)({});
	const load = async () => {
		if (!user) return;
		setLoading(true);
		try {
			const { data, error } = await supabase.rpc("get_my_applications");
			if (error) throw error;
			fetchOwnerResponsePendingIds().then(setOwnerPendingIds);
			const rows = data || [];
			const ownerIds = Array.from(new Set(rows.map((r) => r.owner_id).filter(Boolean)));
			if (ownerIds.length > 0) {
				const { data: ownerProfs } = await supabase.from("public_profiles").select("id, first_name, avatar_url, city").in("id", ownerIds);
				const ownerMap = /* @__PURE__ */ new Map();
				(ownerProfs ?? []).forEach((p) => ownerMap.set(p.id, p));
				rows.forEach((r) => {
					r.owner = r.owner_id ? ownerMap.get(r.owner_id) ?? null : null;
				});
			}
			if (rows.some((r) => r.sit_status === "draft")) {
				const { data: proposals } = await supabase.from("sit_invitations").select("id, sit_id").eq("sitter_id", user.id).eq("kind", "private");
				setProposalBySit(Object.fromEntries((proposals ?? []).map((p) => [p.sit_id, p.id])));
			}
			setApps(rows);
			prevStatusRef.current = Object.fromEntries(rows.map((r) => [r.application_id, r.status]));
		} catch (e) {
			logger.error("MesCandidatures.load", { error: String(e) });
		} finally {
			setLoading(false);
		}
	};
	(0, import_react.useEffect)(() => {
		load();
	}, [user?.id]);
	(0, import_react.useEffect)(() => {
		if (!user?.id) return;
		const channel = supabase.channel(`mes-candidatures-${user.id}`).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "applications",
			filter: `sitter_id=eq.${user.id}`
		}, (payload) => {
			const next = payload.new || {};
			const prev = prevStatusRef.current[next.id];
			if (next?.status && prev && prev !== next.status) {
				if (next.status === "accepted") toast({ title: "Votre candidature a été acceptée" });
				else if (next.status === "viewed" && prev === "pending") toast({ title: "Votre candidature a été vue par le propriétaire" });
				else if (next.status === "discussing" && (prev === "pending" || prev === "viewed")) toast({ title: "Le propriétaire a ouvert la discussion avec vous" });
				else if (next.status === "pending" && prev === "rejected") toast({ title: "Votre candidature a été rouverte" });
			}
			load();
		}).subscribe();
		return () => {
			supabase.removeChannel(channel);
		};
	}, [user?.id]);
	const { active, done, closed } = (0, import_react.useMemo)(() => groupApplications(apps, { isProposal: (a) => !!proposalBySit[a.sit_id] }), [apps, proposalBySit]);
	const doneIds = (0, import_react.useMemo)(() => new Set(done.map((a) => a.application_id)), [done]);
	const [reviewedSitIds, setReviewedSitIds] = (0, import_react.useState)(/* @__PURE__ */ new Set());
	const doneSitKey = done.map((a) => a.sit_id).sort().join(",");
	(0, import_react.useEffect)(() => {
		if (!user?.id || !doneSitKey) {
			setReviewedSitIds(/* @__PURE__ */ new Set());
			return;
		}
		let cancelled = false;
		supabase.from("reviews").select("sit_id").eq("reviewer_id", user.id).in("sit_id", doneSitKey.split(",")).then(({ data }) => {
			if (cancelled) return;
			setReviewedSitIds(new Set((data ?? []).map((r) => String(r.sit_id))));
		});
		return () => {
			cancelled = true;
		};
	}, [user?.id, doneSitKey]);
	const [withdrawApp, setWithdrawApp] = (0, import_react.useState)(null);
	const [withdrawing, setWithdrawing] = (0, import_react.useState)(false);
	const confirmWithdraw = async () => {
		if (!withdrawApp || !user) return;
		setWithdrawing(true);
		try {
			const { error } = await supabase.from("applications").update({ status: "cancelled" }).eq("id", withdrawApp.application_id).eq("sitter_id", user.id);
			if (error) throw error;
			const { data: conv } = await supabase.from("conversations").select("id").eq("sit_id", withdrawApp.sit_id).eq("sitter_id", user.id).limit(1).maybeSingle();
			if (conv?.id) await supabase.from("messages").insert({
				conversation_id: conv.id,
				sender_id: user.id,
				content: "Le gardien a retiré sa candidature.",
				is_system: true
			});
			toast({ title: "Candidature retirée" });
			setWithdrawApp(null);
			load();
		} catch (e) {
			logger.error("MesCandidatures.withdraw", { error: String(e) });
			toast({
				variant: "destructive",
				title: "Retrait impossible",
				description: "Réessayez dans un instant."
			});
		} finally {
			setWithdrawing(false);
		}
	};
	const [proInfo, setProInfo] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!user?.id) return;
		let cancelled = false;
		(async () => {
			const profRes = await supabase.from("profiles").select("pro_status, pro_specialty").eq("id", user.id).maybeSingle();
			if (cancelled) return;
			const status = profRes.data?.pro_status;
			if (status === "declared" || status === "verified") setProInfo({
				status,
				specialty: profRes.data?.pro_specialty ?? null
			});
			else setProInfo(null);
		})();
		return () => {
			cancelled = true;
		};
	}, [user?.id]);
	const openConversation = async (app) => {
		if (!user) return;
		const { startConversationAndNavigate } = await import("./conversation-CF0uIE-S.mjs").then((n) => n.n).then((n) => n.n);
		await startConversationAndNavigate({
			otherUserId: app.owner_id,
			context: "sit_application",
			sitId: app.sit_id
		}, navigate);
	};
	const renderCard = (app) => {
		const showContent = canShowSitContent(app.sit_status) && app.content_visible;
		const cover = showContent ? app.cover_photo : null;
		const city = showContent ? app.sit_city || app.owner?.city : null;
		const period = showContent ? formatSitPeriod(app.sit_start_date, app.sit_end_date, void 0) : null;
		const badge = appStatusBadge[app.status] || appStatusBadge.pending;
		const badgeLabel = app.status === "cancelled" ? cancelledApplicationLabel(app.sit_status, !!app.sit_cancelled_by_me) : badge.label(app.viewed_at);
		const isDone = doneIds.has(app.application_id);
		const note = isDone ? "Garde terminée" : sitStateNote(app.sit_status, {
			appStatus: app.status,
			fromProposal: !!proposalBySit[app.sit_id],
			cancelledByMe: !!app.sit_cancelled_by_me
		});
		const canReview = isDone && !reviewedSitIds.has(app.sit_id) && (typeof app.sit_reviewable === "boolean" ? app.sit_reviewable : isSitReviewable({
			status: app.sit_status,
			end_date: app.sit_end_date
		}));
		const waitingDays = sitterWaitingDays(app.status, app.sit_status, app.created_at);
		const canWithdraw = isOpenApplicationStatus(app.status) && app.sit_status === "published";
		const proposalId = !showContent ? proposalBySit[app.sit_id] : void 0;
		const title = showContent ? app.sit_title || "Annonce sans titre" : proposalId ? `Garde proposée par ${app.owner?.first_name || "un propriétaire"}` : "Annonce non publiée";
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
			className: "rounded-2xl border border-border bg-card overflow-hidden transition-colors hover:border-primary/30",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col sm:flex-row",
				children: [showContent ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: `/sits/${app.sit_id}`,
					className: "relative sm:w-40 md:w-48 h-32 sm:h-auto sm:min-h-[128px] shrink-0 bg-muted overflow-hidden",
					"aria-label": `Voir l'annonce ${app.sit_title || ""}`,
					children: cover ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: getOptimizedImageUrl(cover, 320, 80),
						alt: app.sit_title || "Annonce de garde",
						className: "w-full h-full object-cover",
						width: 320,
						height: 200,
						loading: "lazy"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "w-full h-full bg-gradient-to-br from-primary/10 to-primary/5" })
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "sm:w-40 md:w-48 h-32 sm:h-auto sm:min-h-[128px] shrink-0 bg-muted/60",
					"aria-hidden": "true"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 min-w-0 p-4 flex flex-col gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start justify-between gap-3 min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [showContent ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: `/sits/${app.sit_id}`,
									className: "block font-heading font-semibold text-base text-foreground hover:text-primary transition-colors truncate",
									children: title
								}) : proposalId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: `/propositions/${proposalId}`,
									className: "block font-heading font-semibold text-base text-foreground hover:text-primary transition-colors truncate",
									children: title
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-heading font-semibold text-base text-foreground truncate",
									children: title
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground",
									children: [city && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, {
											className: "h-3 w-3",
											"aria-hidden": "true"
										}), city]
									}), period && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, {
											className: "h-3 w-3",
											"aria-hidden": "true"
										}), period]
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `text-[11px] font-medium px-2 py-1 rounded-full whitespace-nowrap ${badge.className}`,
								children: badgeLabel
							})]
						}),
						showsOwnerResponsePending(app.status, ownerPendingIds.has(app.application_id)) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							"data-testid": "owner-response-pending",
							className: "text-xs text-muted-foreground bg-muted/60 rounded-lg px-2.5 py-1.5 w-fit",
							children: "Réponse du propriétaire en attente"
						}),
						note && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground bg-muted/60 rounded-lg px-2.5 py-1.5 w-fit",
							children: note
						}),
						waitingDays !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							"data-testid": "application-waiting-note",
							className: "text-xs text-foreground bg-accent/50 rounded-lg px-2.5 py-1.5 w-fit",
							children: sitterWaitingNote(waitingDays)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-3 mt-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Avatar, {
									className: "h-7 w-7",
									children: [app.owner?.avatar_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
										src: app.owner.avatar_url,
										alt: app.owner.first_name || "Propriétaire"
									}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarFallback, { children: (app.owner?.first_name || "?").charAt(0) })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs text-muted-foreground truncate",
									children: [
										app.owner?.first_name || "Propriétaire",
										" · Envoyée le",
										" ",
										format(new Date(app.created_at), "d MMM yyyy", { locale: fr })
									]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 shrink-0",
								children: [
									app.status === "accepted" && app.sit_status === "in_progress" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HelpDuringSitDialog, {
										sitId: app.sit_id,
										sitTitle: app.sit_title,
										recipientUserId: app.owner_id,
										size: "sm",
										variant: "outline",
										className: "rounded-xl"
									}),
									canReview && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										asChild: true,
										size: "sm",
										className: "rounded-xl",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
											to: `/review/${app.sit_id}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, {
												className: "h-4 w-4 mr-1.5",
												"aria-hidden": "true"
											}), "Laisser un avis"]
										})
									}),
									isDone && reviewedSitIds.has(app.sit_id) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs text-muted-foreground",
										children: "Avis déposé"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										variant: "outline",
										size: "sm",
										className: "rounded-xl",
										onClick: () => openConversation(app),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "h-4 w-4 mr-1.5" }), "Message"]
									}),
									canWithdraw && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "ghost",
										size: "sm",
										className: "rounded-xl text-muted-foreground",
										onClick: () => setWithdrawApp(app),
										children: "Retirer"
									})
								]
							})]
						})
					]
				})]
			})
		}, app.application_id);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Head, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("title", { children: "Mes candidatures | Guardiens" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
					name: "description",
					content: "Suivez l'état de vos candidatures aux annonces de garde."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
					name: "robots",
					content: "noindex, nofollow"
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto w-full max-w-4xl px-4 sm:px-6 py-6 sm:py-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
						className: "mb-6",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-2xl sm:text-3xl font-heading font-semibold text-foreground",
							children: "Mes candidatures"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground mt-1",
							children: "Toutes vos candidatures, y compris celles portant sur des annonces qui ne sont plus ouvertes."
						})]
					}),
					proInfo && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mb-6 rounded-2xl border border-border bg-accent/40 p-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProBadge, {
								status: proInfo.status,
								size: "sm"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-foreground",
								children: [
									"Votre statut professionnel est visible par les propriétaires",
									specialtyLabel(proInfo.specialty) ? ` (${specialtyLabel(proInfo.specialty)})` : "",
									"."
								]
							})]
						})
					}),
					loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-3",
						children: Array.from({ length: 3 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-32 rounded-2xl bg-muted animate-pulse" }, i))
					}) : apps.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
						illustration: "heartBookmark",
						title: "Votre première candidature commence ici",
						description: "Parcourez les annonces qui correspondent à votre profil et postulez en un clic.",
						actionLabel: "Rechercher une annonce",
						actionTo: "/recherche",
						actionIcon: Search,
						look: lookPhone
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-8",
						children: [
							active.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
								className: "text-sm font-medium text-foreground mb-3",
								children: [
									"Candidatures en cours (",
									active.length,
									")"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "space-y-3",
								children: active.map(renderCard)
							})] }),
							done.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
									className: "text-sm font-medium text-foreground mb-1",
									children: [
										"Gardes réalisées (",
										done.length,
										")"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground mb-3",
									children: "Les gardes que vous avez menées. Votre avis aide la communauté à se faire confiance."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "space-y-3",
									children: done.map(renderCard)
								})
							] }),
							closed.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
									className: "text-sm font-medium text-foreground mb-1",
									children: [
										"Candidatures sans suite (",
										closed.length,
										")"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground mb-3",
									children: "Ces annonces ne sont plus ouvertes. Nous les gardons ici pour que vous sachiez ce qu'elles sont devenues."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "space-y-3",
									children: closed.map(renderCard)
								})
							] })
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: !!withdrawApp,
				onOpenChange: (o) => {
					if (!o && !withdrawing) setWithdrawApp(null);
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Retirer votre candidature ?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, { children: "Votre place se libère pour d'autres gardiens et vous restez libre de postuler ailleurs." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, {
					disabled: withdrawing,
					children: "Garder ma candidature"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
					disabled: withdrawing,
					onClick: (e) => {
						e.preventDefault();
						confirmWithdraw();
					},
					children: withdrawing ? "Retrait…" : "Retirer"
				})] })] })
			})
		]
	});
};
//#endregion
export { MesCandidatures as default };
