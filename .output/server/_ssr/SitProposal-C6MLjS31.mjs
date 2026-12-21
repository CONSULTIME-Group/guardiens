import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { o as useNavigate$1, s as useParams$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { r as storageImageUrl, t as avatarImageUrl } from "./storageImage-nyidlxFN.mjs";
import { a as petsLabel, d as proposalTimeLeft, f as respondSitProposal, i as getSitProposal, l as proposalErrorMessage, o as propertyLabel, u as proposalPeriod } from "./sitProposal-BjgVfnKh.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/SitProposal-C6MLjS31.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot I2 : page d'une proposition de garde privée (/propositions/:id).
*
* Le gardien invité y voit tout ce qu'il faut pour dire oui en confiance :
* photos du logement, dates, lieu, ce qui lui est confié, le mot du
* propriétaire. Il répond par oui, par une question ou par un non avec un
* mot. Le propriétaire y voit sa proposition et son état.
* Données lues par get_sit_proposal (aucune lecture directe d'un brouillon).
*/
var track = (event, metadata) => {
	import("./analytics-B-PSPMub.mjs").then((n) => n.t).then((n) => n.t).then(({ trackEvent }) => trackEvent(event, {
		source: "sit_proposal_page",
		metadata
	}));
};
var primaryBtn = "flex w-full min-h-[48px] items-center justify-center rounded-[99px] bg-primary px-5 text-[15px] font-bold text-primary-foreground hover:bg-primary/90 disabled:opacity-60 transition-colors";
var secondaryBtn = "flex w-full min-h-[46px] items-center justify-center rounded-[99px] border border-border bg-card px-5 text-[14px] font-semibold text-foreground hover:border-primary/50 transition-colors";
var STATE_COPY = {
	applied: "Vous avez dit oui. Le propriétaire confirme la garde avec vous, vous recevez une notification dès que c'est fait.",
	declined: "Vous avez décliné cette proposition. Merci d'avoir répondu.",
	closed: "Cette proposition est close : la garde n'est plus disponible.",
	expired: "Cette proposition a expiré."
};
var OWNER_STATE_COPY = {
	open: "En attente de réponse.",
	applied: "Le gardien a dit oui : sa candidature vous attend dans votre garde, confirmez-la pour valider la garde.",
	declined: "Le gardien a décliné cette proposition.",
	closed: "Proposition close.",
	expired: "Proposition expirée, sans réponse."
};
var SitProposalPage = () => {
	const { id } = useParams$1();
	const navigate = useNavigate$1();
	const [proposal, setProposal] = (0, import_react.useState)(null);
	const [loadError, setLoadError] = (0, import_react.useState)(null);
	const [panel, setPanel] = (0, import_react.useState)(null);
	const [note, setNote] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [actionError, setActionError] = (0, import_react.useState)(null);
	const [allPhotos, setAllPhotos] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!id) return;
		let cancelled = false;
		getSitProposal(id).then((p) => {
			if (cancelled) return;
			setProposal(p);
			if (p.viewer === "sitter") track("sit_proposal_viewed", {
				proposal_id: p.id,
				state: p.state
			});
		}).catch((e) => !cancelled && setLoadError(proposalErrorMessage(e)));
		return () => {
			cancelled = true;
		};
	}, [id]);
	if (loadError) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-[720px] px-4 py-16 text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-heading text-[28px] font-semibold text-foreground",
				children: "Proposition introuvable"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-[15px] text-muted-foreground",
				children: loadError
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/dashboard",
				className: "mt-6 inline-block font-semibold text-primary",
				children: "Retour à mon espace"
			})
		]
	});
	if (!proposal) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "py-16 text-center text-sm text-muted-foreground",
		children: "Chargement…"
	});
	const owner = proposal.owner.first_name || "Le propriétaire";
	const period = proposalPeriod(proposal.sit.start_date, proposal.sit.end_date);
	const timeLeft = proposal.state === "open" ? proposalTimeLeft(proposal.expires_at) : null;
	const confided = petsLabel(proposal.pets);
	const home = propertyLabel(proposal.property);
	const photos = proposal.photos;
	const shownPhotos = allPhotos ? photos : photos.slice(0, 5);
	const isSitter = proposal.viewer === "sitter";
	const facts = [
		{
			label: "Dates",
			value: period
		},
		{
			label: "Lieu",
			value: proposal.sit.city ?? ""
		},
		{
			label: "Ce qui vous est confié",
			value: confided
		},
		{
			label: "Logement",
			value: home
		}
	].filter((f) => f.value);
	const respond = async (accept) => {
		setBusy(true);
		setActionError(null);
		try {
			await respondSitProposal(proposal.id, accept, note);
			track(accept ? "sit_proposal_accepted" : "sit_proposal_declined", { proposal_id: proposal.id });
			setProposal({
				...proposal,
				state: accept ? "applied" : "declined"
			});
			setPanel(null);
		} catch (e) {
			setActionError(proposalErrorMessage(e));
		} finally {
			setBusy(false);
		}
	};
	const askQuestion = async () => {
		track("sit_proposal_question", { proposal_id: proposal.id });
		const { startConversation } = await import("./conversation-CF0uIE-S.mjs").then((n) => n.n).then((n) => n.n);
		const { conversationId } = await startConversation({
			otherUserId: proposal.owner_id,
			context: "sit_application",
			sitId: proposal.sit.id
		});
		if (conversationId) navigate(`/messages?c=${conversationId}`);
		else setActionError("Impossible d'ouvrir la conversation.");
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto w-full max-w-[1120px] px-4 py-8 md:px-8 md:py-10",
		"data-sit-proposal": true,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-label": "Proposition",
				className: "flex flex-wrap items-end justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rounded-full bg-primary/10 px-3 py-1 text-[13px] font-bold text-primary",
								children: isSitter ? "Proposition pour vous" : "Votre proposition"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[13px] text-muted-foreground",
								children: isSitter ? "Visible par vous seulement" : "Garde privée, visible par le gardien invité"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "mt-2 font-heading text-[30px] font-semibold leading-tight text-foreground md:text-[40px]",
							children: proposal.sit.title || (isSitter ? "Une garde vous est proposée" : "Votre garde")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-[16px] text-muted-foreground",
							children: [
								isSitter ? `${owner} vous propose de garder sa maison` : "Vous proposez votre maison",
								period ? ` ${period.charAt(0).toLowerCase()}${period.slice(1)}` : "",
								proposal.sit.city ? `, à ${proposal.sit.city}` : "",
								"."
							]
						})
					]
				}), timeLeft && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[14px] font-semibold text-[#7A5233]",
					children: timeLeft
				})]
			}),
			photos.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-label": "Photos du logement",
				className: "mt-6 grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-3",
				children: [shownPhotos.map((url, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: storageImageUrl(url, i === 0 ? {
						width: 960,
						height: 720
					} : {
						width: 480,
						height: 360
					}),
					alt: i === 0 ? "Photo principale du logement" : `Photo ${i + 1} du logement`,
					loading: i === 0 ? "eager" : "lazy",
					className: `h-full w-full rounded-[16px] bg-muted object-cover ${i === 0 ? "col-span-2 md:row-span-2 aspect-[4/3]" : "aspect-[4/3]"}`
				}, url)), !allPhotos && photos.length > 5 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setAllPhotos(true),
					className: "flex aspect-[4/3] items-center justify-center rounded-[16px] bg-primary/10 text-[15px] font-semibold text-primary",
					children: [
						"Voir les ",
						photos.length,
						" photos"
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-8 flex flex-col gap-8 lg:flex-row lg:items-start",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0 flex-[3] space-y-7",
					children: [
						facts.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
							className: "grid grid-cols-1 gap-x-8 rounded-[18px] border border-border bg-card px-5 sm:grid-cols-2",
							children: facts.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "border-b border-border/60 py-4 last:border-b-0 sm:[&:nth-last-child(-n+2)]:border-b-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
									className: "text-[13px] text-muted-foreground",
									children: f.label
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
									className: "mt-1 text-[16px] font-semibold text-foreground",
									children: f.value
								})]
							}, f.label))
						}),
						proposal.message && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("figure", {
							className: "border-l-2 border-primary pl-5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("blockquote", {
								className: "font-heading text-[19px] italic leading-relaxed text-foreground whitespace-pre-line",
								children: proposal.message
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("figcaption", {
								className: "mt-2 text-[14px] text-muted-foreground",
								children: [owner, ", propriétaire"]
							})]
						}),
						proposal.sit.description && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mb-2 text-[16px] font-bold text-foreground",
							children: "La garde en détail"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "whitespace-pre-line text-[15px] leading-relaxed text-foreground",
							children: proposal.sit.description
						})] }),
						proposal.property?.description && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mb-2 text-[16px] font-bold text-foreground",
							children: "Le logement"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "whitespace-pre-line text-[15px] leading-relaxed text-foreground",
							children: proposal.property.description
						})] })
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
					"aria-label": isSitter ? `Répondre à ${owner}` : "État de la proposition",
					className: "flex-1 lg:sticky lg:top-6",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3 rounded-[22px] border border-border bg-card p-5 shadow-[0_14px_34px_-16px_hsl(var(--foreground)/0.25)]",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-3",
								children: [proposal.owner.avatar_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: avatarImageUrl(proposal.owner.avatar_url, 112),
									alt: "",
									className: "h-14 w-14 rounded-[6px] object-cover shadow-[0_6px_14px_rgba(29,27,22,.14)] -rotate-3"
								}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[16px] font-semibold text-foreground",
											children: owner
										}),
										proposal.owner.identity_verified && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[13px] text-muted-foreground",
											children: "Identité vérifiée"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: `/gardiens/${proposal.owner_id}?tab=proprio`,
											className: "text-[13px] font-semibold text-primary",
											children: "Voir son profil"
										})
									]
								})]
							}),
							!isSitter ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[14px] leading-relaxed text-foreground",
								children: OWNER_STATE_COPY[proposal.state]
							}) : proposal.state !== "open" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[14px] leading-relaxed text-foreground",
								role: "status",
								children: STATE_COPY[proposal.state]
							}) : panel ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										htmlFor: "proposal-note",
										className: "block text-[14px] font-semibold text-foreground",
										children: panel === "accept" ? `Un mot pour ${owner} (facultatif)` : `Un mot pour ${owner}`
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
										id: "proposal-note",
										rows: 4,
										value: note,
										onChange: (e) => setNote(e.target.value.slice(0, 1e3)),
										placeholder: panel === "accept" ? "Avec plaisir, je garderai votre maison avec soin." : "Merci d'avoir pensé à moi, je ne suis pas disponible à ces dates.",
										className: "text-[16px]"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: primaryBtn,
										disabled: busy,
										onClick: () => void respond(panel === "accept"),
										children: busy ? "Envoi…" : panel === "accept" ? "Envoyer mon oui" : "Décliner"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "w-full text-center text-[14px] text-muted-foreground",
										onClick: () => setPanel(null),
										children: "Retour"
									})
								]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: primaryBtn,
									onClick: () => setPanel("accept"),
									children: ["Dire oui à ", owner]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: secondaryBtn,
									onClick: () => void askQuestion(),
									children: ["Poser une question à ", owner]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "w-full text-center text-[14px] text-muted-foreground underline-offset-4 hover:underline",
									onClick: () => setPanel("decline"),
									children: "Décliner avec un mot"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-center text-[13px] leading-relaxed text-muted-foreground",
									children: [
										"Après votre oui, ",
										owner,
										" confirme la garde avec vous, puis vous validez ensemble l'accord de garde. Une rencontre avant la garde, si vous le souhaitez."
									]
								})
							] }),
							actionError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								role: "alert",
								className: "text-[14px] font-medium text-destructive",
								children: actionError
							}),
							!isSitter && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: `/sits/${proposal.sit.id}`,
								className: secondaryBtn,
								children: "Voir ma garde"
							})
						]
					})
				})]
			})
		]
	});
};
//#endregion
export { SitProposalPage as default };
