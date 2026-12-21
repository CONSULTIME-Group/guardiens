import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { a as useLocation$1, c as useSearchParams, o as useNavigate$1, r as Navigate, s as useParams$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as Skeleton } from "./skeleton-DiZLvPFt.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { C as outingState, D as settingLabel, E as placesLine, O as takenLine, S as outingShareUrl, b as outingPlaceLine, f as feeLabel, g as outingDateLabel, h as outingCategory, n as JOIN_REFUSAL, p as joinSourceFromSearch, s as OUTING_COPY, w as outingTagLabel, x as outingShareText, y as outingPath } from "./outings-qYWPA0yY.mjs";
import { r as useHideBottomNav } from "./ChromeVisibility-CwQs55Sr.mjs";
import { a as startConversationAndNavigate } from "./conversation-CF0uIE-S.mjs";
import { t as capitalizeFirstName } from "./displayName-Cn8PBXP8.mjs";
import { o as sitterProfileHref } from "./sitterProfileV2-D6IaRP12.mjs";
import { t as ReportButton } from "./ReportButton-BUKUsy-t.mjs";
import { t as useOutingsEnabled } from "./useOutingsEnabled-DEeBun9T.mjs";
import { a as fetchOutingAttendees, c as joinOuting, i as fetchMyOutingStatus, l as leaveOuting, o as fetchOutingBySlug, t as cancelOuting, u as removeOutingAttendee } from "./outingsData-BDuefYUl.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/SortieDetail-CP_eixrn.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var JOIN_PARAM = "je-viens";
var memberSince = (iso) => {
	if (!iso) return null;
	const d = new Date(iso);
	if (Number.isNaN(d.getTime())) return null;
	return `Membre depuis ${new Intl.DateTimeFormat("fr-FR", {
		month: "long",
		year: "numeric"
	}).format(d)}`;
};
var Banner = ({ tone, title, children }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	role: "status",
	className: `flex flex-col gap-1 rounded-2xl px-4 py-3.5 ${tone === "ok" ? "bg-primary/10" : "bg-accent/40"}`,
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: `text-[17px] font-semibold ${tone === "ok" ? "text-primary" : ""}`,
		children: title
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm leading-relaxed",
		children
	})]
});
var Fact = ({ label, value }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "rounded-[14px] border border-border bg-card px-3.5 py-3",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
		className: "text-xs font-medium uppercase tracking-wide text-muted-foreground",
		children: label
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
		className: "mt-1 text-[15px] font-semibold leading-snug",
		children: value
	})]
});
/** Lot SORT1 : fiche d'une sortie, lisible sans compte et hors index. */
var SortieDetail = () => {
	const { slug = "" } = useParams$1();
	const { enabled, loading: gateLoading } = useOutingsEnabled();
	const { user, isAuthenticated } = useAuth();
	const navigate = useNavigate$1();
	const location = useLocation$1();
	const [searchParams, setSearchParams] = useSearchParams();
	const [outing, setOuting] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [failed, setFailed] = (0, import_react.useState)(false);
	const [myStatus, setMyStatus] = (0, import_react.useState)(null);
	const [attendees, setAttendees] = (0, import_react.useState)([]);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [cancelOpen, setCancelOpen] = (0, import_react.useState)(false);
	const [cancelNote, setCancelNote] = (0, import_react.useState)("");
	const viewed = (0, import_react.useRef)(false);
	const autoJoined = (0, import_react.useRef)(false);
	useHideBottomNav(true);
	const source = joinSourceFromSearch(location.search);
	const justPublished = searchParams.get("publiee") === "1";
	const justUpdated = searchParams.get("modifiee") === "1";
	const isOrganizer = !!user?.id && outing?.organizer_id === user.id;
	const load = (0, import_react.useCallback)(async () => {
		const { data, error } = await fetchOutingBySlug(slug);
		setOuting(data);
		setFailed(!!error);
		setLoading(false);
		return data;
	}, [slug]);
	const loadMine = (0, import_react.useCallback)(async (o) => {
		if (!o || !user?.id) return;
		if (o.organizer_id === user.id) {
			const { data } = await fetchOutingAttendees(o.id);
			setAttendees(data);
		} else setMyStatus(await fetchMyOutingStatus(o.id));
	}, [user?.id]);
	(0, import_react.useEffect)(() => {
		if (!enabled) return;
		let cancelled = false;
		load().then((o) => {
			if (!cancelled) loadMine(o);
		});
		return () => {
			cancelled = true;
		};
	}, [
		enabled,
		load,
		loadMine
	]);
	(0, import_react.useEffect)(() => {
		if (!outing || viewed.current) return;
		viewed.current = true;
		trackEvent("outing_viewed", {
			source,
			metadata: {
				outing: outing.id,
				signed_in: isAuthenticated,
				state: outingState(outing)
			}
		});
	}, [
		outing,
		source,
		isAuthenticated
	]);
	const join = (0, import_react.useCallback)(async () => {
		if (!outing || busy) return;
		if (!isAuthenticated) {
			const back = `${outingPath(outing.slug)}?via=${source === "site" ? "site" : new URLSearchParams(location.search).get("via")}&${JOIN_PARAM}=1`;
			trackEvent("outing_join_needs_account", {
				source,
				metadata: { outing: outing.id }
			});
			navigate(`/inscription?redirect=${encodeURIComponent(back)}`);
			return;
		}
		setBusy(true);
		const result = await joinOuting(outing.id, source);
		setBusy(false);
		if (!result.ok) {
			toast.error(JOIN_REFUSAL[result.reason ?? ""] ?? "L'inscription a échoué. Réessayez dans un instant.");
			await load();
			return;
		}
		trackEvent("outing_joined", {
			source,
			metadata: { outing: outing.id }
		});
		setMyStatus("going");
		await load();
	}, [
		outing,
		busy,
		isAuthenticated,
		source,
		location.search,
		navigate,
		load
	]);
	(0, import_react.useEffect)(() => {
		if (autoJoined.current || !outing || !isAuthenticated || isOrganizer) return;
		if (searchParams.get(JOIN_PARAM) !== "1") return;
		autoJoined.current = true;
		const next = new URLSearchParams(searchParams);
		next.delete(JOIN_PARAM);
		setSearchParams(next, { replace: true });
		if (myStatus !== "going") join();
	}, [
		outing,
		isAuthenticated,
		isOrganizer,
		searchParams,
		setSearchParams,
		myStatus,
		join
	]);
	if (gateLoading || enabled && loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto flex max-w-2xl flex-col gap-4 p-5",
		"aria-busy": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-10 w-40" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-60 w-full rounded-[20px]" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-24 w-full rounded-2xl" })
		]
	});
	if (!enabled) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, {
		to: "/petites-missions",
		replace: true
	});
	if (!outing) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto flex max-w-2xl flex-col gap-4 px-5 py-10",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
				title: "Sortie indisponible",
				description: "Cette sortie est indisponible.",
				noindex: true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-heading text-2xl font-bold",
				children: failed ? "Lecture impossible pour le moment" : "Cette sortie est indisponible"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-base",
				children: "D'autres sorties vous attendent près de chez vous."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				className: "h-12 self-start rounded-2xl",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/sorties",
					children: "Voir les sorties"
				})
			})
		]
	});
	const category = outingCategory(outing.category);
	const state = outingState(outing);
	const organizerName = capitalizeFirstName(outing.organizer_first_name) || "L'organisateur";
	const since = memberSince(outing.organizer_member_since);
	const setting = settingLabel(outing.setting);
	const going = myStatus === "going";
	const shareUrl = outingShareUrl(outing.slug, window.location.origin);
	const leave = async () => {
		if (busy) return;
		setBusy(true);
		const result = await leaveOuting(outing.id);
		setBusy(false);
		if (!result.ok) {
			toast.error("La place reste réservée : réessayez dans un instant.");
			return;
		}
		trackEvent("outing_left", { metadata: { outing: outing.id } });
		setMyStatus("left");
		await load();
	};
	const share = async () => {
		trackEvent("outing_link_shared", { metadata: {
			outing: outing.id,
			by: isOrganizer ? "organizer" : "visitor"
		} });
		const text = outingShareText(outing);
		try {
			if (navigator.share) {
				await navigator.share({
					title: outing.title,
					text,
					url: shareUrl
				});
				return;
			}
			await navigator.clipboard.writeText(`${text} ${shareUrl}`);
			toast.success("Lien copié, prêt à envoyer.");
		} catch {}
	};
	const remove = async (attendee) => {
		if (busy) return;
		setBusy(true);
		const result = await removeOutingAttendee(outing.id, attendee.user_id);
		setBusy(false);
		if (!result.ok) {
			toast.error("Le retrait a échoué. Réessayez dans un instant.");
			return;
		}
		trackEvent("outing_attendee_removed", { metadata: { outing: outing.id } });
		await load().then(loadMine);
	};
	const confirmCancel = async () => {
		if (busy) return;
		setBusy(true);
		const result = await cancelOuting(outing.id, cancelNote);
		setBusy(false);
		if (!result.ok) {
			toast.error("L'annulation a échoué. Réessayez dans un instant.");
			return;
		}
		trackEvent("outing_cancelled", { metadata: {
			outing: outing.id,
			attendees: attendees.length
		} });
		setCancelOpen(false);
		await load();
	};
	const write = (otherUserId) => startConversationAndNavigate({
		otherUserId,
		context: "helper_inquiry"
	}, navigate);
	const bars = Array.from({ length: outing.capacity }, (_, i) => i < outing.taken);
	let stickyLabel = `${placesLine(outing)} · ${feeLabel(outing.participation_eur)}`;
	let stickySub = outingDateLabel(outing.starts_at);
	if (state === "cancelled") stickyLabel = "Sortie annulée";
	else if (state === "past") stickyLabel = "Sortie passée";
	else if (going) stickyLabel = OUTING_COPY.going;
	else if (isOrganizer) {
		stickyLabel = placesLine(outing);
		stickySub = takenLine(outing.taken);
	} else if (!isAuthenticated) stickySub = "Compte gratuit, créé en une étape";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto flex min-h-full w-full max-w-2xl flex-col",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
				title: `${outing.title}, ${outingDateLabel(outing.starts_at).toLowerCase()}`,
				description: `${placesLine(outing)}. ${feeLabel(outing.participation_eur)}. ${outingPlaceLine(outing)}.`,
				path: outingPath(outing.slug),
				noindex: true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-1 flex-col gap-5 px-5 pb-6 pt-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/sorties",
							className: "flex min-h-11 items-center gap-1.5 text-[15px] font-medium no-underline",
							children: "← Sorties"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "outline",
							onClick: share,
							className: "h-11 rounded-full px-3.5 text-sm",
							children: "Partager"
						})]
					}),
					justPublished && isOrganizer && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Banner, {
						tone: "ok",
						title: OUTING_COPY.published,
						children: OUTING_COPY.shareBody
					}),
					justUpdated && isOrganizer && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Banner, {
						tone: "ok",
						title: OUTING_COPY.updated,
						children: OUTING_COPY.editIntro
					}),
					!isAuthenticated && state === "open" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Banner, {
						tone: "ok",
						title: `${organizerName} vous invite`,
						children: "Guardiens réunit les gens du coin autour de gardes, de coups de main et de sorties. Guardiens est gratuit."
					}),
					going && state !== "cancelled" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Banner, {
						tone: "ok",
						title: "Vous venez",
						children: [
							"Votre place est réservée. ",
							organizerName,
							" vous donne le rendez-vous par message."
						]
					}),
					state === "cancelled" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Banner, {
						tone: "info",
						title: "Sortie annulée",
						children: outing.cancel_note ? `${organizerName} a écrit : « ${outing.cancel_note} »` : "D'autres sorties vous attendent près de chez vous."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex justify-center rounded-[20px] bg-accent/30 p-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: category.art,
							alt: category.alt,
							width: 240,
							height: 240,
							className: "h-60 w-60 object-contain"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs font-semibold uppercase tracking-wider text-muted-foreground",
								children: ["Sortie · ", outingTagLabel(outing)]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "font-heading text-[30px] font-bold leading-tight",
								children: outing.title
							}),
							outing.description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "whitespace-pre-line text-base leading-relaxed",
								children: outing.description
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
						className: "grid grid-cols-2 gap-2.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
								label: "Quand",
								value: outingDateLabel(outing.starts_at)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
								label: "Où",
								value: outingPlaceLine(outing)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
								label: "Participation",
								value: feeLabel(outing.participation_eur).replace("Participation : ", "")
							}),
							setting && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
								label: "Cadre",
								value: setting
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-3 rounded-2xl border border-border bg-card p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-baseline justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[17px] font-semibold",
								"data-testid": "outing-places",
								children: state === "cancelled" ? "Sortie annulée" : placesLine(outing)
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: takenLine(outing.taken)
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							role: "img",
							"aria-label": `${outing.taken} places prises sur ${outing.capacity}`,
							className: "grid gap-1.5",
							style: { gridTemplateColumns: `repeat(${Math.min(outing.capacity, 10)}, minmax(0, 1fr))` },
							children: bars.map((taken, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `h-2.5 rounded-full ${taken ? "bg-primary" : "border border-dashed border-input bg-card"}` }, i))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							"aria-hidden": "true",
							className: "flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full bg-primary/10 font-heading text-[22px] font-bold text-primary",
							children: organizerName.charAt(0)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex min-w-0 flex-1 flex-col gap-0.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-medium uppercase tracking-wide text-muted-foreground",
									children: "Proposée par"
								}),
								isOrganizer ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-base font-semibold",
									children: "Vous"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: sitterProfileHref(outing.organizer_id, "sortie"),
									className: "inline-flex min-h-11 items-center text-base font-semibold underline-offset-4 hover:underline",
									children: organizerName
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground",
									children: [since, outing.organizer_identity_verified ? "Identité vérifiée" : null].filter(Boolean).join(" · ")
								})
							]
						})]
					}),
					isOrganizer && state !== "cancelled" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "flex flex-col gap-3 rounded-2xl bg-accent/30 p-4",
						"data-testid": "outing-organizer",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-[17px] font-semibold",
								children: OUTING_COPY.shareTitle
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "break-all rounded-xl bg-card px-3 py-2.5 text-sm",
								children: shareUrl
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								onClick: share,
								className: "h-12 rounded-2xl text-base",
								children: "Envoyer le lien"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm leading-relaxed",
								children: OUTING_COPY.shareBody
							})
						]
					}),
					isOrganizer && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "flex flex-col gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
								className: "text-lg font-semibold",
								children: [
									"Inscrits (",
									attendees.length,
									")"
								]
							}),
							attendees.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[15px] text-muted-foreground",
								children: "Les premières inscriptions arrivent souvent par le lien envoyé à vos proches."
							}),
							attendees.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col gap-2.5 rounded-2xl border border-border bg-card p-3.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: sitterProfileHref(a.user_id, "sortie"),
									className: "inline-flex min-h-11 items-center text-base font-semibold underline-offset-4 hover:underline",
									children: capitalizeFirstName(a.first_name) || "Un membre"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground",
									children: [memberSince(a.member_since), a.identity_verified ? "Identité vérifiée" : null].filter(Boolean).join(" · ")
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										type: "button",
										variant: "outline",
										onClick: () => write(a.user_id),
										className: "h-11 rounded-xl",
										children: OUTING_COPY.write
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										type: "button",
										variant: "outline",
										disabled: busy || state !== "open" && state !== "full",
										onClick: () => remove(a),
										className: "h-11 rounded-xl",
										children: "Retirer de la sortie"
									})]
								})]
							}, a.user_id)),
							(state === "open" || state === "full") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									asChild: true,
									variant: "outline",
									className: "h-12 rounded-2xl",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: `/sorties/proposer?modifier=${outing.slug}`,
										children: OUTING_COPY.edit
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "button",
									variant: "outline",
									onClick: () => setCancelOpen(true),
									className: "h-12 rounded-2xl",
									children: "Annuler la sortie"
								})]
							}),
							(state === "past" || state === "cancelled") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								className: "h-12 rounded-2xl text-base",
								"data-testid": "outing-repropose",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: `/sorties/proposer?depuis=${outing.slug}`,
									children: OUTING_COPY.repropose
								})
							})
						]
					}),
					!isOrganizer && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-1.5 rounded-2xl bg-accent/30 p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[15px] font-semibold",
							children: "Comment ça se passe"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm leading-relaxed",
							children: isAuthenticated ? OUTING_COPY.how : `${OUTING_COPY.how} ${OUTING_COPY.guest}`
						})]
					}),
					!isOrganizer && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportButton, {
						targetId: outing.id,
						targetType: "outing",
						variant: "profile-link"
					})
				]
			}),
			!(isOrganizer && state !== "open" && state !== "full") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sticky bottom-0 z-20 flex items-center gap-3 border-t border-border bg-card px-5 pb-4 pt-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex min-w-0 flex-1 flex-col gap-0.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[15px] font-semibold",
							children: stickyLabel
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[13px] text-muted-foreground",
							children: stickySub
						})]
					}),
					state === "open" && !going && !isOrganizer && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						disabled: busy,
						onClick: join,
						className: "h-[52px] rounded-full px-7 text-base",
						"data-testid": "outing-join",
						children: OUTING_COPY.join
					}),
					going && (state === "open" || state === "full") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						disabled: busy,
						onClick: leave,
						className: "h-[52px] rounded-full px-4 text-[15px]",
						children: OUTING_COPY.leave
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						onClick: () => write(outing.organizer_id),
						className: "h-[52px] rounded-full px-5 text-[15px]",
						children: OUTING_COPY.write
					})] }),
					!going && !isOrganizer && state !== "open" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "outline",
						className: "h-[52px] rounded-full px-5 text-[15px]",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/sorties",
							children: "Voir les sorties"
						})
					}),
					isOrganizer && (state === "open" || state === "full") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						onClick: share,
						className: "h-[52px] rounded-full px-5 text-[15px]",
						children: "Envoyer le lien"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: cancelOpen,
				onOpenChange: setCancelOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Annuler cette sortie ?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogDescription, { children: [attendees.length > 0 ? `Les ${attendees.length} inscrits sont prévenus dans leur cloche.` : "La fiche affiche « Sortie annulée ».", " Vous pouvez leur laisser un mot."] })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						value: cancelNote,
						maxLength: 300,
						rows: 3,
						"aria-label": "Un mot pour les inscrits",
						placeholder: "Un imprévu samedi, je la repropose la semaine suivante.",
						onChange: (e) => setCancelNote(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, {
						className: "gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "outline",
							onClick: () => setCancelOpen(false),
							className: "h-11",
							children: "Garder la sortie"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "destructive",
							disabled: busy,
							onClick: confirmCancel,
							className: "h-11",
							children: "Annuler la sortie"
						})]
					})
				] })
			})
		]
	});
};
//#endregion
export { SortieDetail as default };
