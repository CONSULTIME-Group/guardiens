import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { o as useNavigate$1, s as useParams$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { r as useQueryClient } from "../_libs/tanstack__react-query2.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as ArrowLeft } from "../_libs/lucide-react5.mjs";
import { t as MapPin } from "../_libs/lucide-react106.mjs";
import { t as Star } from "../_libs/lucide-react146.mjs";
import { a as DialogHeader, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { a as SheetHeader, i as SheetDescription, o as SheetTitle, r as SheetContent, t as Sheet } from "./sheet-DGgMQ8EH.mjs";
import { t as avatarImageUrl } from "./storageImage-nyidlxFN.mjs";
import { t as toast } from "./use-toast-KrvZ-dr_.mjs";
import { p as invalidateMyApplications } from "./dashboardShared-Bv48JA4P.mjs";
import { r as useHideBottomNav } from "./ChromeVisibility-CwQs55Sr.mjs";
import { i as storyDate } from "./dashboardStory-B2bLyymO.mjs";
import { c as noticeFirstName, o as afterReplyTarget, s as isDesktopViewport } from "./afterPublish-BK5L2wRT.mjs";
import { n as otherCandidatesNotice, r as useAcceptApplication, t as ACCEPT_UNDO_LINE } from "./acceptCopy-CFZ4K-8F.mjs";
import { n as declineApplication, t as KIND_DECLINE_MESSAGES } from "./applicationDecline-Ds5mcY_y.mjs";
import { t as VerifiedBadge } from "./VerifiedBadge-BqKK3-W1.mjs";
import { t as OwnerToSitterAffinity } from "./OwnerToSitterAffinity-Ku5JkIor.mjs";
import { o as sitterProfileHref } from "./sitterProfileV2-D6IaRP12.mjs";
import { r as reviewDatesLine } from "./reviewDates-PbEaHzIk.mjs";
import { t as memberSinceLabel } from "./responderTrust-XOIXvaKd.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ApplicationDetail-DGmdQE49.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot L6 (09/11/2026, arène tableau de bord v2, B-05 avec A-06) : une
* candidature reçue a sa page, /candidatures/:id.
*
* Le propriétaire lit la candidature en entier sur un écran : qui est le
* gardien (identité vérifiée, gardes, avis, membre depuis), son mot, ce qui
* vous rapproche, son dernier avis. Trois gestes, un seul bouton plein :
* « Répondre à {prénom} » (la conversation), « Choisir {prénom} » (contour,
* confirmation), « Décliner avec un mot aimable » (feuille, mot proposé et
* modifiable). Après un déclin, retour au récit de l'accueil sur téléphone
* (« Camille a votre réponse. », B-07), à la liste des candidatures sur
* ordinateur. Ouvrir la page marque la candidature lue (mark_application_viewed).
*/
var AFFINITY_COLUMNS = "user_id, experience_years, life_pace, lifestyle, availability_during, has_vehicle, has_license, languages, interests, work_during_sit, sensitivities, animal_types, sitter_type, travels_with_children, travels_with_own_animals, special_animal_skills, farm_animals_ok";
var OPEN_STATUSES = [
	"pending",
	"viewed",
	"discussing"
];
async function loadApplicationPage(id) {
	const { data: app, error } = await supabase.from("applications").select("id, sit_id, sitter_id, status, message, created_at").eq("id", id).maybeSingle();
	if (error) throw error;
	if (!app) return null;
	const [sitRes, profRes, affRes, revRes] = await Promise.all([
		supabase.from("sits").select("id, title, start_date, end_date, status, user_id").eq("id", app.sit_id).maybeSingle(),
		supabase.from("public_profiles").select("id, first_name, city, avatar_url, bio, identity_verified, completed_sits_count, created_at").eq("id", app.sitter_id).maybeSingle(),
		supabase.from("sitter_profiles_affinity").select(AFFINITY_COLUMNS).eq("user_id", app.sitter_id).maybeSingle(),
		supabase.rpc("public_profile_reviews", { p_user_id: app.sitter_id })
	]);
	if (!sitRes.data) return null;
	const aff = affRes.data;
	let affinity = null;
	if (aff) {
		const { user_id: _ignored, ...rest } = aff;
		affinity = rest;
	}
	const reviews = (revRes.data ?? []).filter((r) => (r.review_type ?? "garde") === "garde").sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
	return {
		application: app,
		sit: sitRes.data,
		sitter: profRes.data ?? null,
		affinity,
		reviews
	};
}
/** « 4,8 · 3 avis », null sans avis. */
function ratingLine(reviews) {
	const notes = reviews.map((r) => r.overall_rating).filter((n) => typeof n === "number");
	if (notes.length === 0) return null;
	return `${(notes.reduce((a, b) => a + b, 0) / notes.length).toFixed(1).replace(".", ",")} · ${notes.length} avis`;
}
function ApplicationDetail() {
	useHideBottomNav(true);
	const { id = "" } = useParams$1();
	const { user } = useAuth();
	const navigate = useNavigate$1();
	const qc = useQueryClient();
	const [chooseOpen, setChooseOpen] = (0, import_react.useState)(false);
	const [declineOpen, setDeclineOpen] = (0, import_react.useState)(false);
	const [declineWord, setDeclineWord] = (0, import_react.useState)(KIND_DECLINE_MESSAGES[0]);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const key = ["application-page", id];
	const { data, isLoading, error } = useQuery({
		queryKey: key,
		enabled: !!id && !!user,
		queryFn: () => loadApplicationPage(id)
	});
	const reload = () => qc.invalidateQueries({ queryKey: key });
	const isOwner = !!data && !!user && data.sit.user_id === user.id;
	const app = data?.application;
	noticeFirstName(data?.sitter?.first_name);
	const displayName = noticeFirstName(data?.sitter?.first_name) ?? "Le gardien";
	(0, import_react.useEffect)(() => {
		if (!isOwner || !app || app.status !== "pending") return;
		(async () => {
			const { error: e } = await supabase.rpc("mark_application_viewed", { p_application_id: app.id });
			if (!e && user) invalidateMyApplications(user.id);
		})();
		trackEvent("application_page_opened", {
			source: "/candidatures",
			metadata: {
				application_id: app.id,
				status: app.status
			}
		});
	}, [
		isOwner,
		app?.id,
		app?.status,
		user
	]);
	(0, import_react.useEffect)(() => {
		if (data && user && !isOwner && data.application.sitter_id === user.id) navigate("/mes-candidatures", { replace: true });
	}, [
		data,
		user,
		isOwner,
		navigate
	]);
	const { acceptApplication, accepting, accordDialog } = useAcceptApplication({
		onAccepted: () => {
			setChooseOpen(false);
			if (user) invalidateMyApplications(user.id);
			reload();
		},
		onAccordClosed: () => {
			reload();
		}
	});
	const sitDates = (0, import_react.useMemo)(() => {
		if (!data) return null;
		const a = storyDate(data.sit.start_date);
		const b = storyDate(data.sit.end_date);
		return a && b ? `du ${a} au ${b}` : null;
	}, [data]);
	if (isLoading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mx-auto max-w-[640px] px-4 pt-6 text-[15px] text-muted-foreground",
		children: "Chargement de la candidature…"
	});
	if (error || !data || !isOwner && data.application.sitter_id !== user?.id) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-[640px] px-4 pt-10 text-center",
		"data-testid": "application-page-missing",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-heading text-[24px] text-foreground",
				children: "Cette candidature est introuvable"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-[15px] text-muted-foreground",
				children: "Elle a peut-être été retirée par le gardien."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/dashboard",
				className: "mt-6 inline-flex min-h-[44px] items-center rounded-full border border-border px-5 text-[15px] font-semibold",
				children: "Retour à l'accueil"
			})
		]
	});
	const { sit, sitter } = data;
	const open = OPEN_STATUSES.includes(app.status);
	const since = memberSinceLabel(sitter?.created_at ?? null);
	const rating = ratingLine(data.reviews);
	const lastReview = data.reviews.find((r) => (r.comment ?? "").trim()) ?? null;
	const done = sitter?.completed_sits_count ?? 0;
	const backHref = `/sits/${sit.id}#candidatures`;
	const onReply = async () => {
		if (!user || busy) return;
		setBusy(true);
		trackEvent("application_page_reply", {
			source: "/candidatures",
			metadata: { application_id: app.id }
		});
		const { startConversationAndNavigate } = await import("./conversation-CF0uIE-S.mjs").then((n) => n.n).then((n) => n.n);
		if (await startConversationAndNavigate({
			otherUserId: app.sitter_id,
			context: "sit_application",
			sitId: sit.id
		}, navigate) && (app.status === "pending" || app.status === "viewed")) {
			await supabase.from("applications").update({ status: "discussing" }).eq("id", app.id);
			invalidateMyApplications(user.id);
		}
		setBusy(false);
	};
	const onDecline = async () => {
		if (!user || busy) return;
		setBusy(true);
		try {
			await declineApplication({
				applicationId: app.id,
				sitId: sit.id,
				sitterId: app.sitter_id,
				sitTitle: sit.title ?? "",
				ownerId: user.id,
				message: declineWord
			});
			trackEvent("application_page_declined", {
				source: "/candidatures",
				metadata: {
					application_id: app.id,
					kind_word: KIND_DECLINE_MESSAGES.indexOf(declineWord)
				}
			});
			setDeclineOpen(false);
			navigate(afterReplyTarget({
				sitId: sit.id,
				firstName: sitter?.first_name ?? null,
				phone: !isDesktopViewport()
			}));
		} catch {
			toast({
				title: "Le déclin n'a pas abouti",
				description: "Réessayez dans un instant.",
				variant: "destructive"
			});
		} finally {
			setBusy(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background pb-[calc(11rem+env(safe-area-inset-bottom))]",
		"data-testid": "application-page",
		"data-status": app.status,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "sticky top-0 z-20 flex items-center gap-2 border-b border-border bg-background/95 px-2 py-2 backdrop-blur",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: backHref,
					"aria-label": "Toutes les candidatures",
					className: "flex h-[44px] w-[44px] items-center justify-center rounded-full hover:bg-muted",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
						className: "h-5 w-5",
						"aria-hidden": "true"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "min-w-0 flex-1 truncate text-[15px] font-semibold text-foreground",
					children: sit.title || "Votre annonce"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "mx-auto w-full max-w-[640px] space-y-4 px-4 pt-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "flex items-start gap-4",
						children: [sitter?.avatar_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: avatarImageUrl(sitter.avatar_url, 128),
							alt: "",
							className: "h-16 w-16 shrink-0 rounded-full object-cover"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary/10 font-heading text-[24px] text-primary",
							"aria-hidden": "true",
							children: displayName.charAt(0)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[12px] font-bold uppercase tracking-[0.14em] text-secondary",
									children: ["Candidature", sitDates ? ` · ${sitDates}` : ""]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
									className: "mt-1 flex flex-wrap items-center gap-2 font-heading text-[28px] leading-tight text-foreground",
									children: [displayName, sitter?.identity_verified && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerifiedBadge, { size: "sm" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px] text-foreground/80",
									children: [
										sitter?.city && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "inline-flex items-center gap-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, {
												className: "h-3.5 w-3.5",
												"aria-hidden": "true"
											}), sitter.city]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
											done,
											" garde",
											done > 1 ? "s" : "",
											" sur Guardiens"
										] }),
										rating && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "inline-flex items-center gap-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, {
												className: "h-3.5 w-3.5 fill-current text-primary",
												"aria-hidden": "true"
											}), rating]
										})
									]
								}),
								since && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-0.5 text-[14px] text-foreground/70",
									children: since
								})
							]
						})]
					}),
					app.message && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-2xl border border-border bg-card p-4",
						"data-testid": "application-message",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-[14px] font-semibold text-foreground",
							children: "Son mot"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 whitespace-pre-line text-[16px] leading-relaxed text-foreground",
							children: app.message
						})]
					}),
					data.affinity && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-2xl border border-border bg-card p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-[14px] font-semibold text-foreground",
							children: "Ce qui vous rapproche"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OwnerToSitterAffinity, {
								sitterProfile: data.affinity,
								context: "owner_application_page",
								targetId: app.sitter_id,
								size: "md",
								showCta: false,
								scope: "single",
								displayKey: "score"
							})
						})]
					}),
					lastReview && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-2xl border border-border bg-card p-4",
						"data-testid": "application-last-review",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-[14px] font-semibold text-foreground",
								children: "Son dernier avis"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-2 text-[15px] italic leading-relaxed text-foreground/90",
								children: [
									"« ",
									lastReview.comment.trim(),
									" »"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-[13px] text-foreground/70",
								children: reviewDatesLine(lastReview)
							})
						]
					}),
					sitter?.bio && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-2xl border border-border bg-card p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-[14px] font-semibold text-foreground",
							children: "En quelques mots"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 line-clamp-6 whitespace-pre-line text-[15px] leading-relaxed text-foreground/90",
							children: sitter.bio
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: sitterProfileHref(app.sitter_id, "candidature"),
						className: "inline-flex min-h-[44px] items-center text-[15px] font-semibold text-primary underline underline-offset-4",
						children: ["Voir le profil complet de ", displayName]
					}),
					!open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "status",
						className: "rounded-2xl bg-muted/60 p-4 text-[15px] text-foreground",
						"data-testid": "application-closed",
						children: app.status === "accepted" ? `Vous avez choisi ${displayName}. La garde est confirmée.` : app.status === "rejected" ? `Vous avez décliné la candidature de ${displayName}.` : `${displayName} a retiré sa candidature.`
					})
				]
			}),
			open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
				className: "fixed inset-x-0 bottom-[var(--cookie-banner-h,0px)] z-40 border-t border-border bg-background/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur",
				"data-testid": "application-actions",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto w-full max-w-[640px]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							onReply();
						},
						disabled: busy,
						className: "flex min-h-[50px] w-full items-center justify-center rounded-full bg-primary px-5 text-[16px] font-semibold text-primary-foreground disabled:opacity-60",
						children: ["Répondre à ", displayName]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2 grid grid-cols-2 gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setChooseOpen(true),
							className: "min-h-[44px] rounded-full border-[1.5px] border-foreground/70 px-3 text-[15px] font-semibold text-foreground",
							children: ["Choisir ", displayName]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								setDeclineWord(KIND_DECLINE_MESSAGES[0]);
								setDeclineOpen(true);
							},
							className: "min-h-[44px] rounded-full px-3 text-[15px] font-medium text-foreground/80 underline underline-offset-4",
							children: "Décliner avec un mot aimable"
						})]
					})]
				})
			}),
			app.status === "accepted" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
				className: "fixed inset-x-0 bottom-[var(--cookie-banner-h,0px)] z-40 border-t border-border bg-background/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mx-auto w-full max-w-[640px]",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							onReply();
						},
						className: "flex min-h-[50px] w-full items-center justify-center rounded-full bg-primary px-5 text-[16px] font-semibold text-primary-foreground",
						children: ["Écrire à ", displayName]
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: chooseOpen,
				onOpenChange: setChooseOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-w-md",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, {
						className: "font-heading",
						children: [
							"Choisir ",
							displayName,
							" pour cette garde ?"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogDescription, { children: [
						"La garde sera confirmée avec ",
						displayName,
						". ",
						otherCandidatesNotice(),
						" ",
						ACCEPT_UNDO_LINE
					] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setChooseOpen(false),
							className: "min-h-[44px] rounded-full border border-border px-5 text-[15px] font-semibold",
							children: "Revenir à la candidature"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: accepting,
							onClick: () => {
								acceptApplication({
									applicationId: app.id,
									sitId: sit.id,
									sitterId: app.sitter_id,
									sitterFirstName: sitter?.first_name ?? null
								});
							},
							className: "min-h-[44px] rounded-full bg-primary px-5 text-[15px] font-semibold text-primary-foreground disabled:opacity-60",
							children: "Confirmer mon choix"
						})]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
				open: declineOpen,
				onOpenChange: setDeclineOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
					side: "bottom",
					className: "max-h-[90dvh] overflow-y-auto rounded-t-3xl px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]",
					"data-testid": "decline-sheet",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeader, {
							className: "text-left",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, {
								className: "font-heading text-[22px]",
								children: "Décliner avec un mot aimable"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetDescription, {
								className: "text-[15px]",
								children: [displayName, " lira ce mot dans vos messages. Modifiez-le librement."]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-4 space-y-2",
							role: "radiogroup",
							"aria-label": "Mots proposés",
							children: KIND_DECLINE_MESSAGES.map((m, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								role: "radio",
								"aria-checked": declineWord === m,
								onClick: () => setDeclineWord(m),
								className: cn("w-full rounded-2xl border-[1.5px] p-3 text-left text-[14px] leading-snug", declineWord === m ? "border-primary bg-primary/10 text-foreground" : "border-border bg-card text-foreground/85"),
								children: m
							}) }, i))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "decline-word",
							className: "mt-4 block text-[14px] font-semibold text-foreground",
							children: "Votre mot"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							id: "decline-word",
							value: declineWord,
							maxLength: 300,
							rows: 4,
							onChange: (e) => setDeclineWord(e.target.value),
							className: "mt-1 w-full resize-none rounded-xl border border-field bg-background p-3 text-[16px] leading-snug"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: busy,
							onClick: () => {
								onDecline();
							},
							className: "mt-4 flex min-h-[50px] w-full items-center justify-center rounded-full bg-primary px-5 text-[16px] font-semibold text-primary-foreground disabled:opacity-60",
							"data-testid": "decline-confirm",
							children: "Envoyer et décliner"
						})
					]
				})
			}),
			accordDialog
		]
	});
}
//#endregion
export { ApplicationDetail as default, ratingLine };
