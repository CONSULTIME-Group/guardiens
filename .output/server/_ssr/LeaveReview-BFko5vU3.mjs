import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { c as useSearchParams, o as useNavigate$1, s as useParams$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { i as lavisProps, o as pinceauProps } from "./lookPreview-BVTqDLEb.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as ArrowLeft } from "../_libs/lucide-react5.mjs";
import { t as CircleCheck } from "../_libs/lucide-react38.mjs";
import { t as Heart } from "../_libs/lucide-react81.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { a as SheetHeader, i as SheetDescription, o as SheetTitle, r as SheetContent, t as Sheet } from "./sheet-DGgMQ8EH.mjs";
import { t as avatarImageUrl } from "./storageImage-nyidlxFN.mjs";
import { n as logger } from "./logger-Yp1Jdho3.mjs";
import { t as StarRating } from "./StarRating-2SWAYTVT.mjs";
import { t as toast } from "./use-toast-KrvZ-dr_.mjs";
import { T as shareWalkPath } from "./walks-BlicACT3.mjs";
import { t as GOOGLE_REVIEW_URL } from "./constants-BtEKaTV6.mjs";
import { r as useHideBottomNav } from "./ChromeVisibility-CwQs55Sr.mjs";
import { t as formatFirstName } from "./formatFirstName-BSQ3QQx9.mjs";
import { i as useKeysEnabled } from "./useKeysGrades-Bz7u7-47.mjs";
import { i as moderateContent, r as describeRetainedText } from "./moderation-9YaRgA8i.mjs";
import { t as AlmaBubble } from "./AlmaBubble-CoBQSNt3.mjs";
import { t as localTodayIso } from "./localDate-CdmcDUlQ.mjs";
import { a as reviewConversationPair, c as takeReviewNote, n as isSitReviewable, r as noteFromQuery, s as reviewStateLine, t as REVIEW_PUBLICATION_RULE } from "./reviewEligibility-BSSEjFZb.mjs";
import { l as proposalErrorMessage, n as createSitProposal, r as fetchProposalBlockers, t as SIT_PROPOSAL_LIMITS } from "./sitProposal-BjgVfnKh.mjs";
import { t as BadgeSelector } from "./BadgeSelector-GTXSba3E.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/LeaveReview-BFko5vU3.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot CLE11 (13/12/2026, maquette « La balade en fin de garde ») : après son
* avis, le gardien d'une garde avec chien dit merci à une balade du guide ou
* partage la sienne. Lecture par walk_sit_context, merci par
* walk_thank_from_sit (le propriétaire est prévenu une fois).
*/
/** « Où avez-vous promené Rio ? », « Où avez-vous promené Rio et Moka ? », « Où avez-vous promené le chien ? » */
function walkAfterSitTitle(ctx) {
	const n = (ctx.dog_names ?? []).filter(Boolean).slice(0, 2);
	if (n.length === 0) return "Où avez-vous promené le chien ?";
	return `Où avez-vous promené ${n.join(" et ")} ?`;
}
/** Phrase sous le titre, selon qu'il existe des balades dans le guide. */
function walkAfterSitIntro(ctx) {
	const owner = ctx.owner_first_name ? formatFirstName(ctx.owner_first_name) : null;
	const where = ctx.guide_city ? ` de ${ctx.guide_city}` : "";
	if (ctx.walks.length > 0) return `Une balade du guide${where} vous a plu ? Dites merci : ${owner ?? "le propriétaire"} la retrouvera, et les prochains gardiens aussi.`;
	return `La première balade du guide${where} peut venir de vous. ${owner ?? "Le propriétaire"} est prévenu quand elle est envoyée, puis quand elle est en ligne.`;
}
/** Repères d'une balade : « 1 h · boucle · eau ». */
function walkAfterSitMeta(w) {
	const parts = [];
	if (w.city) parts.push(w.city);
	if (w.duration_min) parts.push(w.duration_min >= 60 ? `${Math.floor(w.duration_min / 60)} h${w.duration_min % 60 ? ` ${w.duration_min % 60}` : ""}` : `${w.duration_min} min`);
	if (w.shape === "boucle") parts.push("boucle");
	if (w.shape === "aller_retour") parts.push("aller et retour");
	if (w.water) parts.push("eau");
	if (w.shade) parts.push("ombre");
	return parts.join(" · ");
}
var WALK_THANK_ERRORS = {
	WALK_NOT_ACTIVE: "Le merci s'ouvre aux membres venus sur Guardiens ces 90 derniers jours.",
	WALK_THANKS_LIMIT: "Dix mercis par jour au plus : celui-ci pourra partir demain.",
	WALK_OWN_WALK: "C'est votre balade : elle compte déjà pour vous."
};
function walkThankError(message) {
	const key = Object.keys(WALK_THANK_ERRORS).find((k) => (message ?? "").includes(k));
	return key ? WALK_THANK_ERRORS[key] : "Le merci attend encore : réessayez dans un instant.";
}
/**
* Lot CLE11 : la balade en fin de garde, dans la fenêtre de remerciement de
* l'avis du gardien. Affichée quand la garde comptait un chien.
*/
function WalkAfterSit({ sitId }) {
	const [ctx, setCtx] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(null);
	const [thanked, setThanked] = (0, import_react.useState)({});
	const [error, setError] = (0, import_react.useState)(null);
	const { enabled: keysEnabled } = useKeysEnabled();
	(0, import_react.useEffect)(() => {
		let alive = true;
		supabase.rpc("walk_sit_context", { p_sit: sitId }).then(({ data, error: e }) => {
			if (!alive || e || !data) return;
			setCtx(data);
		});
		return () => {
			alive = false;
		};
	}, [sitId]);
	if (!ctx || !ctx.has_dog) return null;
	const thank = async (walkId) => {
		setBusy(walkId);
		setError(null);
		const { error: e } = await supabase.rpc("walk_thank_from_sit", {
			p_walk: walkId,
			p_sit: sitId
		});
		setBusy(null);
		if (e) {
			setError(walkThankError(e.message));
			return;
		}
		setThanked((t) => ({
			...t,
			[walkId]: true
		}));
		trackEvent("walk_thanked", { metadata: { source: "review_thanks" } });
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3 rounded-lg bg-[#F1E6D4] p-4",
		"data-testid": "review-share-walk",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-heading text-lg font-semibold text-foreground",
				children: walkAfterSitTitle(ctx)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-[#3D3A33]",
				children: walkAfterSitIntro(ctx)
			}),
			ctx.walks.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "divide-y divide-[#E4D3BF]",
				"data-testid": "walk-after-sit-list",
				children: ctx.walks.map((w) => {
					const done = w.thanked || thanked[w.id];
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex items-center justify-between gap-3 py-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: `/guides/${w.guide_slug}/balades/${w.slug}`,
								className: "block text-[15px] font-semibold text-foreground hover:underline",
								children: w.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[13px] text-[#524E47]",
								children: walkAfterSitMeta(w)
							})]
						}), w.own ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "shrink-0 text-[13px] text-[#524E47]",
							children: "Votre balade"
						}) : done ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex min-h-10 shrink-0 items-center gap-1.5 text-[13.5px] font-semibold text-primary",
							"data-testid": "walk-after-sit-thanked",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {
								className: "h-4 w-4 fill-current",
								"aria-hidden": "true"
							}), " Merci envoyé"]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => void thank(w.id),
							disabled: busy === w.id,
							className: "inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border border-primary px-3.5 text-[13.5px] font-semibold text-primary hover:bg-primary/5 disabled:opacity-60",
							"data-testid": "walk-after-sit-thank",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {
								className: "h-4 w-4",
								"aria-hidden": "true"
							}), " Merci pour la balade"]
						})]
					}, w.id);
				})
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[13px] text-[#8A3B2E]",
				role: "status",
				children: error
			}),
			ctx.walks.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-[#3D3A33]",
				children: "Votre parcours à vous ?"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				className: "min-h-11 w-full sm:w-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: shareWalkPath({ sit: sitId }),
					onClick: () => {
						trackEvent("walk_share_opened", { metadata: { source: "review_thanks" } });
					},
					children: "Partager une balade"
				})
			}),
			keysEnabled && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[12.5px] text-[#524E47]",
				children: "+10 points quand elle est publiée, après relecture."
			})
		]
	});
}
/**
* Lot FIN4 : « La garde a bien eu lieu ? » (migration 0232, choix de Jérémie
* du 16/12) : chacun reçoit ses points à sa réponse ou à son avis ; « Annulée »
* annule la garde (signal à l'équipe si l'autre a déjà confirmé) ; « Reportée »
* propose des dates que l'autre confirme. Seule écriture : answer_sit_end_check.
*/
function endGate(rows, me) {
	if (!rows) return { kind: "form" };
	const mine = rows.find((r) => r.user_id === me);
	const theirs = rows.find((r) => r.user_id !== me);
	if (mine?.answer === "happened") return { kind: "form" };
	if (mine?.answer === "cancelled") return { kind: "disputed" };
	if (mine?.answer === "postponed" && mine.new_start_date && mine.new_end_date) return {
		kind: "my_postponed",
		start: mine.new_start_date,
		end: mine.new_end_date
	};
	if (theirs?.answer === "postponed" && theirs.new_start_date && theirs.new_end_date) return {
		kind: "confirm_postponed",
		start: theirs.new_start_date,
		end: theirs.new_end_date
	};
	return { kind: "ask" };
}
async function fetchEndChecks(sitId) {
	const { data, error } = await supabase.from("sit_end_checks").select("user_id, answer, new_start_date, new_end_date").eq("sit_id", sitId);
	if (error) return null;
	return data ?? [];
}
async function answerEndCheck(sitId, answer, start, end) {
	const { data, error } = await supabase.rpc("answer_sit_end_check", {
		p_sit: sitId,
		p_answer: answer,
		p_start: start ?? null,
		p_end: end ?? null
	});
	if (error) throw error;
	return data;
}
function endCheckErrorText(raw) {
	const t = String(raw?.message ?? raw ?? "");
	if (t.includes("bad_dates")) return "Choisissez des dates à venir, le départ le jour de l'arrivée ou après.";
	if (t.includes("already_reviewed")) return "Un avis est déjà déposé sur cette garde : écrivez à l'équipe pour la reporter.";
	if (t.includes("no_pending_postponement")) return "Ce report a changé entre-temps. Rechargez la page.";
	if (t.includes("sit_not_ended")) return "La garde est encore en cours.";
	return "L'envoi a échoué. Réessayez dans un instant.";
}
var dayLabel = (iso) => (/* @__PURE__ */ new Date(`${iso.slice(0, 10)}T12:00:00`)).toLocaleDateString("fr-FR", {
	day: "numeric",
	month: "long"
});
/**
* Lot FIN4 : « La garde a bien eu lieu ? » en tête de la page d'avis.
* Oui : le formulaire d'avis s'ouvre. Reportée : nouvelles dates, l'autre
* membre confirme. Annulée : la garde passe en annulée, l'autre est prévenu.
*/
function SitEndCheck({ sitId, gate, otherName, onHappened, onDone }) {
	const [step, setStep] = (0, import_react.useState)("choose");
	const [start, setStart] = (0, import_react.useState)("");
	const [end, setEnd] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const today = localTodayIso();
	const send = async (answer, s, e) => {
		setBusy(true);
		setError(null);
		try {
			const r = await answerEndCheck(sitId, answer, s, e);
			trackEvent("sit_end_check_answered", { metadata: {
				sit_id: sitId,
				answer,
				state: r.state
			} });
			if (r.state === "happened") onHappened();
			else onDone(r);
		} catch (err) {
			setError(endCheckErrorText(err));
		} finally {
			setBusy(false);
		}
	};
	const shell = (children) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-4 rounded-[18px] border border-border bg-card p-5",
		"data-testid": "sit-end-check",
		children: [children, error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-[14px] text-destructive-text",
			"data-testid": "sit-end-error",
			children: error
		})]
	});
	if (gate.kind === "disputed") return shell(/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-heading text-[24px] leading-tight",
			children: "Votre signalement est chez l'équipe"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "text-[16px] text-foreground/85",
			children: [otherName, " indique que la garde a eu lieu. L'équipe Guardiens regarde avec vous deux et revient vers vous."]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			variant: "outline",
			className: "h-12 w-full rounded-full",
			disabled: busy,
			onClick: () => send("happened"),
			children: "La garde a bien eu lieu, finalement"
		})
	] }));
	if (gate.kind === "my_postponed") return shell(/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
			className: "font-heading text-[24px] leading-tight",
			children: ["Report proposé à ", otherName]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "text-[16px] text-foreground/85",
			children: [
				"Du ",
				dayLabel(gate.start),
				" au ",
				dayLabel(gate.end),
				". ",
				otherName,
				" confirme les nouvelles dates depuis sa page."
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			variant: "outline",
			className: "h-12 w-full rounded-full",
			disabled: busy,
			onClick: () => send("happened"),
			children: "La garde a bien eu lieu, finalement"
		})
	] }));
	if (gate.kind === "confirm_postponed") return shell(/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
			className: "font-heading text-[24px] leading-tight",
			children: [otherName, " propose de reporter la garde"]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "text-[16px] text-foreground/85",
			children: [
				"Nouvelles dates : du ",
				dayLabel(gate.start),
				" au ",
				dayLabel(gate.end),
				"."
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			className: "h-[52px] w-full rounded-full text-[16px]",
			disabled: busy,
			onClick: () => send("postponed_confirm"),
			"data-testid": "sit-end-confirm-postponed",
			...pinceauProps("Confirmer ces dates"),
			children: "Confirmer ces dates"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			variant: "outline",
			className: "h-12 w-full rounded-full",
			disabled: busy,
			onClick: () => send("happened"),
			children: "La garde a bien eu lieu"
		})
	] }));
	if (step === "postpone") {
		const valid = /^\d{4}-\d{2}-\d{2}$/.test(start) && start >= today && /^\d{4}-\d{2}-\d{2}$/.test(end) && end >= start;
		return shell(/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-heading text-[24px] leading-tight",
				children: "Les nouvelles dates"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-[16px] text-foreground/85",
				children: [otherName, " les reçoit et les confirme ; la garde repart alors avec ces dates."]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "space-y-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[15px] font-semibold",
						children: "Arrivée"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "date",
						min: today,
						value: start,
						onChange: (e) => setStart(e.target.value),
						className: "h-12 text-[16px]",
						"data-testid": "sit-end-start"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "space-y-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[15px] font-semibold",
						children: "Départ"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "date",
						min: start || today,
						value: end,
						onChange: (e) => setEnd(e.target.value),
						className: "h-12 text-[16px]",
						"data-testid": "sit-end-end"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				className: "h-[52px] w-full rounded-full text-[16px]",
				disabled: busy || !valid,
				onClick: () => send("postponed", start, end),
				"data-testid": "sit-end-send-postponed",
				...pinceauProps(`Proposer à ${otherName}`),
				children: ["Proposer ces dates à ", otherName]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "min-h-11 text-[15px] text-muted-foreground underline underline-offset-4",
				onClick: () => setStep("choose"),
				children: "Retour"
			})
		] }));
	}
	if (step === "cancel") return shell(/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-heading text-[24px] leading-tight",
			children: "Garde annulée"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "text-[16px] text-foreground/85",
			children: [
				"La garde passe en annulée et ",
				otherName,
				" reçoit une notification."
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			variant: "outline",
			className: "h-12 w-full rounded-full border-destructive/40",
			disabled: busy,
			onClick: () => send("cancelled"),
			"data-testid": "sit-end-send-cancelled",
			children: "Confirmer l'annulation"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "min-h-11 text-[15px] text-muted-foreground underline underline-offset-4",
			onClick: () => setStep("choose"),
			children: "Retour"
		})
	] }));
	return shell(/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-heading text-[26px] leading-tight",
			children: "La garde a bien eu lieu ?"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-[16px] text-foreground/85",
			children: "Votre réponse confirme la garde et compte pour vos points."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					className: "h-[52px] w-full rounded-full text-[16px]",
					disabled: busy,
					onClick: () => send("happened"),
					"data-testid": "sit-end-yes",
					...pinceauProps("Oui"),
					children: "Oui"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					className: "h-12 w-full rounded-full text-[16px]",
					disabled: busy,
					onClick: () => setStep("postpone"),
					"data-testid": "sit-end-postpone",
					children: "Reportée"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					className: "h-12 w-full rounded-full text-[16px]",
					disabled: busy,
					onClick: () => setStep("cancel"),
					"data-testid": "sit-end-cancel",
					children: "Annulée"
				})
			]
		})
	] }));
}
/** Écran après une annulation ou un report confirmé. */
function SitEndOutcome({ result, sitId, otherName }) {
	if (result.state === "rescheduled") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-4 rounded-[18px] border border-border bg-card p-5",
		"data-testid": "sit-end-outcome",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-heading text-[24px] leading-tight",
				children: "Nouvelles dates confirmées"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-[16px] text-foreground/85",
				children: [
					"La garde repart du ",
					dayLabel(result.start_date),
					" au ",
					dayLabel(result.end_date),
					". ",
					otherName,
					" reçoit une notification."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				className: "h-12 w-full rounded-full",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: `/sits/${sitId}`,
					children: "Voir la garde"
				})
			})
		]
	});
	const text = result.state === "cancelled" ? {
		title: "Garde annulée",
		body: `${otherName} reçoit une notification.`
	} : result.state === "postponed" ? {
		title: `Report proposé à ${otherName}`,
		body: `${otherName} confirme les nouvelles dates depuis sa page.`
	} : {
		title: "Votre signalement est chez l'équipe",
		body: "L'équipe Guardiens revient vers vous deux."
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-4 rounded-[18px] border border-border bg-card p-5",
		"data-testid": "sit-end-outcome",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-heading text-[24px] leading-tight",
				children: text.title
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[16px] text-foreground/85",
				children: text.body
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				variant: "outline",
				className: "h-12 w-full rounded-full",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/dashboard",
					children: "Retour à mon tableau de bord"
				})
			})
		]
	});
}
/**
* Lot FIN1 : « Vos prochaines dates », juste après l'avis d'un propriétaire.
*
* Deux suites, maquette v11b du canevas (FinMerciTel, FinDatesTel) :
*  - « D'abord à {prénom} » (seulement quand l'avis recommande le gardien) :
*    un brouillon reprend la garde avec les nouvelles dates, puis la
*    proposition privée du lot I2 part au même gardien (5 jours pour répondre) ;
*  - « Aux gardiens à proximité, tout de suite » : le formulaire de publication
*    s'ouvre sur l'annonce reprise, dates posées (/sits/create?from&mode=copy).
* Aucune publication automatique : le brouillon reste au propriétaire.
*/
var ISO = /^\d{4}-\d{2}-\d{2}$/;
/** Dates à venir, départ le même jour que l'arrivée ou après. */
function nextDatesError(start, end, today = localTodayIso()) {
	if (!ISO.test(start)) return "start_missing";
	if (start < today) return "start_past";
	if (!ISO.test(end)) return "end_missing";
	if (end < start) return "end_before";
	return null;
}
var NEXT_DATES_ERROR_TEXT = {
	start_missing: "Choisissez le jour d'arrivée.",
	start_past: "Le jour d'arrivée est à venir : aujourd'hui ou plus tard.",
	end_missing: "Choisissez le jour de départ.",
	end_before: "Le départ vient le jour de l'arrivée ou après."
};
/** « D'abord à … » seulement pour un gardien recommandé dans l'avis. */
function canProposeFirst(review) {
	return review?.would_recommend === true;
}
var frDay = (iso) => (/* @__PURE__ */ new Date(`${iso}T12:00:00`)).toLocaleDateString("fr-FR", {
	day: "numeric",
	month: "long"
});
/** Mot prêt pour la proposition privée, modifiable avant l'envoi. */
function nextDatesMessage(sitterFirstName, start, end) {
	return `Bonjour${sitterFirstName ? ` ${sitterFirstName}` : ""}, merci encore pour la dernière garde. Je repars du ${frDay(start)} au ${frDay(end)} : la maison et les animaux seraient ravis de vous revoir.`;
}
/** Lien du formulaire de publication, annonce reprise et dates posées. */
function nextDatesPublishHref(sourceSitId, start, end) {
	return `/sits/create?${new URLSearchParams({
		from: sourceSitId,
		mode: "copy",
		debut: start,
		fin: end
	}).toString()}`;
}
/** Colonnes reprises d'une garde vers le brouillon des prochaines dates. */
var NEXT_DATES_COPIED_COLUMNS = [
	"property_id",
	"title",
	"specific_expectations",
	"absence_reason",
	"sitter_expectations",
	"open_to",
	"environments",
	"min_gardien_sits",
	"flexible_dates",
	"max_applications",
	"owner_message",
	"daily_routine",
	"cover_photo_url",
	"city",
	"country",
	"accepts_sitter_pets",
	"accepts_sitter_children"
];
function nextDatesDraftPayload(source, userId, start, end) {
	const payload = {};
	for (const c of NEXT_DATES_COPIED_COLUMNS) payload[c] = source[c] ?? null;
	return {
		...payload,
		user_id: userId,
		title: source.title || "",
		open_to: source.open_to ?? [],
		environments: source.environments ?? [],
		min_gardien_sits: source.min_gardien_sits ?? 0,
		flexible_dates: false,
		country: source.country || "FR",
		start_date: start,
		end_date: end,
		is_urgent: false,
		status: "draft"
	};
}
/** Brouillon privé qui reprend la garde avec les nouvelles dates. */
async function createNextDatesDraft(sourceSitId, userId, start, end) {
	const { data: source, error: readError } = await supabase.from("sits").select(NEXT_DATES_COPIED_COLUMNS.join(", ")).eq("id", sourceSitId).eq("user_id", userId).single();
	if (readError || !source) throw readError ?? /* @__PURE__ */ new Error("source_not_found");
	const { data, error } = await supabase.from("sits").insert(nextDatesDraftPayload(source, userId, start, end)).select("id").single();
	if (error || !data) throw error ?? /* @__PURE__ */ new Error("draft_not_created");
	return data.id;
}
/**
* Lot FIN1 : feuille « Vos prochaines dates » (maquette v11b, FinDatesTel).
* Dates, puis « À qui la proposer ? » : d'abord au gardien recommandé
* (brouillon privé et proposition I2, 5 jours pour répondre) ou aux gardiens
* à proximité tout de suite (formulaire de publication, annonce reprise).
*/
function NextDatesSheet({ open, onOpenChange, sourceSitId, userId, sitter, canProposeFirst, petsLine }) {
	const navigate = useNavigate$1();
	const first = canProposeFirst && !!sitter;
	const [start, setStart] = (0, import_react.useState)("");
	const [end, setEnd] = (0, import_react.useState)("");
	const [choice, setChoice] = (0, import_react.useState)(first ? "first" : "nearby");
	const [message, setMessage] = (0, import_react.useState)("");
	const [messageTouched, setMessageTouched] = (0, import_react.useState)(false);
	const [showErrors, setShowErrors] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [failure, setFailure] = (0, import_react.useState)(null);
	const [sent, setSent] = (0, import_react.useState)(null);
	const today = (0, import_react.useMemo)(() => localTodayIso(), []);
	(0, import_react.useEffect)(() => {
		if (!open) return;
		setChoice(first ? "first" : "nearby");
		setShowErrors(false);
		setFailure(null);
		trackEvent("review_next_dates_opened", { metadata: {
			sit_id: sourceSitId,
			can_propose_first: first
		} });
	}, [
		open,
		first,
		sourceSitId
	]);
	const error = nextDatesError(start, end, today);
	const ready = !error;
	const sitterName = sitter?.firstName || "";
	(0, import_react.useEffect)(() => {
		if (!messageTouched && ready && sitterName) setMessage(nextDatesMessage(sitterName, start, end));
	}, [
		messageTouched,
		ready,
		sitterName,
		start,
		end
	]);
	const onContinue = async () => {
		if (!ready) {
			setShowErrors(true);
			return;
		}
		setFailure(null);
		if (choice === "nearby" || !sitter) {
			trackEvent("review_next_dates_publish", { metadata: { sit_id: sourceSitId } });
			onOpenChange(false);
			navigate(nextDatesPublishHref(sourceSitId, start, end));
			return;
		}
		setBusy(true);
		try {
			const body = message.trim();
			if (body) {
				const verdict = await moderateContent("message", body);
				if (verdict.status === "block") {
					setFailure(describeRetainedText("message", verdict));
					return;
				}
			}
			const draftId = await createNextDatesDraft(sourceSitId, userId, start, end);
			const blockers = await fetchProposalBlockers(draftId);
			if (blockers.length) {
				trackEvent("review_next_dates_draft_incomplete", { metadata: {
					sit_id: sourceSitId,
					draft_id: draftId,
					blockers
				} });
				onOpenChange(false);
				navigate(`/sits/create?resume=${draftId}`);
				return;
			}
			await createSitProposal(draftId, sitter.id, body);
			trackEvent("review_next_dates_proposed", { metadata: {
				sit_id: sourceSitId,
				draft_id: draftId,
				edited: messageTouched
			} });
			setSent({ draftId });
		} catch (e) {
			setFailure(proposalErrorMessage(e, sitterName));
		} finally {
			setBusy(false);
		}
	};
	const label = choice === "first" && sitter ? `Proposer à ${sitterName}` : "Continuer vers mon annonce";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetContent, {
			side: "bottom",
			className: "max-h-[92dvh] overflow-y-auto rounded-t-3xl px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] md:mx-auto md:max-w-xl",
			"data-testid": "next-dates-sheet",
			children: sent ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				"data-testid": "next-dates-sent",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeader, {
						className: "pr-10 text-left",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetTitle, {
							className: "font-heading text-[24px]",
							children: ["Proposition envoyée à ", sitterName]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetDescription, {
							className: "text-[16px] text-foreground/85",
							children: [
								sitterName,
								" a ",
								SIT_PROPOSAL_LIMITS.expiryDays,
								" jours pour répondre. Votre annonce reste privée d'ici là ; vous pouvez la publier aux gardiens à proximité quand vous le souhaitez."
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "outline",
						className: "h-12 w-full rounded-full text-base",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: `/sits/create?resume=${sent.draftId}`,
							children: "Voir mon annonce"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						className: "h-11 w-full",
						onClick: () => onOpenChange(false),
						children: "Fermer"
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeader, {
						className: "pr-10 text-left",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, {
							className: "font-heading text-[24px]",
							children: "Vos prochaines dates"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetDescription, {
							className: "text-[15px]",
							children: [
								"La même maison",
								petsLine ? `, ${petsLine}` : "",
								" : tout est repris et reste modifiable."
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[15px] font-semibold",
								children: "Arrivée"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								type: "date",
								min: today,
								value: start,
								onChange: (e) => setStart(e.target.value),
								className: "h-12 text-[16px]",
								"data-testid": "next-dates-start"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[15px] font-semibold",
								children: "Départ"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								type: "date",
								min: start || today,
								value: end,
								onChange: (e) => setEnd(e.target.value),
								className: "h-12 text-[16px]",
								"data-testid": "next-dates-end"
							})]
						})]
					}),
					showErrors && error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[14px] text-destructive-text",
						"data-testid": "next-dates-error",
						children: NEXT_DATES_ERROR_TEXT[error]
					}),
					first && sitter && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
						className: "space-y-3",
						"data-testid": "next-dates-choice",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
							className: "mb-2 text-[16px] font-semibold",
							children: "À qui la proposer ?"
						}), [[
							"first",
							`D'abord à ${sitterName}`,
							`${sitterName} a ${SIT_PROPOSAL_LIMITS.expiryDays} jours pour répondre. Ensuite, vous publiez l'annonce aux gardiens à proximité en une touche.`
						], [
							"nearby",
							"Aux gardiens à proximité, tout de suite",
							`Publiée maintenant, ${sitterName} la voit aussi.`
						]].map(([value, title, detail]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: `flex cursor-pointer gap-3 rounded-2xl border bg-card p-4 ${choice === value ? "border-primary border-[1.5px]" : "border-border"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "radio",
								name: "next-dates-choice",
								value,
								checked: choice === value,
								onChange: () => setChoice(value),
								className: "mt-1 h-5 w-5 accent-[hsl(var(--primary))]"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "space-y-0.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-[16px] font-semibold",
									children: title
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-[14px] leading-snug text-muted-foreground",
									children: detail
								})]
							})]
						}, value))]
					}),
					first && sitter && choice === "first" && ready && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-[15px] font-semibold",
							children: ["Votre mot à ", sitterName]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							value: message,
							onChange: (e) => {
								setMessage(e.target.value.slice(0, 1e3));
								setMessageTouched(true);
							},
							rows: 4,
							className: "text-[16px] leading-relaxed",
							"data-testid": "next-dates-message"
						})]
					}),
					failure && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[14px] text-destructive-text",
						"data-testid": "next-dates-failure",
						children: failure
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "sticky bottom-0 -mx-5 -mb-5 border-t border-border bg-background px-5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3",
						"data-testid": "next-dates-footer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							className: "h-[52px] w-full rounded-full text-[16px]",
							disabled: busy,
							onClick: onContinue,
							"data-testid": "next-dates-continue",
							...pinceauProps(label),
							children: busy ? "Envoi…" : label
						})
					})
				]
			})
		})
	});
}
/**
* Alma Pass 1, Chantier 7
* Bulle brouillon d'avis dans LeaveReview.
* Se déclenche quand : au moins 1 sub-rating rempli + commentaire < 50 chars.
* Appelle `draft-review` (edge fn) qui utilise 1 anecdote factuelle du fil
* pour rédiger un brouillon d'avis. Le brouillon remplace la valeur du champ.
*/
function AlmaReviewDraftBubble({ sitId, conversationId, role, subRatings, comment, selectedBadges, onDraft }) {
	const hasRatings = Object.values(subRatings).some((v) => v > 0);
	const commentShort = comment.trim().length < 50;
	const visible = hasRatings && commentShort && !!conversationId;
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [success, setSuccess] = (0, import_react.useState)(false);
	const [dismissed, setDismissed] = (0, import_react.useState)(false);
	const seenRef = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		if (visible && !seenRef.current && !dismissed) {
			seenRef.current = true;
			trackEvent("alma_review_bubble_seen", { metadata: {
				sit_id: sitId,
				role
			} });
		}
	}, [
		visible,
		dismissed,
		sitId,
		role
	]);
	if (!visible || dismissed) return null;
	const handleGenerate = async () => {
		setLoading(true);
		try {
			const { data, error } = await supabase.functions.invoke("draft-review", { body: {
				sit_id: sitId,
				conversation_id: conversationId,
				sub_ratings: subRatings,
				badge_choices: selectedBadges
			} });
			if (error) throw error;
			const payload = data;
			if (!payload?.draft) throw new Error(payload?.error || "Alma n'a pas pu générer de brouillon.");
			onDraft(payload.draft);
			setSuccess(true);
			setTimeout(() => setSuccess(false), 2e3);
			trackEvent("alma_review_draft_generated", { metadata: {
				sit_id: sitId,
				role
			} });
			if (payload.warnings?.length) toast({
				title: "Brouillon prêt",
				description: payload.warnings.join(" ")
			});
		} catch (e) {
			toast({
				title: "Impossible de générer le brouillon",
				description: e instanceof Error ? e.message : "Réessayez dans un instant.",
				variant: "destructive"
			});
		} finally {
			setLoading(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mb-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlmaBubble, {
			audience: role,
			variant: "inline",
			loading,
			success,
			onDismiss: () => setDismissed(true),
			actions: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				size: "sm",
				onClick: handleGenerate,
				disabled: loading,
				children: "Générer un brouillon"
			}),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Vos notes sont posées. Voulez-vous qu'Alma pose une première trame que vous ajusterez librement ?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-xs text-muted-foreground",
				children: "Le brouillon reprend une anecdote factuelle du fil de conversation. Vous restez libre de le réécrire."
			})]
		})
	});
}
var ownerCriteria = [
	{
		key: "animal_care_rating",
		label: "Soin des animaux"
	},
	{
		key: "communication_rating",
		label: "Communication pendant la garde"
	},
	{
		key: "housing_respect_rating",
		label: "Respect du logement"
	},
	{
		key: "reliability_rating",
		label: "Ponctualité / fiabilité"
	}
];
var sitterCriteria = [
	{
		key: "listing_accuracy_rating",
		label: "Exactitude de l'annonce"
	},
	{
		key: "welcome_rating",
		label: "Accueil et passage de relais"
	},
	{
		key: "instructions_clarity_rating",
		label: "Clarté des consignes"
	},
	{
		key: "housing_condition_rating",
		label: "État du logement"
	}
];
var LeaveReview = () => {
	const { sitId } = useParams$1();
	useNavigate$1();
	const [searchParams] = useSearchParams();
	const { user } = useAuth();
	const [sit, setSit] = (0, import_react.useState)(null);
	const [reviewee, setReviewee] = (0, import_react.useState)(null);
	const [alreadyReviewed, setAlreadyReviewed] = (0, import_react.useState)(false);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const [loadError, setLoadError] = (0, import_react.useState)(null);
	const [showThanks, setShowThanks] = (0, import_react.useState)(false);
	const [noteFromEmail] = (0, import_react.useState)(() => noteFromQuery(searchParams.get("note")) || takeReviewNote());
	const [overallRating, setOverallRating] = (0, import_react.useState)(noteFromEmail);
	const [myReview, setMyReview] = (0, import_react.useState)(null);
	const [nextDatesOpen, setNextDatesOpen] = (0, import_react.useState)(false);
	const [otherReview, setOtherReview] = (0, import_react.useState)(null);
	const [subRatings, setSubRatings] = (0, import_react.useState)({});
	const [wouldRecommend, setWouldRecommend] = (0, import_react.useState)(null);
	const [comment, setComment] = (0, import_react.useState)("");
	const [selectedBadges, setSelectedBadges] = (0, import_react.useState)([]);
	const [conversationId, setConversationId] = (0, import_react.useState)(null);
	const [usedAlmaDraft, setUsedAlmaDraft] = (0, import_react.useState)(false);
	const [reviewDirection, setReviewDirection] = (0, import_react.useState)("owner_to_sitter");
	(0, import_react.useEffect)(() => {
		if (!sitId || !user) return;
		const load = async () => {
			setLoading(true);
			setLoadError(null);
			const { data: sitData, error: sitError } = await supabase.from("sits").select("id, status, title, user_id, start_date, end_date").eq("id", sitId).maybeSingle();
			if (sitError || !sitData) {
				setLoadError("Cette garde est introuvable.");
				setLoading(false);
				return;
			}
			setSit(sitData);
			if (!isSitReviewable(sitData)) {
				setLoading(false);
				return;
			}
			const isOwner = sitData.user_id === user.id;
			setReviewDirection(isOwner ? "owner_to_sitter" : "sitter_to_owner");
			let revieweeId = "";
			if (isOwner) {
				const { data: acceptedApplication, error: appError } = await supabase.from("applications").select("sitter_id").eq("sit_id", sitId).eq("status", "accepted").maybeSingle();
				if (appError || !acceptedApplication?.sitter_id) {
					setLoadError("Impossible de retrouver le gardien associé à cette garde.");
					setLoading(false);
					return;
				}
				revieweeId = acceptedApplication.sitter_id;
			} else {
				const { data: myAcceptedApplication, error: myAppError } = await supabase.from("applications").select("sitter_id").eq("sit_id", sitId).eq("sitter_id", user.id).eq("status", "accepted").maybeSingle();
				if (myAppError || !myAcceptedApplication) {
					setLoadError("Vous ne pouvez laisser un avis que pour une garde que vous avez réellement effectuée.");
					setLoading(false);
					return;
				}
				revieweeId = sitData.user_id;
			}
			const [{ data: rawProfile, error: profileError }, { data: existingReview }] = await Promise.all([supabase.from("public_profiles").select("id, first_name, avatar_url").eq("id", revieweeId).maybeSingle(), supabase.from("reviews").select("id, overall_rating, comment, published, created_at, moderation_hidden_at, would_recommend").eq("sit_id", sitId).eq("reviewer_id", user.id).maybeSingle()]);
			const { data: theirs } = await supabase.from("reviews").select("id, overall_rating, comment, published").eq("sit_id", sitId).eq("reviewer_id", revieweeId).eq("published", true).maybeSingle();
			setOtherReview(theirs ?? null);
			const profile = rawProfile;
			if (profileError || !profile) {
				setLoadError("Impossible de charger la personne à évaluer.");
				setLoading(false);
				return;
			}
			setReviewee(profile);
			setAlreadyReviewed(!!existingReview);
			setMyReview(existingReview ?? null);
			const pair = reviewConversationPair({
				isOwnerReview: isOwner,
				userId: user.id,
				revieweeId
			});
			const { data: convRows } = await supabase.from("conversations").select("id").eq("sit_id", sitId).eq("owner_id", pair.owner_id).eq("sitter_id", pair.sitter_id).limit(1);
			setConversationId(convRows?.[0]?.id ?? null);
			setLoading(false);
		};
		load();
	}, [sitId, user]);
	const isOwnerReview = reviewDirection === "owner_to_sitter";
	const criteria = isOwnerReview ? ownerCriteria : sitterCriteria;
	const dbReviewType = "garde";
	const revieweeFirst = formatFirstName(reviewee?.first_name) || "";
	const intro = (0, import_react.useMemo)(() => {
		const who = revieweeFirst || (isOwnerReview ? "votre gardien ou gardienne" : "cet hôte");
		if (isOwnerReview) return {
			title: "Votre retour sur la garde",
			subtitle: "Une note et un mot suffisent. Les détails restent au choix.",
			recommendation: `Recommanderiez-vous ${who} ?`,
			placeholder: "Comment la garde s'est passée : échanges, soin des animaux, fiabilité, respect du logement…"
		};
		return {
			title: "Votre retour sur la garde",
			subtitle: "Une note et un mot suffisent. Les détails restent au choix.",
			recommendation: `Recommanderiez-vous ${who} ?`,
			placeholder: "L'expérience vécue : annonce fidèle, accueil, clarté des consignes, état du logement…"
		};
	}, [isOwnerReview, revieweeFirst]);
	useHideBottomNav(!alreadyReviewed);
	const [endRows, setEndRows] = (0, import_react.useState)(void 0);
	const [endOutcome, setEndOutcome] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!sitId || !user) return;
		let cancelled = false;
		fetchEndChecks(sitId).then((rows) => {
			if (!cancelled) setEndRows(rows);
		});
		return () => {
			cancelled = true;
		};
	}, [sitId, user]);
	(0, import_react.useEffect)(() => {
		const prev = document.title;
		document.title = alreadyReviewed ? "Votre avis | Guardiens" : "Laisser un avis | Guardiens";
		return () => {
			document.title = prev;
		};
	}, [alreadyReviewed]);
	const canSubmit = overallRating > 0 && comment.trim().length >= 20 && wouldRecommend !== null;
	const missing = [
		overallRating > 0 ? null : {
			id: "review-field-note",
			label: "la note"
		},
		wouldRecommend !== null ? null : {
			id: "review-field-recommend",
			label: "Oui ou Non"
		},
		comment.trim().length >= 20 ? null : {
			id: "review-field-comment",
			label: "un mot"
		}
	].filter(Boolean);
	const [showMissing, setShowMissing] = (0, import_react.useState)(false);
	const handleSubmit = async () => {
		if (!canSubmit && missing.length) {
			setShowMissing(true);
			const el = document.getElementById(missing[0].id);
			el?.scrollIntoView({
				behavior: "smooth",
				block: "center"
			});
			if (el instanceof HTMLTextAreaElement) el.focus({ preventScroll: true });
			trackEvent("review_submit_blocked", { metadata: { missing: missing.map((m) => m.id) } });
			return;
		}
		if (!canSubmit || !user || !reviewee || !sitId) return;
		setSubmitting(true);
		const payload = {
			sit_id: sitId,
			reviewer_id: user.id,
			reviewee_id: reviewee.id,
			overall_rating: overallRating,
			comment: comment.trim(),
			would_recommend: wouldRecommend,
			review_type: dbReviewType,
			published: false,
			selected_badges: selectedBadges
		};
		criteria.forEach((criterion) => {
			if (subRatings[criterion.key]) payload[criterion.key] = subRatings[criterion.key];
		});
		const { error } = await supabase.from("reviews").insert(payload);
		if (error) {
			toast({
				title: "Erreur",
				description: error.message || "Impossible de soumettre l'avis.",
				variant: "destructive"
			});
			setSubmitting(false);
			return;
		}
		trackEvent(usedAlmaDraft ? "alma_review_submitted_with_draft" : "alma_review_submitted_without_draft", { metadata: {
			sit_id: sitId,
			role: isOwnerReview ? "owner" : "sitter"
		} });
		try {
			const { data: rawRevieweeProfile } = await supabase.from("public_profiles").select("first_name").eq("id", reviewee.id).maybeSingle();
			const revieweeProfile = rawRevieweeProfile;
			const { data: reviewerProfile } = await supabase.from("profiles").select("first_name").eq("id", user.id).maybeSingle();
			const revieweeEmail = await (async () => {
				const { data: authData } = await supabase.rpc("get_user_email_for_notification", { target_user_id: reviewee.id });
				return authData;
			})().catch(() => null);
			if (revieweeEmail) await supabase.functions.invoke("send-transactional-email", { body: {
				templateName: "review-received",
				recipientEmail: revieweeEmail,
				idempotencyKey: `review-received-${sitId}-${reviewee.id}`,
				templateData: {
					firstName: revieweeProfile?.first_name || "",
					reviewerName: reviewerProfile?.first_name || "",
					sitTitle: sit.title || "",
					sitId
				}
			} });
		} catch (e) {
			logger.warn("Email notification failed", { err: String(e) });
		}
		if (conversationId) await supabase.from("messages").insert({
			conversation_id: conversationId,
			sender_id: user.id,
			content: `Un avis a été laissé. ${wouldRecommend ? "Recommandation positive." : ""}`.trim(),
			is_system: true
		});
		toast({
			title: "Avis envoyé !",
			description: REVIEW_PUBLICATION_RULE
		});
		setMyReview({
			overall_rating: overallRating,
			comment: comment.trim(),
			published: false,
			created_at: (/* @__PURE__ */ new Date()).toISOString(),
			moderation_hidden_at: null,
			would_recommend: wouldRecommend
		});
		setAlreadyReviewed(true);
		setSubmitting(false);
		setShowThanks(true);
	};
	const closeThanksAndLeave = () => {
		setShowThanks(false);
	};
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "p-6 text-muted-foreground",
		children: "Chargement..."
	});
	if (loadError) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "p-6 md:p-10 max-w-2xl mx-auto text-center space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-lg font-heading font-semibold",
				children: "Impossible de laisser cet avis"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: loadError
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex justify-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/messages",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						children: "Retour à la messagerie"
					})
				}), sitId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: `/sits/${sitId}`,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, { children: "Voir la garde" })
				})]
			})
		]
	});
	if (sit && !isSitReviewable(sit)) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "p-6 md:p-10 max-w-2xl mx-auto text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-lg font-heading font-semibold mb-2",
				children: "Garde non terminée"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground mb-4",
				children: "Vous pourrez laisser un avis une fois la garde terminée."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: `/sits/${sitId}`,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					children: "Retour à la garde"
				})
			})
		]
	});
	if (!sit || !reviewee) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "p-6",
		children: "Garde introuvable."
	});
	const otherName = formatFirstName(reviewee.first_name) || "l'autre membre";
	const dateLabel = (d) => d ? (/* @__PURE__ */ new Date(`${d.slice(0, 10)}T12:00:00`)).toLocaleDateString("fr-FR", {
		day: "numeric",
		month: "long"
	}) : "";
	const sitRange = sit.start_date && sit.end_date ? `Du ${dateLabel(sit.start_date)} au ${dateLabel(sit.end_date)}` : "";
	const heroCard = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-[22px] border border-border bg-card p-5 space-y-3",
		"data-testid": "review-hero",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-[13px] font-bold uppercase tracking-[0.12em] text-primary",
			children: "Garde terminée"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-3",
			children: [reviewee.avatar_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: avatarImageUrl(reviewee.avatar_url, 56),
				alt: "",
				className: "h-14 w-14 rounded-full object-cover"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex h-14 w-14 items-center justify-center rounded-full bg-muted font-heading text-xl font-semibold",
				children: otherName.charAt(0)
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-heading text-[22px] leading-tight text-foreground",
					children: isOwnerReview ? `Avec ${otherName}` : `Chez ${otherName}`
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[15px] text-muted-foreground",
					children: [sitRange, sit.title].filter(Boolean).join(" · ")
				})]
			})]
		})]
	});
	const thanksDialog = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open: showThanks,
		onOpenChange: (o) => {
			if (!o) closeThanksAndLeave();
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-w-md",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
					className: "font-heading",
					children: "Merci pour votre avis"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: REVIEW_PUBLICATION_RULE })] }),
				!isOwnerReview && sitId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WalkAfterSit, { sitId }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-lg border border-border bg-muted/40 p-4 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-foreground",
							children: "Vous avez apprécié votre expérience Guardiens ? Un avis Google nous aide à nous faire connaître et à soutenir la communauté."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							variant: "outline",
							className: "w-full",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: GOOGLE_REVIEW_URL,
								target: "_blank",
								rel: "noopener noreferrer",
								onClick: () => {
									trackEvent("google_review_link_clicked", { metadata: { source: "review_thanks" } });
								},
								children: "Laisser un avis Google"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-muted-foreground",
							children: "Facultatif, sans incidence sur votre avis Guardiens."
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogFooter, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					onClick: closeThanksAndLeave,
					children: "Fermer"
				}) })
			]
		})
	});
	if (alreadyReviewed) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-2xl space-y-5 p-4 pb-16 md:p-10",
		"data-testid": "review-done",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
				name: "robots",
				content: "noindex, nofollow"
			}) }),
			heroCard,
			myReview && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-2 rounded-[18px] border border-border bg-card p-5",
				"data-testid": "review-mine",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[15px] font-semibold text-foreground",
						children: ["Votre avis sur ", otherName]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StarRating, {
						value: myReview.overall_rating || 0,
						onChange: () => {},
						size: "sm",
						readonly: true
					}),
					myReview.comment && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[16px] leading-relaxed text-foreground",
						children: [
							"« ",
							myReview.comment,
							" »"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "flex items-center gap-2 text-[14px] font-semibold text-primary",
						"data-testid": "review-state",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
							className: "h-4 w-4 shrink-0",
							"aria-hidden": true
						}), reviewStateLine(myReview, otherName)]
					})
				]
			}),
			otherReview && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-2 rounded-[18px] bg-muted/50 p-5",
				"data-testid": "review-theirs",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[15px] font-semibold text-foreground",
						children: [
							"L'avis de ",
							otherName,
							" sur vous"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StarRating, {
						value: otherReview.overall_rating || 0,
						onChange: () => {},
						size: "sm",
						readonly: true
					}),
					otherReview.comment && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[16px] leading-relaxed text-foreground",
						children: [
							"« ",
							otherReview.comment,
							" »"
						]
					})
				]
			}),
			isOwnerReview ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				"data-testid": "review-next",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[13px] font-bold uppercase tracking-[0.12em] text-primary",
						children: "Et ensuite"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-heading text-[24px] leading-tight text-foreground",
						children: "Vos prochaines dates"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[16px] text-foreground/85",
						children: canProposeFirst(myReview) ? `La même maison, les mêmes animaux : votre annonce est reprise. Vous pouvez la proposer d'abord à ${otherName}.` : "La même maison, les mêmes animaux : votre annonce est reprise, vous changez les dates et ce qui a bougé."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						className: "h-[52px] w-full rounded-full text-[16px] md:w-auto md:px-10",
						onClick: () => {
							trackEvent("review_next_dates_clicked", { metadata: { sit_id: sitId } });
							setNextDatesOpen(true);
						},
						"data-testid": "review-next-dates",
						...pinceauProps("Choisir mes prochaines dates"),
						children: "Choisir mes prochaines dates"
					}),
					user && sitId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NextDatesSheet, {
						open: nextDatesOpen,
						onOpenChange: setNextDatesOpen,
						sourceSitId: sitId,
						userId: user.id,
						sitter: reviewee?.id ? {
							id: reviewee.id,
							firstName: formatFirstName(reviewee.first_name) || ""
						} : null,
						canProposeFirst: canProposeFirst(myReview)
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				"data-testid": "review-next",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[13px] font-bold uppercase tracking-[0.12em] text-primary",
					children: "Et ensuite"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					variant: "outline",
					className: "h-[52px] w-full rounded-full text-[16px] md:w-auto md:px-10",
					...lavisProps(),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/annonces",
						children: "Voir les gardes près de chez vous"
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: `/sits/${sitId}`,
				className: "inline-flex min-h-11 items-center text-[15px] text-muted-foreground underline underline-offset-4",
				children: "Voir la garde"
			}),
			thanksDialog
		]
	});
	if (endOutcome) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-2xl space-y-5 p-4 pb-16 md:p-10",
		"data-testid": "sit-end-page",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
				name: "robots",
				content: "noindex, nofollow"
			}) }),
			heroCard,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitEndOutcome, {
				result: endOutcome,
				sitId,
				otherName
			})
		]
	});
	if (user && endRows === void 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-2xl space-y-5 p-4 md:p-10",
		children: [heroCard, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-muted-foreground",
			children: "Chargement…"
		})]
	});
	const gate = user ? endGate(endRows ?? null, user.id) : { kind: "form" };
	if (gate.kind !== "form") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-2xl space-y-5 p-4 pb-16 md:p-10",
		"data-testid": "sit-end-page",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
				name: "robots",
				content: "noindex, nofollow"
			}) }),
			heroCard,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitEndCheck, {
				sitId,
				gate,
				otherName,
				onHappened: () => setEndRows((rows) => [...(rows ?? []).filter((r) => r.user_id !== user.id), {
					user_id: user.id,
					answer: "happened",
					new_start_date: null,
					new_end_date: null
				}]),
				onDone: setEndOutcome
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "p-4 md:p-10 max-w-2xl mx-auto pb-32",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
				name: "robots",
				content: "noindex, nofollow"
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: `/sits/${sitId}`,
				className: "hidden md:inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), " Retour"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mb-6",
				children: heroCard
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-heading text-[26px] leading-tight text-foreground mb-1",
				children: "Comment s'est passée la garde ?"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground mb-6",
				children: intro.subtitle
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-6 scroll-mt-28",
				id: "review-field-note",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "text-sm font-medium mb-2 block",
						children: "Note globale"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StarRating, {
						value: overallRating,
						onChange: setOverallRating,
						size: "lg"
					}),
					noteFromEmail > 0 && overallRating === noteFromEmail && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-[13px] text-muted-foreground",
						children: "Note posée depuis l'email, modifiable."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
				className: "mb-6 rounded-xl border border-border px-4 py-1",
				"data-testid": "review-criteria",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", {
					className: "flex min-h-[52px] cursor-pointer items-center text-[16px] font-semibold",
					children: ["Détailler par critère ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "ml-2 font-normal text-muted-foreground text-sm",
						children: "facultatif"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-4 pb-4",
					children: criteria.map((criterion) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-sm text-muted-foreground",
							children: criterion.label
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StarRating, {
							value: subRatings[criterion.key] || 0,
							onChange: (value) => setSubRatings((prev) => ({
								...prev,
								[criterion.key]: value
							})),
							size: "sm"
						})]
					}, criterion.key))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-6 scroll-mt-28",
				id: "review-field-recommend",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					className: "text-sm font-medium mb-2 block",
					children: intro.recommendation
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setWouldRecommend(true),
						className: `flex items-center gap-2 px-4 py-3 min-h-[44px] rounded-lg border text-sm font-medium transition-colors ${wouldRecommend === true ? "bg-accent text-primary border-primary/30" : "border-border text-muted-foreground hover:bg-accent"}`,
						children: "Oui"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setWouldRecommend(false),
						className: `flex items-center gap-2 px-4 py-3 min-h-[44px] rounded-lg border text-sm font-medium transition-colors ${wouldRecommend === false ? "bg-destructive/10 border-destructive/30 text-destructive" : "border-border text-muted-foreground hover:bg-accent"}`,
						children: "Non"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
				className: "mb-8 rounded-xl border border-border px-4 py-1",
				"data-testid": "review-badges",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", {
					className: "flex min-h-[52px] cursor-pointer items-center text-[16px] font-semibold",
					children: ["Écussons ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "ml-2 font-normal text-muted-foreground text-sm",
						children: "jusqu'à trois, facultatif"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "pb-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BadgeSelector, {
						target: isOwnerReview ? "gardien" : "proprio",
						selected: selectedBadges,
						onChange: setSelectedBadges,
						max: 3
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm font-medium mb-2 block",
						children: [
							isOwnerReview ? "Un mot pour les prochains propriétaires" : "Un mot pour les prochains gardiens",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-muted-foreground font-normal",
								children: [
									"(",
									20,
									" signes au moins)"
								]
							})
						]
					}),
					sitId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaReviewDraftBubble, {
						sitId,
						conversationId,
						role: isOwnerReview ? "owner" : "sitter",
						subRatings,
						comment,
						selectedBadges,
						onDraft: (draft) => {
							setComment(draft);
							setUsedAlmaDraft(true);
						}
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						id: "review-field-comment",
						value: comment,
						onChange: (e) => {
							setComment(e.target.value);
							if (usedAlmaDraft) setUsedAlmaDraft(false);
						},
						placeholder: intro.placeholder,
						rows: 6,
						className: "scroll-mt-28 text-sm"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: `text-xs mt-1 ${comment.trim().length >= 20 ? "text-primary" : "text-muted-foreground"}`,
						children: comment.trim().length >= 20 ? "C'est bon." : `${comment.trim().length}/20 signes au moins`
					})
				]
			}),
			thanksDialog,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[13px] text-muted-foreground mb-2",
				children: REVIEW_PUBLICATION_RULE
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
				className: "rounded-lg bg-muted/40 border border-border px-3 py-1 mb-8",
				"data-testid": "review-legal",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
					className: "flex min-h-11 cursor-pointer items-center text-[13px] text-muted-foreground underline underline-offset-4",
					children: "Règles des avis"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-[12px] text-muted-foreground leading-relaxed pb-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Informations légales :" }),
						" En soumettant cet avis, vous acceptez qu'il soit publié sur la plateforme, conformément aux articles L. 111-7-2 du Code de la consommation et au décret n° 2017-1436 relatif aux obligations d'information sur les avis en ligne. Système « double aveugle » : chaque avis est publié dès que les deux parties ont déposé le leur, ou au plus tard ",
						14,
						" jours après son dépôt. L'équipe Guardiens peut masquer un avis contraire aux règles de la communauté. Vos données sont traitées sur la base de l'intérêt légitime (art. 6.1.f RGPD). L'autre partie sera notifiée par e-mail de votre dépôt d'avis, sans en voir le contenu avant publication. Vous disposez d'un droit d'accès, de rectification et de suppression (contact@guardiens.fr)."
					]
				})]
			})
		]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed bottom-[calc(var(--bottom-nav-h,0px)+var(--cookie-banner-h,0px))] md:bottom-[var(--cookie-banner-h,0px)] left-0 right-0 md:left-64 bg-card border-t border-border p-4 z-40 pb-[max(1rem,env(safe-area-inset-bottom))]",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-2xl mx-auto",
			children: [showMissing && missing.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mb-2 text-center text-[14px] text-foreground",
				"data-testid": "review-missing",
				children: ["Il manque : ", missing.map((m) => m.label).join(", ")]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				className: "w-full h-12 text-base font-semibold",
				onClick: handleSubmit,
				disabled: submitting,
				...pinceauProps("Envoyer mon avis"),
				children: submitting ? "Envoi..." : "Envoyer mon avis"
			})]
		})
	})] });
};
//#endregion
export { LeaveReview as default };
