import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { s as useParams$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { o as pinceauProps } from "./lookPreview-BVTqDLEb.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as ChevronLeft } from "../_libs/lucide-react33.mjs";
import { t as Lock } from "../_libs/lucide-react101.mjs";
import { t as Video } from "../_libs/lucide-react162.mjs";
import { t as avatarImageUrl } from "./storageImage-nyidlxFN.mjs";
import { r as useHideBottomNav } from "./ChromeVisibility-CwQs55Sr.mjs";
import { t as formatFirstName } from "./formatFirstName-BSQ3QQx9.mjs";
import { i as callView, l as joinOpensAt, s as hourLabel, u as relativeWhen } from "./videoCall-CciFqyb2.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/VideoCall-qbQoyk0O.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot VID1 (17/12/2026) : écran d'avant-appel, /appel/:callId. Le créneau,
* avec qui, des idées pour l'appel, puis « Entrer dans l'appel » : la
* fonction video-room rend l'adresse de la salle Jitsi de l'appel (VID2,
* 19/12/2026, à la place de Daily). L'appel se tient dans un nouvel onglet (la caméra est
* fermée aux pages de guardiens.fr par leur Permissions-Policy).
*/
function callTips(context) {
	if (context === "garde") return "Un tour de la maison, les animaux qui disent bonjour, l'arrivée et la remise des clés.";
	if (context === "entraide") return "Le lieu, le moment, ce qu'il faut prévoir pour le coup de main.";
	return "Quelques mots sur vous deux et sur ce qui vous a amenés à échanger.";
}
function roomFailureText(reason, otherFirstName) {
	if (reason === "too_early") return "La salle n'est pas encore ouverte. Elle s'ouvre 10 minutes avant l'heure prévue.";
	if (reason === "too_late") return "Le créneau de cet appel est passé. Proposez un autre moment dans la conversation.";
	if (reason === "not_accepted") return `L'appel attend encore la réponse de ${otherFirstName}.`;
	if (reason === "not_participant") return "Cet appel est réservé aux deux membres de la conversation.";
	return `La salle vidéo est indisponible pour le moment. Prévenez ${otherFirstName} dans la conversation.`;
}
var VideoCall = () => {
	const { callId } = useParams$1();
	const { user } = useAuth();
	useHideBottomNav(true);
	const [call, setCall] = (0, import_react.useState)(null);
	const [loaded, setLoaded] = (0, import_react.useState)(false);
	const [other, setOther] = (0, import_react.useState)(null);
	const [context, setContext] = (0, import_react.useState)("autre");
	const [place, setPlace] = (0, import_react.useState)(null);
	const [joining, setJoining] = (0, import_react.useState)(false);
	const [failure, setFailure] = (0, import_react.useState)(null);
	const [, setTick] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		const t = window.setInterval(() => setTick((n) => n + 1), 3e4);
		return () => window.clearInterval(t);
	}, []);
	(0, import_react.useEffect)(() => {
		if (!callId || !user) return;
		let alive = true;
		(async () => {
			const { data } = await supabase.from("video_calls").select("id, conversation_id, proposer_id, invitee_id, slot_at, is_now, duration_min, note, status, created_at").eq("id", callId).maybeSingle();
			if (!alive) return;
			const row = data ?? null;
			setCall(row);
			setLoaded(true);
			if (!row) return;
			const otherId = row.proposer_id === user.id ? row.invitee_id : row.proposer_id;
			const [{ data: prof }, { data: conv }] = await Promise.all([supabase.from("public_profiles").select("first_name, avatar_url").eq("id", otherId).maybeSingle(), supabase.from("conversations").select("sit_id, small_mission_id").eq("id", row.conversation_id).maybeSingle()]);
			if (!alive) return;
			setOther(prof ?? null);
			const c = conv;
			setContext(c?.sit_id ? "garde" : c?.small_mission_id ? "entraide" : "autre");
			if (c?.sit_id) {
				const { data: sit } = await supabase.from("sits").select("title").eq("id", c.sit_id).maybeSingle();
				if (alive) setPlace(sit?.title ?? null);
			}
		})();
		return () => {
			alive = false;
		};
	}, [callId, user]);
	const otherName = formatFirstName(other?.first_name ?? "") || "votre contact";
	const view = call && user ? callView(call, user.id) : null;
	const backTo = call ? `/messages/${call.conversation_id}` : "/messages";
	const enter = async () => {
		if (!call || joining) return;
		setJoining(true);
		setFailure(null);
		const tab = window.open("about:blank", "_blank");
		try {
			const { data, error } = await supabase.functions.invoke("video-room", { body: { call_id: call.id } });
			const reason = data?.reason ?? null;
			const url = data?.url ?? null;
			if (error || !url) {
				tab?.close();
				setFailure(roomFailureText(reason, otherName));
				trackEvent("video_call_room_failed", { metadata: { reason: reason ?? "error" } });
				return;
			}
			trackEvent("video_call_room_opened", { metadata: { now: call.is_now } });
			if (tab) tab.location.href = url;
			else window.location.assign(url);
		} finally {
			setJoining(false);
		}
	};
	const label = "Entrer dans l'appel";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto flex min-h-[100dvh] max-w-xl flex-col bg-background px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))]",
		"data-testid": "video-call-page",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
				title: "Appel vidéo",
				description: "Votre appel vidéo sur Guardiens.",
				noindex: true,
				nofollow: true,
				noCanonical: true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex h-[60px] items-center",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: backTo,
					className: "-ml-2 flex min-h-[44px] items-center gap-1 px-2 text-[17px] font-semibold text-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, {
						className: "h-6 w-6",
						"aria-hidden": "true"
					}), "Conversation"]
				})
			}),
			!loaded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-10 text-center text-muted-foreground",
				children: "Chargement de l'appel…"
			}) : !call || !view ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-10 space-y-4 text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-heading text-[26px] font-semibold",
						children: "Cet appel est introuvable"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[16px] text-muted-foreground",
						children: "Il a peut-être été remplacé par une autre proposition."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/messages",
						className: "inline-flex min-h-[48px] items-center font-semibold text-primary underline underline-offset-4",
						children: "Revenir aux messages"
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "m-0 text-[13px] font-bold tracking-[0.12em] text-primary",
							children: ["APPEL VIDÉO", call.is_now ? " · MAINTENANT" : ` · ${hourLabel(new Date(call.slot_at)).toUpperCase()}`]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
							className: "m-0 font-heading text-[28px] font-semibold leading-tight",
							children: ["Avec ", otherName]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "m-0 text-[16px] text-muted-foreground",
							children: [place ? `${place} · ` : "", call.is_now ? "maintenant" : relativeWhen(new Date(call.slot_at))]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-5 flex h-[230px] flex-col items-center justify-center gap-3 rounded-[22px] bg-[#2B2A25] text-[#FAF8F5]",
					children: [other?.avatar_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: avatarImageUrl(other.avatar_url, 192),
						alt: "",
						width: 96,
						height: 96,
						className: "h-24 w-24 rounded-full object-cover"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "flex h-24 w-24 items-center justify-center rounded-full bg-[#C9B8A3] font-heading text-[40px]",
						"aria-hidden": "true",
						children: otherName.charAt(0).toUpperCase()
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "flex items-center gap-2 text-[15px]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, {
							className: "h-4 w-4",
							"aria-hidden": "true"
						}), otherName]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 space-y-2 rounded-[18px] border border-border bg-card px-4 py-3.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "m-0 font-heading text-[18px] font-semibold",
						children: "Idées pour l'appel"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "m-0 text-[16px] leading-relaxed text-foreground/85",
						children: callTips(context)
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-4 flex items-start gap-2.5 text-[15px] leading-relaxed text-muted-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, {
						className: "mt-0.5 h-5 w-5 shrink-0 text-primary",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"data-testid": "video-call-howto",
						children: "La première personne arrivée ouvre la salle en se connectant avec Google, GitHub ou Facebook (c'est le service de visio qui le demande). L'autre entre ensuite d'un toucher. Votre navigateur demande l'accès à la caméra et au micro en entrant."
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-auto space-y-3 pt-6",
					children: [
						failure && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							role: "alert",
							className: "m-0 rounded-xl bg-destructive/10 px-3 py-2 text-[15px] text-destructive",
							"data-testid": "video-call-failure",
							children: failure
						}),
						view === "open" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							className: "h-[58px] w-full rounded-full text-[18px]",
							disabled: joining,
							onClick: enter,
							"data-testid": "video-call-enter",
							...pinceauProps(label),
							children: joining ? "Ouverture de la salle…" : label
						}) : view === "planned" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "m-0 text-center text-[16px] text-foreground/85",
							"data-testid": "video-call-opens",
							children: [
								"La salle s'ouvre à ",
								hourLabel(joinOpensAt(call)),
								". Revenez ici à l'heure, ou depuis le rappel."
							]
						}) : view === "to_answer" || view === "waiting" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "m-0 text-center text-[16px] text-foreground/85",
							children: view === "to_answer" ? `Répondez à ${otherName} dans la conversation.` : `L'appel attend la réponse de ${otherName}.`
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "m-0 text-center text-[16px] text-foreground/85",
							children: "Ce créneau est passé. Un autre moment se propose dans la conversation."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: backTo,
							className: "mx-auto flex min-h-[44px] w-fit items-center text-[16px] text-muted-foreground",
							children: "Revenir à la conversation"
						})
					]
				})
			] })
		]
	});
};
//#endregion
export { callTips, VideoCall as default, roomFailureText };
