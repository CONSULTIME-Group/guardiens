import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { o as useNavigate$1, s as useParams$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as MessageSquare } from "../_libs/lucide-react113.mjs";
import { n as logger } from "./logger-Yp1Jdho3.mjs";
import { n as useToast } from "./use-toast-KrvZ-dr_.mjs";
import { a as projetCanonicalUrl, n as classifyProjetLookup, r as isUuid, s as projetStatusCode } from "./projetSeo-DtjZ3kr2.mjs";
import { o as formatCityName } from "./seoTitle-BrQnaD8L.mjs";
import { i as PublicMissionView, n as MissionResponseCard, o as isAuthorOf } from "./ownership-B6ciGp_k.mjs";
import { n as isIndexableProjetMission } from "./missionSeo-Behvb6re.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ProjetDetail-DvlHvHM6.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var PROJET_RESPONSES_ANCHOR = "candidatures";
/**
* Lot X2 : candidatures reçues par le porteur d'un projet participatif.
* Lecture de small_mission_responses du projet (politique « Owner and
* responder can read mission responses »), prénoms et portraits par la vue
* public_profiles, cartes MissionResponseCard en variante « projet ».
*
* Lot X3b (décision du fondateur du 13/10/2026) : « Choisir » une personne
* (accept_mission_response, autres candidatures laissées en attente) passe
* le projet en cours et ferme les candidatures ; « Rouvrir les candidatures »
* le remet au statut ouvert, les personnes retenues restent retenues.
*/
var ProjetOwnerResponses = ({ projet, currentUserId, onCountChange }) => {
	const navigate = useNavigate$1();
	const { toast } = useToast();
	const [responses, setResponses] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [failed, setFailed] = (0, import_react.useState)(false);
	const [processingId, setProcessingId] = (0, import_react.useState)(null);
	const [status, setStatus] = (0, import_react.useState)(projet.status || "open");
	const [reopening, setReopening] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		setStatus(projet.status || "open");
	}, [projet.status]);
	const load = (0, import_react.useCallback)(async () => {
		setFailed(false);
		try {
			const { data, error } = await supabase.from("small_mission_responses").select("*").eq("mission_id", projet.id).order("created_at", { ascending: false });
			if (error) throw error;
			const rows = (data ?? []).slice();
			const ids = Array.from(new Set(rows.map((r) => r.responder_id).filter(Boolean)));
			if (ids.length > 0) {
				const { data: profs } = await supabase.from("public_profiles").select("id, first_name, avatar_url, identity_verified, created_at").in("id", ids);
				const byId = /* @__PURE__ */ new Map();
				(profs ?? []).forEach((p) => byId.set(p.id, {
					first_name: p.first_name,
					avatar_url: p.avatar_url,
					identity_verified: p.identity_verified === true,
					created_at: p.created_at ?? null
				}));
				rows.forEach((r) => {
					r.responder = r.responder_id ? byId.get(r.responder_id) ?? null : null;
				});
			}
			setResponses(rows);
		} catch (err) {
			logger.error("[ProjetOwnerResponses.load]", { err: String(err) });
			setFailed(true);
		} finally {
			setLoading(false);
		}
	}, [projet.id]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	(0, import_react.useEffect)(() => {
		onCountChange?.(responses.length);
	}, [responses.length, onCountChange]);
	const openConversation = async (r) => {
		let convId = r.conversation_id ?? null;
		if (!convId) {
			const { data, error } = await supabase.rpc("open_mission_response_conversation", { p_response_id: r.id });
			if (error) logger.error("[ProjetOwnerResponses.openConversation]", { err: error.message });
			convId = data ?? null;
		}
		navigate(convId ? `/messages/${convId}` : "/messages");
	};
	const decline = async (r) => {
		if (processingId) return;
		setProcessingId(r.id);
		try {
			const { error } = await supabase.from("small_mission_responses").update({ status: "declined" }).eq("id", r.id);
			if (error) throw error;
			setResponses((prev) => prev.map((x) => x.id === r.id ? {
				...x,
				status: "declined"
			} : x));
			supabase.functions.invoke("notify-mission-event", { body: {
				event_type: "mission_declined",
				mission_id: projet.id,
				actor_id: currentUserId,
				target_ids: [r.responder_id]
			} }).catch(() => {});
		} catch (err) {
			logger.error("[ProjetOwnerResponses.decline]", { err: String(err) });
			toast({
				variant: "destructive",
				title: "Candidature inchangée",
				description: err?.message || "Réessayez dans un instant."
			});
		} finally {
			setProcessingId(null);
		}
	};
	const choose = async (r) => {
		if (processingId) return;
		setProcessingId(r.id);
		try {
			const { data, error } = await supabase.rpc("accept_mission_response", {
				p_response_id: r.id,
				p_decline_others: false
			});
			if (error) throw error;
			const convId = (data ?? {}).conversation_id ?? null;
			setResponses((prev) => prev.map((x) => x.id === r.id ? {
				...x,
				status: "accepted",
				conversation_id: convId ?? x.conversation_id
			} : x));
			setStatus((s) => s === "open" ? "in_progress" : s);
			supabase.functions.invoke("notify-mission-event", { body: {
				event_type: "mission_accepted",
				mission_id: projet.id,
				actor_id: currentUserId,
				target_ids: [r.responder_id],
				metadata: { conversation_id: convId }
			} }).catch(() => {});
			toast({
				title: `${r.responder?.first_name || "Cette personne"} rejoint votre projet`,
				description: "Les candidatures sont fermées. Vous pouvez les rouvrir à tout moment."
			});
		} catch (err) {
			logger.error("[ProjetOwnerResponses.choose]", { err: String(err) });
			toast({
				variant: "destructive",
				title: "Choix non enregistré",
				description: err?.message || "Réessayez dans un instant."
			});
		} finally {
			setProcessingId(null);
		}
	};
	const reopen = async () => {
		if (reopening) return;
		setReopening(true);
		try {
			const { error } = await supabase.from("small_missions").update({ status: "open" }).eq("id", projet.id).eq("status", "in_progress");
			if (error) throw error;
			setStatus("open");
			toast({
				title: "Candidatures rouvertes",
				description: "Votre projet accueille de nouveau des candidatures."
			});
		} catch (err) {
			logger.error("[ProjetOwnerResponses.reopen]", { err: String(err) });
			toast({
				variant: "destructive",
				title: "Candidatures encore fermées",
				description: err?.message || "Réessayez dans un instant."
			});
		} finally {
			setReopening(false);
		}
	};
	const pendingCount = responses.filter((r) => !r.status || r.status === "pending").length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		id: PROJET_RESPONSES_ANCHOR,
		"aria-labelledby": "projet-responses-heading",
		className: "scroll-mt-24 rounded-[2rem] border border-primary/20 bg-card p-6 md:p-8 mb-10 space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, {
					className: "h-5 w-5 text-primary",
					"aria-hidden": "true"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					id: "projet-responses-heading",
					className: "font-heading text-2xl font-bold text-foreground",
					children: ["Candidatures reçues ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-muted-foreground font-normal",
						children: [
							"(",
							responses.length,
							")"
						]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-foreground/80 leading-relaxed",
				children: "Vous portez ce projet. Chaque candidature est visible par vous et par la personne qui l'a écrite. Écrivez-lui pour organiser sa venue."
			}),
			status === "in_progress" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl bg-muted/40 p-4 text-sm flex flex-col sm:flex-row sm:items-center gap-3",
				"data-testid": "projet-reopen",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-foreground flex-1",
					children: "Votre projet est en cours, les candidatures sont fermées. Les personnes retenues restent retenues si vous les rouvrez."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					size: "sm",
					variant: "outline",
					onClick: () => void reopen(),
					disabled: reopening,
					"aria-busy": reopening,
					className: "rounded-full min-h-11 shrink-0",
					children: reopening ? "Enregistrement en cours..." : "Rouvrir les candidatures"
				})]
			}),
			loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				"aria-busy": "true",
				children: "Chargement des candidatures"
			}) : failed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl bg-muted/40 p-4 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-foreground",
					children: "Les candidatures n'ont pas pu être chargées."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => {
						setLoading(true);
						load();
					},
					className: "mt-2 font-semibold text-primary underline underline-offset-4",
					children: "Réessayer"
				})]
			}) : responses.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-2xl bg-muted/40 p-4 text-sm text-muted-foreground",
				children: "Les candidatures arriveront ici, avec une notification à chaque nouvelle candidature."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-3 list-none p-0",
				"aria-label": `Candidatures reçues (${responses.length})`,
				children: responses.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MissionResponseCard, {
					variant: "projet",
					response: r,
					isAuthor: true,
					currentUserId,
					missionOwnerId: projet.user_id,
					processing: processingId === r.id,
					pendingCount,
					onSelect: () => void choose(r),
					onDecline: () => void decline(r),
					onOpenMessages: () => void openConversation(r)
				}) }, r.id))
			})
		]
	});
};
/** Même minimum de caractères que l'entraide (SmallMissionDetail). */
var MIN_MESSAGE_LEN = 10;
/** Titlecase pour une ville saisie en majuscules. */
function titlecaseCity(s) {
	return formatCityName(s);
}
function timeAgoFr(iso) {
	const diff = Date.now() - new Date(iso).getTime();
	const d = Math.floor(diff / 864e5);
	if (d < 1) return "aujourd'hui";
	if (d < 7) return `il y a ${d} j`;
	const w = Math.floor(d / 7);
	if (w < 5) return `il y a ${w} sem`;
	return new Date(iso).toLocaleDateString("fr-FR", {
		day: "numeric",
		month: "short"
	});
}
function memberSinceLong(iso) {
	if (!iso) return null;
	return `Membre depuis ${new Date(iso).toLocaleDateString("fr-FR", {
		month: "long",
		year: "numeric"
	})}`;
}
var PROJET_LOADING_TITLE = "Chargement du projet | Guardiens";
/**
* Retire les balises déclarées par un projet précédent (navigation interne) :
* titre, description, og/twitter, canonical, JSON-LD posés par PageMeta
* (data-page-meta) et consignes Prerender. Titre neutre pendant le chargement.
*/
function scrubStaleProjetHead() {
	if (typeof document === "undefined") return;
	window.prerenderReady = false;
	window.prerenderMetaPending = true;
	document.head.querySelectorAll("[data-page-meta=\"true\"], link[rel=\"canonical\"], meta[name=\"prerender-status-code\"], meta[name=\"prerender-header\"]").forEach((n) => n.remove());
	document.title = PROJET_LOADING_TITLE;
}
var ProjetDetail = () => {
	const { slug } = useParams$1();
	const { toast } = useToast();
	const { user } = useAuth();
	const [reloadKey, setReloadKey] = (0, import_react.useState)(0);
	const routeKey = `${slug ?? ""}#${reloadKey}`;
	const [view, setView] = (0, import_react.useState)({
		key: null,
		state: "loading",
		projet: null,
		author: null
	});
	const generation = (0, import_react.useRef)(0);
	const isCurrent = view.key === routeKey && view.state !== "loading";
	const projet = isCurrent ? view.projet : null;
	const author = isCurrent ? view.author : null;
	const lookup = isCurrent ? view.state : "loading";
	const loading = !isCurrent;
	const [applyMessage, setApplyMessage] = (0, import_react.useState)("");
	const [applying, setApplying] = (0, import_react.useState)(false);
	const [hasApplied, setHasApplied] = (0, import_react.useState)(false);
	(0, import_react.useLayoutEffect)(() => {
		if (isCurrent) return;
		scrubStaleProjetHead();
	}, [isCurrent, routeKey]);
	const userId = user?.id ?? null;
	(0, import_react.useEffect)(() => {
		if (!slug) return;
		const gen = ++generation.current;
		const key = routeKey;
		const alive = () => generation.current === gen;
		const load = async () => {
			const query = supabase.from("public_small_missions").select("*").eq("category", "projet");
			let res = null;
			try {
				res = await (isUuid(slug) ? query.eq("id", slug) : query.eq("slug", slug)).maybeSingle();
			} catch (err) {
				logger.error("[ProjetDetail.load]", { err: String(err) });
				res = null;
			}
			if (!alive()) return;
			if (userId && res && !res.error && !res.data) try {
				const own = supabase.from("small_missions").select("*").eq("category", "projet").eq("user_id", userId);
				const ownRes = await (isUuid(slug) ? own.eq("id", slug) : own.eq("slug", slug)).maybeSingle();
				if (!alive()) return;
				if (ownRes && !ownRes.error && ownRes.data) res = ownRes;
			} catch (err) {
				logger.error("[ProjetDetail.ownLoad]", { err: String(err) });
			}
			const result = classifyProjetLookup(res);
			const data = result.state === "found" ? result.row : null;
			setView({
				key,
				state: result.state,
				projet: data,
				author: null
			});
			if (!data?.id) return;
			try {
				const { data: a, error } = await supabase.rpc("get_mission_author_public", { _mission_id: data.id });
				if (error) throw error;
				if (!alive()) return;
				const row = Array.isArray(a) ? a[0] : a;
				const nextAuthor = row ? {
					...row,
					created_at: row.member_since
				} : null;
				setView((v) => v.key === key ? {
					...v,
					author: nextAuthor
				} : v);
			} catch (err) {
				logger.error("[ProjetDetail.author]", { err: String(err) });
			}
		};
		load();
		return () => {
			if (generation.current === gen) generation.current += 1;
		};
	}, [
		slug,
		routeKey,
		userId
	]);
	const onShare = (0, import_react.useCallback)(() => {
		const url = window.location.href;
		if (navigator.share) {
			navigator.share({ url }).catch(() => void 0);
			return;
		}
		navigator.clipboard.writeText(url);
		toast({
			title: "Lien copié",
			description: "Vous pouvez le partager."
		});
	}, [toast]);
	/** Candidature d'un membre connecté, même mécanique que handleRespond de l'entraide. */
	const handleApply = (0, import_react.useCallback)(async () => {
		if (!user || !projet || applying || hasApplied) return;
		const msg = applyMessage.trim();
		if (!msg) {
			toast({
				variant: "destructive",
				title: "Message vide",
				description: "Écrivez un mot avant d'envoyer votre candidature."
			});
			return;
		}
		if (msg.length < MIN_MESSAGE_LEN) {
			toast({
				variant: "destructive",
				title: "Message trop court",
				description: `Ajoutez au moins ${MIN_MESSAGE_LEN} caractères pour que le porteur du projet comprenne votre proposition.`
			});
			return;
		}
		setApplying(true);
		try {
			const { data: fresh } = await supabase.from("small_missions").select("status, user_id").eq("id", projet.id).single();
			if (!fresh) throw new Error("Projet introuvable.");
			if (fresh.status !== "open") {
				toast({
					variant: "destructive",
					title: "Projet clôturé",
					description: "Ce projet accepte les candidatures jusqu'à sa clôture, qui est passée."
				});
				return;
			}
			if (fresh.user_id === user.id) {
				toast({
					variant: "destructive",
					title: "Action impossible",
					description: "Vous portez ce projet, la candidature est réservée aux participants."
				});
				return;
			}
			const { error } = await supabase.from("small_mission_responses").insert({
				mission_id: projet.id,
				responder_id: user.id,
				message: msg
			});
			if (error) {
				const hint = error?.hint || "";
				const raw = String(error.message || "");
				if (error.code === "23505") {
					toast({
						variant: "destructive",
						title: "Déjà envoyé",
						description: "Vous avez déjà candidaté à ce projet."
					});
					setHasApplied(true);
				} else if (hint === "account_not_active" || raw.includes("account_not_active")) toast({
					variant: "destructive",
					title: "Compte non actif",
					description: "Contactez le support pour rétablir l'accès."
				});
				else if (hint === "mission_response_cap_reached" || raw.includes("mission_response_cap_reached")) toast({
					variant: "destructive",
					title: "Projet temporairement fermé",
					description: "Le nombre de candidatures en attente est atteint. Une place se libérera si le porteur du projet en décline une."
				});
				else throw error;
			} else {
				setHasApplied(true);
				setApplyMessage("");
				toast({
					title: "Candidature envoyée",
					description: "Le porteur du projet va être prévenu."
				});
			}
		} catch (err) {
			logger.error("[ProjetDetail.handleApply]", { err: String(err) });
			toast({
				variant: "destructive",
				title: "Erreur",
				description: err?.message || "Impossible d'envoyer votre candidature."
			});
		} finally {
			setApplying(false);
		}
	}, [
		user,
		projet,
		applying,
		hasApplied,
		applyMessage,
		toast
	]);
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen bg-background",
		"aria-busy": "true"
	});
	if (lookup === "error") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background flex items-center justify-center px-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
			title: "Projet momentanément indisponible",
			description: "Ce projet n'a pas pu être chargé. Réessayez dans un instant.",
			noindex: true,
			statusCode: projetStatusCode("error"),
			noCanonical: true
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center space-y-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-heading text-3xl font-bold text-foreground",
					children: "Ce projet n'a pas pu être chargé"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-muted-foreground",
					children: "La connexion a échoué. Le projet existe peut-être toujours : vous pouvez réessayer."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					className: "rounded-full",
					onClick: () => setReloadKey((k) => k + 1),
					children: "Réessayer"
				})
			]
		})]
	});
	if (!projet) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background flex items-center justify-center px-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
			title: "Projet introuvable",
			description: "Ce projet participatif n'existe pas ou a été retiré. Découvrez les projets ouverts en ce moment.",
			noindex: true,
			statusCode: projetStatusCode("absent"),
			noCanonical: true
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center space-y-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-heading text-3xl font-bold text-foreground",
					children: "Ce projet a été retiré"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-muted-foreground",
					children: "Vous pouvez découvrir les projets ouverts en ce moment."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/projets",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						className: "rounded-full",
						children: "Voir les projets participatifs"
					})
				})
			]
		})]
	});
	const isOwner = Boolean(user?.id) && isAuthorOf(user?.id, projet);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicMissionView, {
		ownerPanel: isOwner ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProjetOwnerResponses, {
			projet,
			currentUserId: user.id
		}) : void 0,
		ownerPanelAnchor: PROJET_RESPONSES_ANCHOR,
		mission: projet,
		author,
		catMeta: { label: "Projet participatif" },
		durationLabel: null,
		relatedMissions: [],
		titlecaseCity,
		timeAgoFr,
		memberSinceLong,
		onShare,
		noindex: !isIndexableProjetMission(projet),
		canonical: projetCanonicalUrl(projet),
		onApply: user && !isOwner ? handleApply : void 0,
		hasApplied,
		applying,
		applyMessage,
		onApplyMessageChange: setApplyMessage
	});
};
//#endregion
export { PROJET_LOADING_TITLE, ProjetDetail as default, scrubStaleProjetHead };
