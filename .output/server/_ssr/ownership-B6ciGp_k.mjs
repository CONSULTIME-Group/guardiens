import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { a as useLocation$1, c as useSearchParams, t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { i as i18n, o as useTranslation } from "./react-DN1aXhBb.mjs";
import { t as CircleCheck } from "../_libs/lucide-react38.mjs";
import { t as Eye } from "../_libs/lucide-react63.mjs";
import { t as Heart } from "../_libs/lucide-react81.mjs";
import { t as MessageSquare } from "../_libs/lucide-react113.mjs";
import { t as Share2 } from "../_libs/lucide-react137.mjs";
import { t as ShieldCheck } from "../_libs/lucide-react139.mjs";
import { t as Users } from "../_libs/lucide-react161.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
import { t as PageBreadcrumb } from "./PageBreadcrumb-C5YFlIe1.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, l as AlertDialogTrigger, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-BQ_bUnUG.mjs";
import { t as Label } from "./label-BPuF5-mq.mjs";
import { r as storageImageUrl, t as avatarImageUrl } from "./storageImage-nyidlxFN.mjs";
import { t as calendarDate } from "./calendarDate-DnA-j8WG.mjs";
import { n as RadioGroupItem, t as RadioGroup } from "./radio-group-DqJbfafE.mjs";
import { n as useToast } from "./use-toast-KrvZ-dr_.mjs";
import { t as VerifiedBadge } from "./VerifiedBadge-BqKK3-W1.mjs";
import { o as sitterProfileHref } from "./sitterProfileV2-D6IaRP12.mjs";
import { n as responderTrust } from "./responderTrust-XOIXvaKd.mjs";
import { t as sanitizeUserTitle } from "./sanitizeTitle-CiYUc7Aw.mjs";
import { n as MISSION_SPOT_SMALL, r as missionSpotKey, t as MISSION_SPOT_LARGE } from "./missionSpotImages-DHsaz7MO.mjs";
import { i as buildMissionTitle } from "./seoTitle-BrQnaD8L.mjs";
import { t as buildOgImageUrl } from "./ogImage-CQ_9zFpp.mjs";
import { _ as projetParagraphs, c as formatProjetDay, d as hebergementLabel, f as offreLabel, g as projetNatureLabel, l as formatProjetMonths, m as projetDurationLabel, p as projetAccueilHours, s as externalRegistrationUrl, u as formatProjetPeriod, v as projetSections, y as savoirFaireLabel } from "./projets-DqC7OmqL.mjs";
import { r as resolveExchangeLine } from "./entraideExchange-C3-tDZyM.mjs";
import { t as ENTRAIDE_COPY } from "./entraideCopy-BC_oe3qW.mjs";
import { t as ReportButton } from "./ReportButton-BUKUsy-t.mjs";
import { t as MissionBadgesReceived } from "./MissionBadgesReceived-CkuvRzPl.mjs";
import { i as houseSittingSlugFromCity, n as entraideCityBySlug, r as entraideCityForPoint } from "./entraideCityIndexability-9jEFfU0n.mjs";
import { t as LazyApproximateLocationMap } from "./LazyApproximateLocationMap-DnLLpXmA.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ownership-B6ciGp_k.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
i18n.addResourceBundle("fr", "common", JSON.parse("{\"mission_detail\":{\"not_found_title\":\"Ce besoin a été retiré par son auteur\",\"not_found_body\":\"Son auteur a trouvé une solution ou a retiré sa demande. D'autres besoins attendent un coup de main près de chez vous.\",\"see_open\":\"Voir les besoins près de chez moi\",\"breadcrumb\":\"Entraide\",\"share\":\"Partager\",\"share_aria\":\"Partager ce besoin\",\"published_ago\":\"Publié {{ago}}\",\"views_one\":\"{{count}} vue\",\"views_other\":\"{{count}} vues\",\"offers_one\":\"{{count}} proposition d'aide\",\"offers_other\":\"{{count}} propositions d'aide\",\"photo_alt\":\"Photo du besoin : {{title}}\",\"author_alt\":\"Auteur\",\"a_member\":\"un membre\",\"proposed_by\":\"Proposé par {{name}}\",\"asked_by\":\"Demandé par {{name}}\",\"identity_verified\":\"Identité vérifiée\",\"identity_verified_title\":\"Identité vérifiée\",\"see_profile\":\"Voir son profil →\",\"mission_h2\":\"Le coup de main demandé\",\"exchange_h3\":\"En retour\",\"status\":\"Statut\",\"status_open\":\"Besoin ouvert\",\"status_closed\":\"Besoin clos\",\"availability\":\"Durée\",\"period\":\"Période\",\"asap\":\"Dès que possible\",\"animal\":\"Animal\",\"cta_help\":\"Proposer mon aide\",\"signup_2min\":\"Avec un compte gratuit, vous écrivez à l'auteur et convenez ensemble des détails. Rien ne vous engage.\",\"already_member\":\"Déjà membre ?\",\"login\":\"Se connecter\",\"location_note\":\"Localisation approximative. L'adresse exacte est partagée après mise en relation.\",\"related_title\":\"Près de chez vous\",\"related_sub\":\"D'autres coups de main à {{city}} et alentours\",\"browse_all\":\"Tout parcourir\",\"cta_title\":\"Donner un coup de main, c'est ouvrir une porte.\",\"cta_body\":\"Une heure offerte aujourd'hui, et c'est parfois une rencontre, une amitié, une saison qui s'invente. Inscrivez-vous pour entrer en contact.\",\"cta_signup\":\"Créer mon compte et proposer mon aide\",\"no_card\":\"Un service contre un service\",\"no_commitment\":\"Guardiens est gratuit\",\"two_minutes\":\"Entre gens du coin\",\"sticky_cta\":\"Proposer mon aide\",\"meta_title\":\"{{title}} · Coup de main à {{city}}\",\"meta_fallback\":\"Coup de main entre particuliers : un service contre un service, 0 €.\",\"meta_exchange\":\"En retour : {{offer}}\"}}"), true, true);
/**
* Lot E21 (25/10/2026, maquette Claude Design validée par Jérémie) : image
* d'un besoin sans photo. Panneau papier (token --hero-paper de la charte),
* gouache de la catégorie au centre (missionSpotKey, images 480 px), ville en
* pastille en bas à gauche. Remplace la règle du 14/10/2026 « aucune image
* sans photo réelle sur la fiche ». En vignette (cartes liées), la gouache
* 160 px sur le même papier, sans pastille.
*/
var NeedPaperPanel = ({ category, title, description, city, variant = "hero", className }) => {
	const key = missionSpotKey(category, title, description);
	if (variant === "thumb") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: cn("flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-field border border-border bg-hero-paper", className),
		"data-testid": "need-paper-thumb",
		"data-spot": key,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src: MISSION_SPOT_SMALL[key],
			alt: "",
			width: 56,
			height: 56,
			loading: "lazy",
			decoding: "async",
			className: "h-full w-full object-cover"
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("relative flex h-[200px] items-center justify-center overflow-hidden rounded-card border border-border bg-hero-paper md:h-[260px]", className),
		"data-testid": "need-paper-panel",
		"data-spot": key,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src: MISSION_SPOT_LARGE[key],
			alt: "",
			width: 240,
			height: 240,
			decoding: "async",
			className: "h-[168px] w-auto object-contain md:h-[220px]"
		}), city && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "absolute bottom-3 left-3 rounded-full border border-border bg-card px-3 py-1.5 text-sm font-semibold text-foreground",
			children: city
		})]
	});
};
var RelatedMissionCard = ({ to, photo, category, title, description, city, timeAgo }) => {
	const [imgError, setImgError] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to,
		className: "group block h-full",
		"data-testid": "related-need-card",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex h-full items-center gap-3 rounded-card border border-border bg-card p-3 transition-colors group-hover:border-primary/50",
			children: [!!photo && !imgError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: storageImageUrl(photo, {
					width: 112,
					height: 112
				}) || photo,
				alt: "",
				width: 56,
				height: 56,
				loading: "lazy",
				decoding: "async",
				onError: () => setImgError(true),
				className: "h-14 w-14 shrink-0 rounded-field object-cover"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NeedPaperPanel, {
				variant: "thumb",
				category,
				title,
				description
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex min-w-0 flex-col gap-0.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "line-clamp-2 text-[15px] font-semibold leading-snug text-foreground group-hover:text-primary",
					children: title
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-muted-foreground",
					children: [city || "France", timeAgo ? ` · ${timeAgo}` : ""]
				})]
			})]
		})
	});
};
/**
* Liens d'une fiche de besoin vers les pages qui la prolongent (lot SEO-E,
* arène entraide du 25/10/2026) :
*  - fil d'Ariane vers la page ville d'entraide du rayon (/petites-missions/<ville>) ;
*  - sur une fiche animaux, « Faire garder vos animaux près de {ville} » vers
*    la page garde de la ville (/house-sitting/<slug>).
* Les 14 villes d'entraide ont toutes leur page /house-sitting au même slug
* (seo_city_pages publiées, vérifié en base le 25/10/2026). Hors de leurs
* rayons, le slug se déduit du nom de ville et n'est retenu que si la page
* seo_city_pages correspondante est publiée.
*/
/** Page ville d'entraide de la fiche : rayon d'abord, nom de ville ensuite. */
function missionEntraideCity(mission) {
	return entraideCityForPoint(mission.latitude, mission.longitude) ?? entraideCityBySlug(houseSittingSlugFromCity(mission.city) ?? "");
}
function animalCareLabel(cityName) {
	return `Faire garder vos animaux près ${/^[aeiouyàâéèêîôû]/i.test(cityName) ? `d'${cityName}` : `de ${cityName}`}`;
}
/**
* Lien garde d'une fiche animaux. `ready` reste faux pendant la vérification
* de la page ville, pour que le pré-rendu attende le lien.
*/
function useAnimalCareLink(mission, fallbackCityLabel) {
	const isAnimals = mission.category === "animals";
	const entraideCity = (0, import_react.useMemo)(() => isAnimals ? missionEntraideCity(mission) : null, [isAnimals, mission]);
	const candidate = isAnimals && !entraideCity ? houseSittingSlugFromCity(mission.city) : null;
	const [checked, setChecked] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!candidate) return;
		let active = true;
		(async () => {
			try {
				const { data } = await supabase.from("seo_city_pages").select("slug").eq("slug", candidate).eq("published", true).maybeSingle();
				if (active) setChecked({
					slug: candidate,
					ok: Boolean(data?.slug)
				});
			} catch {
				if (active) setChecked({
					slug: candidate,
					ok: false
				});
			}
		})();
		return () => {
			active = false;
		};
	}, [candidate]);
	if (!isAnimals) return {
		link: null,
		ready: true
	};
	if (entraideCity) return {
		link: {
			href: `/house-sitting/${entraideCity.slug}`,
			label: animalCareLabel(entraideCity.name)
		},
		ready: true
	};
	if (!candidate) return {
		link: null,
		ready: true
	};
	if (!checked || checked.slug !== candidate) return {
		link: null,
		ready: false
	};
	return checked.ok ? {
		link: {
			href: `/house-sitting/${candidate}`,
			label: animalCareLabel(fallbackCityLabel)
		},
		ready: true
	} : {
		link: null,
		ready: true
	};
}
/**
* Lot E23 : un email d'entraide envoyé à l'auteur d'un besoin, sans lien
* profond, mène à la fiche avec ?vous=auteur (authorMissionUrl, côté fonctions).
*/
var AUTHOR_RETURN_PARAM = "vous";
var AUTHOR_RETURN_VALUE = "auteur";
function isAuthorReturn(params) {
	return params.get(AUTHOR_RETURN_PARAM) === AUTHOR_RETURN_VALUE;
}
/**
* Lot E23 : l'auteur d'un besoin qui arrive d'un email d'entraide sans session
* voit la vue visiteur. Le lien de l'email porte ?vous=auteur : ce bandeau lui
* dit que c'est son besoin et le mène à la connexion, avec retour sur la fiche.
*/
function AuthorReturnBanner({ redirect }) {
	const [params] = useSearchParams();
	if (!isAuthorReturn(params)) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"data-author-return": true,
		"aria-label": "C'est votre besoin",
		className: "mb-6 rounded-card border border-primary/30 bg-primary/5 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex-1",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-heading text-lg font-semibold text-foreground",
				children: "C'est votre besoin ?"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-foreground/80 leading-relaxed",
				children: "Connectez-vous pour lire les réponses et écrire à chaque personne."
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: `/login?redirect=${encodeURIComponent(redirect)}`,
			className: "shrink-0",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				className: "w-full sm:w-auto rounded-full font-bold min-h-11",
				children: "Me connecter"
			})
		})]
	});
}
/** Message d'erreur montré à la personne, sans jamais renvoyer le texte refusé. */
function questionErrorMessage(reason) {
	switch (reason) {
		case "too_short": return `Écrivez au moins 5 caractères.`;
		case "too_long": return "Votre texte dépasse la longueur prévue, raccourcissez-le un peu.";
		case "contact_details": return "Gardez téléphone, email et adresse pour la messagerie, puis renvoyez votre texte.";
		case "refused": return "Ce texte reste en dehors de la fiche. Reformulez-le, ou écrivez par la messagerie.";
		case "mission_closed": return "Ce besoin accueille ses questions tant qu'il est ouvert.";
		case "own_mission": return "Vous êtes l'auteur de ce besoin : répondez aux questions sous chacune d'elles.";
		case "limit_mission": return `Vous avez posé 3 questions sur ce besoin : la suite se passe par « Je peux » et la messagerie.`;
		case "limit_day": return "Vous avez beaucoup questionné aujourd'hui : reprenez demain.";
		case "already_answered": return "Cette question a déjà sa réponse.";
		case "account_inactive": return "Votre compte est en pause : écrivez à contact@guardiens.fr.";
		default: return "Réessayez dans un instant.";
	}
}
/**
* Lot E24 : questions posées sur la fiche d'un besoin.
* Lecture par get_mission_questions (drizzle 0108), écriture par la fonction
* serveur mission-question. Règles et messages partagés avec le serveur dans
* supabase/functions/_shared/mission-question.ts.
*/
async function fetchMissionQuestions(missionId) {
	const { data, error } = await supabase.rpc.call(supabase, "get_mission_questions", { p_mission_id: missionId });
	if (error || !Array.isArray(data)) return [];
	return data;
}
async function send(body) {
	const { data, error } = await supabase.functions.invoke("mission-question", { body });
	if (!error && data && data.ok === true) return {
		ok: true,
		isPublic: data.is_public === true
	};
	let reason = "unexpected";
	let message = null;
	try {
		const ctx = error?.context;
		if (ctx && typeof ctx.clone === "function") {
			const parsed = await ctx.clone().json();
			if (typeof parsed?.reason === "string") reason = parsed.reason;
			if (typeof parsed?.message === "string") message = parsed.message;
		}
	} catch {}
	return {
		ok: false,
		message: message ?? questionErrorMessage(reason)
	};
}
function askMissionQuestion(missionId, text) {
	return send({
		action: "ask",
		mission_id: missionId,
		body: text
	});
}
function answerMissionQuestion(questionId, text) {
	return send({
		action: "answer",
		question_id: questionId,
		answer: text
	});
}
/** « il y a 2 jours », « hier », « aujourd'hui ». */
function questionWhen(iso, now = /* @__PURE__ */ new Date()) {
	const d = new Date(iso);
	if (Number.isNaN(d.getTime())) return "";
	const days = Math.floor((startOfDay$1(now) - startOfDay$1(d)) / 864e5);
	if (days <= 0) return "aujourd'hui";
	if (days === 1) return "hier";
	if (days < 30) return `il y a ${days} jours`;
	return d.toLocaleDateString("fr-FR", {
		day: "numeric",
		month: "long"
	});
}
function startOfDay$1(d) {
	return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}
/**
* Lot E24 « Une question en public, une proposition d'aide en privé »
* (maquette Claude Design « Entraide, questions publiques sur un besoin »).
*
* Bloc « Questions » de la fiche d'un besoin :
*  - visiteur : les questions publiques et leur réponse ; le bloc apparaît dès
*    la première question, avec la connexion pour en poser une ;
*  - membre : le même bloc, plus « Poser une question » tant que le besoin est
*    ouvert ; la question s'affiche aussitôt pour lui ;
*  - auteur du besoin : « Répondre » sous chaque question sans réponse.
* Une question gardée privée par la modération se lit seulement par la
* personne qui la pose et par l'auteur, avec la mention qui le dit.
*/
function MissionQuestions({ missionId, authorFirstName, needTitle, userId, isAuthor, isOpen, loginRedirect, initialQuestions, onLoaded }) {
	const { toast } = useToast();
	const location = useLocation$1();
	const sendingRef = (0, import_react.useRef)(false);
	const answeringRef = (0, import_react.useRef)(false);
	const scrolledRef = (0, import_react.useRef)(false);
	const [questions, setQuestions] = (0, import_react.useState)(initialQuestions ?? []);
	const [loaded, setLoaded] = (0, import_react.useState)(Boolean(initialQuestions));
	const [askOpen, setAskOpen] = (0, import_react.useState)(false);
	const [draft, setDraft] = (0, import_react.useState)("");
	const [sending, setSending] = (0, import_react.useState)(false);
	const [answers, setAnswers] = (0, import_react.useState)({});
	const [answering, setAnswering] = (0, import_react.useState)(null);
	const author = authorFirstName?.trim() || "l'auteur";
	const load = (0, import_react.useCallback)(async () => {
		const rows = await fetchMissionQuestions(missionId);
		setQuestions(rows);
		setLoaded(true);
	}, [missionId]);
	(0, import_react.useEffect)(() => {
		if (!initialQuestions) load();
	}, [load, initialQuestions]);
	(0, import_react.useEffect)(() => {
		if (loaded) onLoaded?.();
	}, [loaded, onLoaded]);
	const wantsQuestions = new URLSearchParams(location.search).get("bloc") === "questions" || location.hash === "#questions";
	(0, import_react.useEffect)(() => {
		if (!loaded || !wantsQuestions || scrolledRef.current) return;
		const el = typeof document !== "undefined" ? document.getElementById("questions") : null;
		if (el && typeof el.scrollIntoView === "function") {
			scrolledRef.current = true;
			el.scrollIntoView({
				behavior: "smooth",
				block: "start"
			});
		}
	}, [
		loaded,
		wantsQuestions,
		questions.length
	]);
	const canAsk = Boolean(userId) && !isAuthor && isOpen;
	const showVisitorAsk = !userId && isOpen;
	if (!loaded) return null;
	if (questions.length === 0 && !canAsk) return null;
	const submitQuestion = async () => {
		if (sendingRef.current) return;
		sendingRef.current = true;
		setSending(true);
		const res = await askMissionQuestion(missionId, draft);
		sendingRef.current = false;
		setSending(false);
		if (res.ok === false) {
			toast({
				variant: "destructive",
				title: "Question à reprendre",
				description: res.message
			});
			return;
		}
		setAskOpen(false);
		setDraft("");
		toast({
			title: "Question publiée",
			description: res.isPublic ? `${capitalize(author)} répond ici, sur la fiche.` : `Votre question est lisible par vous et ${author}, qui répond ici.`
		});
		await load();
	};
	const submitAnswer = async (q) => {
		if (answeringRef.current) return;
		answeringRef.current = true;
		setAnswering(q.id);
		const res = await answerMissionQuestion(q.id, answers[q.id] ?? "");
		answeringRef.current = false;
		setAnswering(null);
		if (res.ok === false) {
			toast({
				variant: "destructive",
				title: "Réponse à reprendre",
				description: res.message
			});
			return;
		}
		setAnswers((prev) => ({
			...prev,
			[q.id]: ""
		}));
		toast({
			title: "Réponse publiée",
			description: "Elle s'affiche sous la question."
		});
		await load();
	};
	const draftLength = draft.trim().length;
	const allPublic = questions.every((q) => q.is_public);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		id: "questions",
		"aria-labelledby": "questions-title",
		className: "scroll-mt-24 space-y-3",
		"data-mission-questions": true,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-baseline justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "questions-title",
					className: "font-heading text-xl font-semibold text-foreground",
					children: questions.length > 0 ? `Questions (${questions.length})` : "Une question ?"
				}), questions.length > 0 && allPublic && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs text-muted-foreground",
					children: "visibles par tous"
				})]
			}),
			questions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-3 list-none p-0",
				"aria-label": "Questions sur ce besoin",
				children: questions.map((q) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "rounded-card border border-border bg-card p-4 space-y-2",
					"data-question-id": q.id,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted-foreground",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold text-foreground",
									children: q.is_mine ? "Vous" : q.asker_first_name || "Un membre"
								}),
								" · ",
								questionWhen(q.created_at)
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							id: `question-body-${q.id}`,
							className: "text-[15px] leading-relaxed text-foreground whitespace-pre-line",
							children: q.body
						}),
						!q.is_public && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground",
							children: [
								"Lisible par vous et ",
								isAuthor ? "la personne qui la pose" : author,
								"."
							]
						}),
						q.answer ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ml-3 rounded-field bg-primary/5 px-3 py-2 space-y-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-semibold text-primary",
									children: isAuthor ? "Votre réponse" : `Réponse de ${capitalize(author)}`
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[15px] leading-relaxed text-foreground whitespace-pre-line",
									children: q.answer
								}),
								q.answer_is_public === false && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted-foreground",
									children: [
										"Réponse lisible par vous et ",
										isAuthor ? "la personne qui a posé la question" : author,
										"."
									]
								})
							]
						}) : isAuthor && isOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2 pt-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									htmlFor: `answer-${q.id}`,
									className: "text-sm font-semibold text-foreground",
									children: "Votre réponse"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
									id: `answer-${q.id}`,
									rows: 3,
									maxLength: 500,
									"aria-describedby": `question-body-${q.id}`,
									value: answers[q.id] ?? "",
									onChange: (e) => setAnswers((prev) => ({
										...prev,
										[q.id]: e.target.value
									})),
									className: "rounded-field border-field text-base"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									className: "rounded-full min-h-11",
									disabled: answering === q.id || (answers[q.id] ?? "").trim().length === 0,
									"aria-busy": answering === q.id,
									onClick: () => void submitAnswer(q),
									children: answering === q.id ? "Publication en cours..." : "Publier ma réponse"
								})
							]
						}) : isOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground",
							children: [capitalize(author), " répondra ici."]
						}) : null,
						userId && !q.is_mine && !isAuthor && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportButton, {
							targetId: q.id,
							targetType: "mission_question"
						})
					]
				}, q.id))
			}),
			canAsk && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [questions.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted-foreground leading-relaxed",
				children: [
					"Une précision avant de dire « Je peux » ? Posez votre question ici, ",
					author,
					" répond sur la fiche."
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "outline",
				className: "w-full rounded-full min-h-12 border-primary text-primary font-semibold",
				onClick: () => setAskOpen(true),
				children: "Poser une question"
			})] }),
			showVisitorAsk && questions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				variant: "outline",
				className: "w-full rounded-full min-h-12 border-primary text-primary font-semibold",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: `/login?redirect=${encodeURIComponent(`${loginRedirect}?bloc=questions`)}`,
					children: "Me connecter pour poser une question"
				})
			}),
			questions.length > 0 && !isAuthor && isOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted-foreground leading-relaxed",
				children: [
					"Une question se lit par tous, sur cette page. Votre « Je peux » arrive chez ",
					author,
					" seul(e), et vous vous organisez ensemble dans la messagerie."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: askOpen,
				onOpenChange: (o) => {
					if (!sending) setAskOpen(o);
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-h-[90vh] overflow-y-auto",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, {
							className: "font-heading",
							children: ["Une question pour ", capitalize(author)]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: needTitle })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									htmlFor: "ask-question",
									className: "text-sm font-semibold text-foreground",
									children: "Votre question"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
									id: "ask-question",
									rows: 4,
									maxLength: 280,
									value: draft,
									onChange: (e) => setDraft(e.target.value),
									placeholder: "Par exemple : les plantes vivent dedans ou sur un balcon ?",
									className: "rounded-field border-field text-base"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between gap-3 text-xs text-muted-foreground",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [capitalize(author), " répond ici, sur la fiche."] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
										draftLength,
										" / ",
										280
									] })]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-field bg-muted/60 p-3 text-sm leading-relaxed",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-semibold text-foreground",
									children: "Visible par tous sur la fiche"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-muted-foreground",
									children: "Votre prénom et votre question s'affichent pour tous, sur la fiche et dans les moteurs de recherche."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-muted-foreground",
									children: [
										"Gardez adresse et téléphone pour la messagerie, une fois ",
										author,
										" et vous d'accord."
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, {
							className: "gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								className: "rounded-full min-h-11",
								onClick: () => setAskOpen(false),
								disabled: sending,
								children: "Annuler"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								className: "rounded-full min-h-11 font-semibold",
								onClick: () => void submitQuestion(),
								disabled: sending || draftLength < 5,
								"aria-busy": sending,
								children: sending ? "Publication en cours..." : "Publier ma question"
							})]
						})
					]
				})
			})
		]
	});
}
function capitalize(s) {
	return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}
function needTitleSizeClass(title) {
	const length = (title ?? "").trim().length;
	if (length > 100) return "text-[1.5rem] md:text-3xl";
	if (length > 60) return "text-[1.75rem] md:text-4xl";
	return "text-[2rem] md:text-[2.75rem]";
}
var parseDay = (value) => {
	if (!value) return null;
	const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
	if (!m) return null;
	const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12);
	return Number.isNaN(d.getTime()) ? null : d;
};
var dayLong = (d) => {
	const s = d.toLocaleDateString("fr-FR", {
		weekday: "long",
		day: "numeric",
		month: "short"
	});
	return s.charAt(0).toUpperCase() + s.slice(1);
};
var dayShort = (d) => d.toLocaleDateString("fr-FR", {
	day: "numeric",
	month: "short"
});
function needWhenLabel(dateNeeded, endDate) {
	const start = parseDay(dateNeeded);
	const end = parseDay(endDate);
	if (start && end && end.getTime() !== start.getTime()) return `Du ${dayShort(start)} au ${dayShort(end)}`;
	if (start) return dayLong(start);
	if (end) return `Jusqu'au ${dayShort(end)}`;
	return "À convenir ensemble";
}
/**
* Lot E21 (25/10/2026) : nombre de personnes prévenues par les vagues d'un
* besoin, pour la barre basse de la fiche (« {N} personnes prévenues »).
* Lu par mission_notified_count (migration 0103), qui renvoie le seul nombre.
* Sans réponse lisible, la barre garde « Je peux » seul.
*/
function notifiedLine(count) {
	if (typeof count !== "number" || !Number.isFinite(count) || count <= 0) return null;
	return count === 1 ? "1 personne prévenue" : `${count} personnes prévenues`;
}
function responsesLine(responses) {
	if (responses <= 0) return "Vous seriez la première réponse";
	return responses === 1 ? "1 personne a dit « Je peux »" : `${responses} personnes ont dit « Je peux »`;
}
function useMissionNotifiedCount(missionId) {
	const [count, setCount] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!missionId) return;
		let cancelled = false;
		supabase.rpc("mission_notified_count", { p_mission_id: missionId }).then(({ data, error }) => {
			if (!cancelled) setCount(!error && typeof data === "number" ? data : null);
		}, () => {
			if (!cancelled) setCount(null);
		});
		return () => {
			cancelled = true;
		};
	}, [missionId]);
	return count;
}
/**
* Nombre de « Je peux » actifs d'un besoin, lu dans la vue publique
* public_mission_response_counts (comme la liste de /petites-missions).
* Un visiteur ou un membre qui n'est pas l'auteur lit seulement sa propre
* réponse dans small_mission_responses : la fiche prend le plus grand des deux.
*/
function useMissionResponseCount(missionId) {
	const [count, setCount] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!missionId) return;
		let cancelled = false;
		supabase.from("public_mission_response_counts").select("response_count").eq("mission_id", missionId).maybeSingle().then(({ data, error }) => {
			if (!cancelled) setCount(!error && typeof data?.response_count === "number" ? data.response_count : null);
		}, () => {
			if (!cancelled) setCount(null);
		});
		return () => {
			cancelled = true;
		};
	}, [missionId]);
	return count;
}
function visibleResponseCount(readable, publicCount) {
	return Math.max(readable, typeof publicCount === "number" && Number.isFinite(publicCount) ? publicCount : 0);
}
var PublicMissionView = ({ mission, author, catMeta, durationLabel, relatedMissions, relatedNear = false, titlecaseCity, timeAgoFr, memberSinceLong, onShare, viewCount = 0, responsesCount = 0, noindex = false, canonical, onApply, hasApplied = false, applying = false, applyMessage = "", onApplyMessageChange, ownerPanel, ownerPanelAnchor = "candidatures", canHelpToken = null, helpsWith = null, notifiedCount = null }) => {
	const { t } = useTranslation();
	const heroImage = mission.photos?.[0] || null;
	const cityLabel = titlecaseCity(mission.city) || "France";
	const [questionsReady, setQuestionsReady] = (0, import_react.useState)(mission.mission_type === "offre");
	const onQuestionsLoaded = (0, import_react.useCallback)(() => setQuestionsReady(true), []);
	const redirect = `/petites-missions/${mission.slug || mission.id}`;
	const displayTitle = sanitizeUserTitle(mission.title) || mission.title;
	const ogImageCoupDeMain = mission.photos?.[0] || buildOgImageUrl({
		title: displayTitle,
		subtitle: `Coup de main à ${cityLabel}`,
		kind: "mission"
	});
	const ogImageProjet = mission.photos?.[0] || buildOgImageUrl({
		title: displayTitle,
		subtitle: `Projet participatif à ${cityLabel}`,
		kind: "generic"
	});
	const authorFirstName = author?.first_name ? author.first_name.charAt(0).toUpperCase() + author.first_name.slice(1).toLowerCase() : null;
	const entraideCity = missionEntraideCity(mission);
	const animalCare = useAnimalCareLink(mission, cityLabel);
	const canHelpHref = canHelpToken ? `/entraide/je-peux?t=${encodeURIComponent(canHelpToken)}` : `/inscription?redirect=${encodeURIComponent(redirect)}`;
	const exchangeLine = resolveExchangeLine({
		exchangeOffer: mission.exchange_offer,
		helpsWith,
		firstName: authorFirstName
	});
	const metaDescription = (() => {
		const raw = mission.description?.trim();
		if (raw && raw.length >= 60) return raw.slice(0, 155);
		return [
			`${catMeta.label} à ${cityLabel}`,
			exchangeLine.kind !== "fixed" ? t("mission_detail.meta_exchange", { offer: exchangeLine.text }) : null,
			t("mission_detail.meta_fallback")
		].filter(Boolean).join(". ").slice(0, 155);
	})();
	const h1Class = `font-heading ${needTitleSizeClass(displayTitle)} font-bold leading-[1.2] mb-6 text-foreground break-words [text-wrap:balance]`;
	if (mission.category === "projet") {
		const p = mission;
		const projetPhotos = Array.isArray(mission.photos) ? mission.photos.filter(Boolean) : [];
		const period = formatProjetMonths(p.mois_accueil) || formatProjetDay(mission.date_needed, mission.end_date) || formatProjetPeriod(mission.date_needed, mission.end_date);
		const projetDuration = projetDurationLabel(mission.duration_estimate);
		const hebergement = hebergementLabel(p.hebergement);
		const natureLabel = projetNatureLabel(p.nature_projet);
		const transmisLabels = (Array.isArray(p.savoir_faire_transmis) ? p.savoir_faire_transmis : []).map((k) => savoirFaireLabel(k)).filter(Boolean);
		const attendusLabels = (Array.isArray(p.savoir_faire_attendus) ? p.savoir_faire_attendus : []).map((k) => savoirFaireLabel(k)).filter(Boolean);
		const offreItems = [
			hebergement,
			p.repas ? "Les repas sont partagés sur place" : null,
			...Array.isArray(p.offre) ? p.offre.map((k) => offreLabel(k)) : []
		].filter(Boolean);
		const projetRedirect = `/projets/${p.slug || mission.id}`;
		const metaLine = [
			cityLabel,
			period,
			projetDuration
		].filter(Boolean).join(" · ");
		const registrationUrl = externalRegistrationUrl(mission.description);
		const registrationOpen = Boolean(registrationUrl) && p.accepting_applications !== false && mission.status === "open";
		const accueilHours = projetAccueilHours(mission.description);
		const accueilLabel = accueilHours.length > 0 ? `Accueil à ${accueilHours.length === 1 ? accueilHours[0] : `${accueilHours.slice(0, -1).join(", ")} ou ${accueilHours[accueilHours.length - 1]}`}` : null;
		const sections = projetSections(mission.description);
		const placeLabel = sections?.Lieu?.replace(/\.$/, "") || cityLabel;
		const dayLabel = formatProjetDay(mission.date_needed, mission.end_date) || period;
		const renderLinks = (para) => para.split(/(https:\/\/[^\s<>"')]+)/g).map((part, j) => /^https:\/\//.test(part) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
			href: part,
			target: "_blank",
			rel: "noopener noreferrer",
			className: "font-semibold text-primary underline underline-offset-4 break-all",
			children: part
		}, j) : part);
		const rubriques = sections ? [
			["Ce qu'on va faire", sections["Ce qu'on va faire"]],
			["Qui peut participer", sections["Qui peut participer"]],
			["Informations pratiques", sections["Informations pratiques"]]
		] : [];
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-h-screen bg-background text-foreground animate-fade-in",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
					title: buildMissionTitle(displayTitle, mission.city, {
						label: "projet participatif",
						separator: ", "
					}),
					description: metaDescription,
					image: ogImageProjet,
					noindex,
					canonical
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", {
					type: "application/ld+json",
					children: JSON.stringify({
						"@context": "https://schema.org",
						"@type": "WebPage",
						name: displayTitle,
						description: mission.description?.slice(0, 300) || metaDescription,
						inLanguage: "fr-FR",
						about: {
							"@type": "Thing",
							name: "Projet participatif"
						},
						contentLocation: {
							"@type": "Place",
							name: cityLabel
						},
						datePublished: mission.created_at
					})
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mb-8",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageBreadcrumb, { items: [{
								label: "Projets participatifs",
								href: "/projets"
							}, { label: displayTitle }] })
						}),
						ownerPanel,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
								className: "lg:col-span-8 min-w-0 space-y-[52px]",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "inline-flex flex-wrap items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-terra mb-4",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "inline-block h-px w-5 bg-terra",
													"aria-hidden": true
												}),
												"Projet participatif",
												natureLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "rounded-full border border-terra/30 bg-terra/10 px-3 py-1 normal-case tracking-normal text-[12px] font-semibold text-foreground",
													children: natureLabel
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
											className: "font-heading text-[2rem] lg:text-[2.5rem] font-bold leading-tight mb-3 text-foreground break-words",
											children: displayTitle
										}),
										sections?.["En bref"] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-lg leading-relaxed text-foreground/85 max-w-2xl",
											children: sections["En bref"]
										}) : metaLine && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-base text-muted-foreground",
											children: metaLine
										}),
										(dayLabel || placeLabel || accueilLabel) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
											className: "mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3",
											children: [
												["Quand", dayLabel],
												["Où", placeLabel],
												["Accueil", accueilLabel?.replace(/^Accueil à /, "")]
											].filter(([, v]) => v).map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-2xl border border-border bg-card px-4 py-3",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
													className: "text-[10px] font-bold uppercase tracking-widest text-muted-foreground",
													children: k
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
													className: "mt-1 text-base font-semibold text-foreground",
													children: v
												})]
											}, k))
										}),
										registrationOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-5 lg:hidden",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												asChild: true,
												className: "w-full h-auto py-4 rounded-full font-bold text-base whitespace-normal",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
													href: registrationUrl ?? void 0,
													target: "_blank",
													rel: "noopener noreferrer",
													children: "S'inscrire au chantier"
												})
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-2 text-center text-xs text-muted-foreground",
												children: "Sur le formulaire de l'organisateur"
											})]
										})
									] }),
									author && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
										className: "flex items-center gap-5",
										children: [author.avatar_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: avatarImageUrl(author.avatar_url, 64),
											alt: authorFirstName || "Le porteur du projet",
											className: "w-16 h-16 rounded-full object-cover border-2 border-background shadow-sm"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "w-16 h-16 rounded-full bg-muted flex items-center justify-center font-heading text-xl font-bold text-foreground",
											children: authorFirstName?.charAt(0) || "?"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-lg font-semibold text-foreground",
												children: registrationUrl ? authorFirstName ? `Annonce publiée par ${authorFirstName}` : "Annonce publiée par un membre" : authorFirstName ? `${authorFirstName} porte ce projet` : "Un membre porte ce projet"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm text-muted-foreground",
												children: [memberSinceLong(author.created_at), titlecaseCity(author.city) || null].filter(Boolean).join(" · ")
											})]
										})]
									}),
									rubriques.some(([, body]) => body) ? rubriques.filter(([, body]) => body).map(([title, body]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "font-heading text-2xl font-bold mb-3 text-foreground",
										children: title
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-base md:text-lg leading-relaxed text-foreground/85 break-words",
										children: renderLinks(body)
									})] }, title)) : mission.description && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "font-heading text-2xl md:text-3xl font-bold mb-5 text-foreground",
										children: "Le projet"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "space-y-4 text-base md:text-lg leading-relaxed text-foreground/85",
										children: projetParagraphs(mission.description).map((para, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "whitespace-pre-line break-words",
											children: renderLinks(para)
										}, i))
									})] }),
									projetPhotos.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
											href: projetPhotos[0],
											target: "_blank",
											rel: "noopener noreferrer",
											className: "inline-block max-w-full rounded-[1.5rem] border border-border bg-muted p-3",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
												src: projetPhotos[0],
												alt: registrationUrl ? "Affiche du chantier" : "Visuel du projet",
												className: "mx-auto block h-auto max-h-[280px] lg:max-h-[380px] w-auto max-w-full object-contain",
												loading: "eager"
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-2 text-sm",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
												href: projetPhotos[0],
												target: "_blank",
												rel: "noopener noreferrer",
												className: "font-semibold text-primary underline underline-offset-4",
												children: "Voir l'image en grand"
											})
										}),
										projetPhotos.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "mt-4 grid grid-cols-3 gap-3",
											children: projetPhotos.slice(1).map((src) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
												src,
												alt: "",
												className: "w-full aspect-[4/3] object-cover rounded-2xl border border-border",
												loading: "lazy"
											}, src))
										})
									] }),
									(transmisLabels.length > 0 || p.ce_que_vous_apprendrez) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
										className: "rounded-[2rem] border border-terra/25 bg-terra/[0.06] p-8 md:p-10",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
												className: "font-heading text-2xl md:text-3xl font-bold mb-4 text-foreground",
												children: "Ce que vous allez apprendre"
											}),
											transmisLabels.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
												className: "flex flex-wrap gap-2 mb-5",
												children: transmisLabels.map((label) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
													className: "rounded-full border border-terra/30 bg-background px-4 py-2 text-sm font-medium text-foreground",
													children: label
												}, label))
											}),
											p.ce_que_vous_apprendrez && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-lg leading-relaxed text-foreground/85 whitespace-pre-wrap",
												children: p.ce_que_vous_apprendrez
											})
										]
									}),
									!registrationUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "font-heading text-2xl md:text-3xl font-bold mb-4 text-foreground",
										children: "Pour participer"
									}), registrationUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-base md:text-lg leading-relaxed text-foreground/85",
										children: "L'inscription se fait sur le formulaire indiqué par l'organisation, avec le bouton « S'inscrire sur le formulaire »."
									}) : attendusLabels.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-lg leading-relaxed text-foreground/85",
										children: "Aucun prérequis, tout s'apprend sur place"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-lg leading-relaxed text-foreground/85 mb-4",
										children: "Il faut savoir faire"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
										className: "flex flex-wrap gap-2",
										children: attendusLabels.map((label) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
											className: "rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground",
											children: label
										}, label))
									})] })] }),
									offreItems.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "font-heading text-2xl md:text-3xl font-bold mb-5 text-foreground",
										children: "Ce qui est proposé"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
										className: "grid grid-cols-1 sm:grid-cols-3 gap-4",
										children: offreItems.map((label) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
											className: "rounded-2xl border border-border bg-card p-5",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm font-semibold text-foreground",
												children: label
											})
										}, label))
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
										className: "rounded-[2rem] border border-border bg-muted/50 p-8 md:p-10 space-y-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
												className: "font-heading text-2xl font-bold text-foreground",
												children: "Le cadre"
											}),
											registrationUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-base leading-relaxed text-foreground/85",
												children: "Guardiens relaie cette annonce publiée par un membre. Les informations ci-dessus sont celles déclarées dans l'annonce, et l'organisation du chantier gère l'accueil et les inscriptions."
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-base leading-relaxed text-foreground/85",
													children: "La participation est libre : chaque participant vient pour apprendre et donner un coup de main."
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-base leading-relaxed text-foreground/85",
													children: "Les échanges se font en temps et en savoir-faire, dans les deux sens."
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-base leading-relaxed text-foreground/85",
													children: "Le porteur du projet accueille chez lui, il reste responsable de son chantier et de sa sécurité."
												})
											] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
												to: "/actualites/chantier-participatif-projet-collectif-cadre-legal",
												className: "inline-block text-sm font-semibold text-primary underline underline-offset-4",
												children: "Lire le cadre légal du chantier participatif"
											})
										]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
								className: "lg:col-span-4 lg:sticky lg:top-8 space-y-6",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-card p-8 rounded-[2rem] shadow-xl shadow-foreground/5 border border-border",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mb-8 space-y-4",
											children: [
												period && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1",
													children: "Période"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-base font-semibold text-foreground",
													children: period
												})] }),
												projetDuration && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1",
													children: "Durée"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-base font-semibold text-foreground",
													children: projetDuration
												})] }),
												accueilHours.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1",
													children: "Horaires d'accueil"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-base font-semibold text-foreground",
													children: accueilHours.join(" ou ")
												})] }),
												mission.city && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1",
													children: "Lieu"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-base font-semibold text-foreground",
													children: placeLabel
												})] }),
												!registrationUrl && typeof p.max_participants === "number" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1",
													children: "Places"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-base font-semibold text-foreground",
													children: [p.max_participants, " participants au maximum"]
												})] })
											]
										}),
										ownerPanel ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-3",
											"data-testid": "projet-owner-aside",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm text-foreground/85 leading-relaxed",
												children: "Vous portez ce projet. Les candidatures reçues sont listées en haut de la page."
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												asChild: true,
												variant: "outline",
												className: "w-full rounded-full font-semibold",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
													href: `#${ownerPanelAnchor}`,
													children: "Voir les candidatures"
												})
											})]
										}) : registrationOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												asChild: true,
												className: "w-full h-auto py-4 rounded-full font-bold text-base whitespace-normal shadow-lg shadow-primary/20",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
													href: registrationUrl ?? void 0,
													target: "_blank",
													rel: "noopener noreferrer",
													children: "S'inscrire au chantier"
												})
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-center text-muted-foreground px-2 leading-relaxed",
												children: "Sur le formulaire de l'organisateur, hors de Guardiens."
											})]
										}) : registrationUrl || p.accepting_applications === false ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "rounded-2xl border border-border bg-muted/60 px-4 py-4 text-center text-sm text-foreground",
											children: "Ce projet a fermé ses candidatures."
										}) : onApply ? hasApplied ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "rounded-full border border-primary/30 bg-primary/10 px-4 py-4 text-center text-sm font-semibold text-foreground",
											children: "Votre candidature est partie"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-3",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
													htmlFor: "projet-apply-message",
													className: "block text-[10px] font-bold uppercase tracking-widest text-muted-foreground",
													children: "Votre message"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
													id: "projet-apply-message",
													value: applyMessage,
													onChange: (e) => onApplyMessageChange?.(e.target.value),
													rows: 4,
													placeholder: "Dites en quelques mots ce que vous venez chercher et ce que vous pouvez apporter sur place.",
													className: "rounded-2xl"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													type: "button",
													onClick: onApply,
													disabled: applying,
													className: "w-full py-6 rounded-full font-bold text-base shadow-lg shadow-primary/20",
													children: applying ? "Envoi en cours" : "Participer à ce projet"
												})
											]
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: `/inscription?redirect=${encodeURIComponent(projetRedirect)}`,
											className: "block",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												className: "w-full py-6 rounded-full font-bold text-base shadow-lg shadow-primary/20",
												children: "Participer à ce projet"
											})
										}),
										!ownerPanel && !registrationUrl && !hasApplied && p.accepting_applications !== false && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-5 text-xs text-center text-muted-foreground px-2 leading-relaxed",
											children: "Votre message part directement au porteur du projet."
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-card rounded-[2rem] overflow-hidden shadow-sm border border-border",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LazyApproximateLocationMap, {
										city: mission.city,
										postalCode: mission.postal_code,
										lat: mission.latitude,
										lng: mission.longitude,
										className: "h-40"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "p-4",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground leading-relaxed",
											children: registrationUrl ? "Localisation approximative. Le lieu exact et l'accueil sont précisés par l'organisateur." : t("mission_detail.location_note")
										})
									})]
								})]
							})]
						})
					]
				})
			]
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background text-foreground animate-fade-in",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
				title: buildMissionTitle(displayTitle, mission.city),
				description: metaDescription,
				image: ogImageCoupDeMain,
				noindex,
				ready: animalCare.ready && questionsReady
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", {
				type: "application/ld+json",
				children: JSON.stringify({
					"@context": "https://schema.org",
					"@type": "WebPage",
					name: displayTitle,
					description: mission.description?.slice(0, 300) || metaDescription,
					inLanguage: "fr-FR",
					about: {
						"@type": "Thing",
						name: catMeta.label
					},
					contentLocation: {
						"@type": "Place",
						name: cityLabel
					},
					datePublished: mission.created_at
				})
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthorReturnBanner, { redirect }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mb-8",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageBreadcrumb, { items: [
							{
								label: t("mission_detail.breadcrumb"),
								href: "/petites-missions"
							},
							...entraideCity ? [{
								label: entraideCity.name,
								href: `/petites-missions/${entraideCity.slug}`
							}] : mission.city ? [{
								label: cityLabel,
								href: `/petites-missions?city=${encodeURIComponent(mission.city)}`
							}] : [],
							{ label: displayTitle }
						] })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
							className: "lg:col-span-8 min-w-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
									className: "mb-10",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-3 mb-6 flex-wrap",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-terra",
												"data-testid": "need-eyebrow",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "inline-block h-px w-5 bg-terra",
													"aria-hidden": true
												}), mission.mission_type === "offre" ? catMeta.label : `Coup de main · ${cityLabel}`]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												variant: "outline",
												size: "sm",
												onClick: onShare,
												className: "gap-1.5 rounded-full ml-auto",
												"aria-label": t("mission_detail.share_aria"),
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "h-3.5 w-3.5" }),
													" ",
													t("mission_detail.share")
												]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
											className: h1Class,
											children: displayTitle
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap items-center gap-x-5 gap-y-2 text-base text-muted-foreground",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-1.5 h-1.5 rounded-full bg-foreground/30" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [cityLabel, mission.postal_code ? ` (${mission.postal_code.slice(0, 2)})` : ""] })]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-1.5 h-1.5 rounded-full bg-foreground/30" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("mission_detail.published_ago", { ago: timeAgoFr(mission.created_at) }) })]
												}),
												durationLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-1.5 h-1.5 rounded-full bg-foreground/30" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: durationLabel })]
												})
											]
										}),
										(viewCount > 0 || responsesCount > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground",
											children: [viewCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-3.5 w-3.5" }), t("mission_detail.views", { count: viewCount })]
											}), responsesCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "h-3.5 w-3.5" }), t("mission_detail.offers", { count: responsesCount })]
											})]
										})
									]
								}),
								!heroImage && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NeedPaperPanel, {
									className: "mb-12",
									category: mission.category,
									title: mission.title,
									description: mission.description,
									city: cityLabel
								}),
								heroImage && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mb-12 rounded-card overflow-hidden shadow-2xl shadow-foreground/10 bg-muted",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: heroImage,
										alt: t("mission_detail.photo_alt", { title: displayTitle }),
										className: "w-full aspect-video object-cover",
										loading: "eager",
										fetchpriority: "high",
										width: 1200,
										height: 675
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "max-w-2xl space-y-10",
									children: [
										author && (() => {
											const AuthorInner = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "shrink-0",
												children: author.avatar_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
													src: avatarImageUrl(author.avatar_url, 64),
													alt: authorFirstName || t("mission_detail.author_alt"),
													className: "w-16 h-16 rounded-full object-cover border-2 border-background shadow-sm"
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "w-16 h-16 rounded-full bg-muted flex items-center justify-center font-heading text-xl font-bold text-foreground",
													children: authorFirstName?.charAt(0) || "?"
												})
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-lg font-semibold text-foreground flex items-center gap-2 flex-wrap",
														children: [mission.mission_type === "offre" ? t("mission_detail.proposed_by", { name: authorFirstName || t("mission_detail.a_member") }) : t("mission_detail.asked_by", { name: authorFirstName || t("mission_detail.a_member") }), author.identity_verified && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "inline-flex items-center gap-1 text-xs font-medium text-success bg-success-soft px-2 py-0.5 rounded-full",
															title: t("mission_detail.identity_verified_title"),
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-3 w-3" }), t("mission_detail.identity_verified")]
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-sm text-muted-foreground",
														children: [memberSinceLong(author.created_at), titlecaseCity(author.city) || null].filter(Boolean).join(" · ")
													}),
													author.user_id && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-xs text-primary font-medium mt-1 group-hover:underline",
														children: t("mission_detail.see_profile")
													})
												]
											})] });
											return author.user_id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
												to: `/gardiens/${author.user_id}`,
												className: "group flex items-center gap-5 pb-8 border-b border-border hover:opacity-90 transition-opacity",
												children: AuthorInner
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex items-center gap-5 pb-8 border-b border-border",
												children: AuthorInner
											});
										})(),
										mission.mission_type !== "offre" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
											className: "grid grid-cols-2 gap-2.5",
											"data-testid": "need-facts",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-field border border-border bg-card px-3 py-2.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
													className: "text-xs font-semibold uppercase tracking-wider text-muted-foreground",
													children: "Quand"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
													className: "mt-0.5 text-[15px] font-medium text-foreground",
													children: needWhenLabel(mission.date_needed, mission.end_date)
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-field border border-border bg-card px-3 py-2.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
													className: "text-xs font-semibold uppercase tracking-wider text-muted-foreground",
													children: "Durée"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
													className: "mt-0.5 text-[15px] font-medium text-foreground",
													children: durationLabel || "À convenir ensemble"
												})]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
											className: "font-heading text-2xl md:text-3xl font-bold mb-5 text-foreground",
											children: mission.mission_type === "offre" ? "Le coup de main proposé" : t("mission_detail.mission_h2")
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "space-y-5 text-lg leading-relaxed text-foreground/85 whitespace-pre-wrap",
											children: mission.description
										})] }),
										animalCare.link && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-base",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
												to: animalCare.link.href,
												"data-testid": "animal-care-link",
												className: "font-semibold text-primary underline underline-offset-4",
												children: animalCare.link.label
											})
										}),
										mission.mission_type !== "offre" && (exchangeLine.kind === "fixed" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-base leading-relaxed text-foreground/85",
											"data-testid": "mission-exchange-line",
											children: exchangeLine.text
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
											className: "rounded-card bg-terra-soft px-4 py-3.5 space-y-1",
											"data-testid": "mission-exchange-line",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs font-semibold uppercase tracking-wider text-terra",
												children: exchangeLine.label
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "font-heading text-lg leading-snug text-foreground",
												children: exchangeLine.text
											})]
										})),
										mission.mission_type !== "offre" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MissionQuestions, {
											missionId: mission.id,
											authorFirstName: authorFirstName ?? null,
											needTitle: displayTitle,
											userId: null,
											isAuthor: false,
											isOpen: mission.status === "open",
											loginRedirect: redirect,
											onLoaded: onQuestionsLoaded
										})
									]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
							className: "lg:col-span-4 lg:sticky lg:top-8 space-y-6",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-card p-8 rounded-card shadow-xl shadow-foreground/5 border border-border",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mb-8 space-y-4",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1",
												children: t("mission_detail.status")
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-2 text-sm font-medium text-success",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2 h-2 rounded-full bg-success" }), mission.status === "open" ? t("mission_detail.status_open") : t("mission_detail.status_closed")]
											})] }),
											durationLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1",
												children: t("mission_detail.availability")
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-base font-semibold text-foreground",
												children: durationLabel
											})] }),
											(mission.date_needed || mission.end_date) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1",
												children: t("mission_detail.period")
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-base font-semibold text-foreground",
												children: [mission.date_needed ? calendarDate(mission.date_needed).toLocaleDateString("fr-FR", {
													day: "numeric",
													month: "long"
												}) : t("mission_detail.asap"), mission.end_date ? ` → ${calendarDate(mission.end_date).toLocaleDateString("fr-FR", {
													day: "numeric",
													month: "long"
												})}` : ""]
											})] }),
											mission.category === "animals" && (mission.pet_species || mission.pet_size) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1",
												children: t("mission_detail.animal")
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-base font-semibold text-foreground capitalize",
												children: [mission.pet_species, mission.pet_size].filter(Boolean).join(" · ")
											})] })
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: canHelpHref,
										className: "hidden lg:block",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											className: "w-full py-6 rounded-full font-bold text-base shadow-lg shadow-primary/20",
											children: mission.mission_type === "offre" ? t("mission_detail.cta_help") : ENTRAIDE_COPY.canHelp
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-5 text-xs text-center text-muted-foreground px-2 leading-relaxed",
										children: t("mission_detail.signup_2min")
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-6 pt-6 border-t border-border space-y-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-center text-muted-foreground",
											children: t("mission_detail.already_member")
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: `/login?redirect=${encodeURIComponent(redirect)}`,
											className: "block",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												variant: "outline",
												className: "w-full rounded-full",
												children: t("mission_detail.login")
											})
										})]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-card rounded-card overflow-hidden shadow-sm border border-border",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LazyApproximateLocationMap, {
									city: mission.city,
									postalCode: mission.postal_code,
									lat: mission.latitude,
									lng: mission.longitude,
									className: "h-40"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "p-4",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground leading-relaxed",
										children: t("mission_detail.location_note")
									})
								})]
							})]
						})]
					}),
					relatedMissions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "mt-24 md:mt-32 pt-16 border-t border-border",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: relatedNear ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-heading text-3xl md:text-4xl font-bold mb-2",
								children: t("mission_detail.related_title")
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-muted-foreground text-lg",
								children: t("mission_detail.related_sub", { city: cityLabel })
							})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-heading text-3xl md:text-4xl font-bold mb-2",
								children: "D'autres coups de main sur Guardiens"
							}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/petites-missions",
								className: "font-bold text-sm border-b-2 border-foreground pb-1 hover:opacity-70 transition-opacity self-start md:self-auto",
								children: t("mission_detail.browse_all")
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3",
							children: relatedMissions.slice(0, 3).map((rm) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RelatedMissionCard, {
								to: `/petites-missions/${rm.slug || rm.id}`,
								photo: Array.isArray(rm.photos) ? rm.photos[0] : null,
								category: rm.category,
								title: sanitizeUserTitle(rm.title) || rm.title,
								description: rm.description ?? null,
								city: titlecaseCity(rm.city),
								timeAgo: timeAgoFr(rm.created_at)
							}, rm.id))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
						className: "mt-24 md:mt-28 bg-hero-paper text-foreground rounded-card border border-border p-8 md:p-14",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "max-w-3xl mx-auto text-center space-y-6",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-heading text-3xl md:text-4xl font-bold",
									children: t("mission_detail.cta_title")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-lg text-foreground/85 leading-relaxed",
									children: t("mission_detail.cta_body")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap gap-3 justify-center pt-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: `/inscription?redirect=${encodeURIComponent(redirect)}`,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "lg",
											variant: "outline",
											className: "rounded-full font-bold border-primary text-primary",
											children: t("mission_detail.cta_signup")
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: `/login?redirect=${encodeURIComponent(redirect)}`,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "lg",
											variant: "ghost",
											className: "rounded-full font-bold",
											children: t("mission_detail.login")
										})
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center justify-center gap-5 pt-4 text-sm text-muted-foreground",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4" }),
											" ",
											t("mission_detail.no_card")
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4" }),
											" ",
											t("mission_detail.two_minutes")
										]
									})]
								})
							]
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "lg:hidden h-20",
				"aria-hidden": true
			})
		]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "lg:hidden fixed bottom-[calc(var(--bottom-nav-h,0px)+var(--cookie-banner-h,0px))] inset-x-0 z-40 border-t border-border bg-background/95 backdrop-blur px-4 py-3 shadow-[0_-8px_20px_-12px_hsl(var(--foreground)/0.15)]",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-3",
			children: [notifiedLine(notifiedCount) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex min-w-0 flex-1 flex-col",
				"data-testid": "mission-notified-line",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-sm font-semibold text-foreground",
					children: notifiedLine(notifiedCount)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-sm text-muted-foreground",
					children: responsesLine(responsesCount)
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: canHelpHref,
				className: notifiedLine(notifiedCount) ? "shrink-0" : "block w-full",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					className: `${notifiedLine(notifiedCount) ? "px-7" : "w-full"} min-h-12 rounded-full font-bold text-base`,
					children: mission.mission_type === "offre" ? t("mission_detail.sticky_cta") : ENTRAIDE_COPY.canHelp
				})
			})]
		})
	})] });
};
/** Statut lisible d'une candidature de projet, côté porteur (lot X2). */
var PROJET_RESPONSE_STATUS_LABELS = {
	pending: "Nouvelle candidature",
	accepted: "Personne retenue",
	declined: "Candidature écartée"
};
/**
* Carte "réponse" (esprit commentaire) sur une petite mission.
* - Lecture privée : seuls l'auteur de la réponse, l'auteur de la mission et les
*   administrateurs peuvent lire cette réponse (policies de small_mission_responses).
* - L'auteur de la mission peut « Choisir {prénom} » ou décliner.
* - Seul l'auteur de la mission peut dire « Merci » (helpful_count).
*/
var MissionResponseCard = ({ response: r, isAuthor, currentUserId, missionOwnerId, processing, pendingCount = 0, onSelect, onDecline, onOpenMessages, variant = "mission" }) => {
	const isProjet = variant === "projet";
	const { toast } = useToast();
	const [count, setCount] = (0, import_react.useState)(r.helpful_count ?? 0);
	const [thanked, setThanked] = (0, import_react.useState)(false);
	const [opening, setOpening] = (0, import_react.useState)(false);
	const openMessages = async () => {
		if (opening) return;
		setOpening(true);
		try {
			await onOpenMessages();
		} finally {
			setOpening(false);
		}
	};
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [acceptMode, setAcceptMode] = (0, import_react.useState)("decline_others");
	const isOwnResponse = currentUserId && r.responder_id === currentUserId;
	const canThank = !!currentUserId && !isOwnResponse && currentUserId === missionOwnerId;
	(0, import_react.useEffect)(() => {
		if (!currentUserId) return;
		let cancelled = false;
		supabase.from("small_mission_response_thanks").select("response_id").eq("response_id", r.id).eq("user_id", currentUserId).maybeSingle().then(({ data }) => {
			if (!cancelled) setThanked(!!data);
		});
		return () => {
			cancelled = true;
		};
	}, [r.id, currentUserId]);
	const toggleThanks = async () => {
		if (!currentUserId || busy) return;
		setBusy(true);
		if (thanked) {
			const { error } = await supabase.from("small_mission_response_thanks").delete().eq("response_id", r.id).eq("user_id", currentUserId);
			if (!error) {
				setThanked(false);
				setCount((c) => Math.max(c - 1, 0));
			}
		} else {
			const { error } = await supabase.from("small_mission_response_thanks").insert({
				response_id: r.id,
				user_id: currentUserId
			});
			if (error) toast({
				variant: "destructive",
				title: "Merci non enregistré",
				description: error.message
			});
			else {
				setThanked(true);
				setCount((c) => c + 1);
			}
		}
		setBusy(false);
	};
	const isWithdrawn = r.status === "withdrawn";
	/**
	* « Ce que je propose volontiers » : la phrase libre du profil de la
	* personne. Lue seulement par l'auteur de la demande, au moment où il
	* choisit, jamais affichée publiquement.
	*/
	const [helpsWith, setHelpsWith] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!isAuthor || !r.responder_id) return;
		let cancelled = false;
		supabase.from("public_helpers").select("id, helps_with").eq("id", r.responder_id).maybeSingle().then(({ data }) => {
			if (!cancelled) setHelpsWith(data?.helps_with ?? null);
		});
		return () => {
			cancelled = true;
		};
	}, [isAuthor, r.responder_id]);
	const distanceKm = typeof r.distance_km === "number" ? Math.round(r.distance_km) : null;
	const trust = responderTrust(r.responder);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("article", {
		className: cn("bg-card rounded-2xl border p-4 md:p-5 transition-colors", r.status === "accepted" && "border-success/40 bg-success-soft/30", !r.status || r.status === "pending" ? "border-border" : "", isWithdrawn && "border-border opacity-60 grayscale"),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-start gap-3 md:gap-4",
			children: [r.responder?.avatar_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: sitterProfileHref(r.responder_id, "coup-de-main"),
				className: "shrink-0",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: avatarImageUrl(r.responder.avatar_url, 48),
					alt: "",
					className: "w-10 h-10 md:w-12 md:h-12 rounded-full object-cover"
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: sitterProfileHref(r.responder_id, "coup-de-main"),
				className: "w-10 h-10 md:w-12 md:h-12 rounded-full bg-muted flex items-center justify-center font-bold shrink-0",
				children: r.responder?.first_name?.charAt(0) || "?"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 min-w-0",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-2 mb-1 flex-wrap",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: sitterProfileHref(r.responder_id, "coup-de-main"),
							className: "font-semibold text-sm hover:underline inline-flex items-center gap-1.5",
							children: [
								r.responder?.first_name || "Un membre",
								r.status === "accepted" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1 text-[10px] font-semibold text-success bg-success/10 px-2 py-0.5 rounded-full",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-3 w-3" }), " Personne retenue"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MissionBadgesReceived, {
									profileId: r.responder_id,
									variant: "compact"
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: format(new Date(r.created_at), "d MMM à HH:mm", { locale: fr })
						})]
					}),
					isProjet && isAuthor && r.status !== "accepted" && !isWithdrawn && PROJET_RESPONSE_STATUS_LABELS[r.status || "pending"] && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold text-muted-foreground mb-1",
						"data-testid": "projet-response-status",
						children: PROJET_RESPONSE_STATUS_LABELS[r.status || "pending"]
					}),
					(trust.verified || trust.memberSince) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted-foreground mb-1 flex flex-wrap items-center gap-1.5",
						"data-testid": "response-trust",
						children: [
							trust.verified && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-1 font-medium text-primary",
								"data-testid": "response-verified",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerifiedBadge, { size: "sm" }), "Identité vérifiée"]
							}),
							trust.verified && trust.memberSince && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "·"
							}),
							trust.memberSince && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"data-testid": "response-member-since",
								children: trust.memberSince
							})
						]
					}),
					distanceKm !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted-foreground mb-1",
						children: [
							"À ",
							distanceKm,
							" km de vous"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-foreground/85 leading-relaxed whitespace-pre-wrap",
						children: r.message
					}),
					helpsWith && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2 rounded-xl border border-border bg-muted/30 p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] font-semibold uppercase tracking-wide text-muted-foreground",
							children: "Ce que je propose volontiers"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-0.5 text-sm text-foreground/85",
							children: helpsWith
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 mt-3 flex-wrap",
						children: [
							canThank && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: toggleThanks,
								disabled: busy,
								"aria-pressed": thanked,
								"aria-busy": busy,
								"aria-label": `${thanked ? "Retirer le merci" : "Dire merci"} à ${r.responder?.first_name || "cette personne"}${count > 0 ? ` (${count} merci${count > 1 ? "s" : ""} pour l'instant)` : ""}`,
								className: cn("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40", thanked ? "bg-primary text-primary-foreground border-primary" : "bg-card text-foreground/70 border-border hover:bg-accent"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {
									"aria-hidden": "true",
									className: cn("h-3.5 w-3.5", thanked && "fill-current")
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Merci ", count > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "tabular-nums",
									children: ["· ", count]
								})] })]
							}),
							!canThank && count > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-1.5 text-xs text-muted-foreground",
								"aria-label": `${count} merci${count > 1 ? "s" : ""} reçu${count > 1 ? "s" : ""}`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {
										"aria-hidden": "true",
										className: "h-3.5 w-3.5"
									}),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										"aria-hidden": "true",
										children: [
											count,
											" merci",
											count > 1 ? "s" : ""
										]
									})
								]
							}),
							isProjet && isAuthor && (!r.status || r.status === "pending" || r.status === "accepted") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								variant: "outline",
								onClick: onOpenMessages,
								"aria-label": `${r.conversation_id ? "Ouvrir la conversation avec" : "Écrire à"} ${r.responder?.first_name || "cette personne"}`,
								className: "rounded-full gap-2 ml-auto min-h-11",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, {
									"aria-hidden": "true",
									className: "h-3.5 w-3.5"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: r.conversation_id ? "Ouvrir la conversation" : `Écrire à ${r.responder?.first_name || "cette personne"}` })]
							}),
							isProjet && isAuthor && (!r.status || r.status === "pending") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialog, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTrigger, {
								asChild: true,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "sm",
									disabled: processing,
									"aria-disabled": processing,
									"aria-busy": processing,
									"aria-label": `Choisir ${r.responder?.first_name || "cette personne"}`,
									className: "rounded-full min-h-11",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
										"aria-hidden": "true",
										className: "h-3.5 w-3.5 mr-1"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: processing ? "Enregistrement en cours..." : `Choisir ${r.responder?.first_name || "cette personne"}` })]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogTitle, { children: [
								"Choisir ",
								r.responder?.first_name || "cette personne",
								" ?"
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, { children: "Le projet passe en cours et les candidatures se ferment. Les autres candidatures restent en attente, et vous pouvez rouvrir les candidatures à tout moment depuis cette page." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, { children: "Annuler" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogAction, {
								onClick: () => onSelect("keep"),
								children: ["Choisir ", r.responder?.first_name || "cette personne"]
							})] })] })] }),
							isProjet && isAuthor && (!r.status || r.status === "pending") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "ghost",
								onClick: onDecline,
								disabled: processing,
								"aria-disabled": processing,
								"aria-label": `Écarter la candidature de ${r.responder?.first_name || "cette personne"}`,
								className: "rounded-full text-muted-foreground min-h-11",
								children: "Écarter"
							}),
							!isProjet && isAuthor && r.status === "pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "sm",
									variant: "outline",
									onClick: () => void openMessages(),
									disabled: processing || opening,
									"aria-busy": opening,
									"data-write-before-choose": true,
									"aria-label": `${r.conversation_id ? "Ouvrir la conversation avec" : "Écrire à"} ${r.responder?.first_name || "cette personne"}`,
									className: "rounded-full gap-2 ml-auto min-h-11",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, {
										"aria-hidden": "true",
										className: "h-3.5 w-3.5"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: r.conversation_id ? "Ouvrir la conversation" : `Écrire à ${r.responder?.first_name || "cette personne"}` })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialog, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTrigger, {
									asChild: true,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										size: "sm",
										disabled: processing,
										"aria-disabled": processing,
										"aria-busy": processing,
										"aria-label": `Choisir ${r.responder?.first_name || "cette personne"}`,
										className: "rounded-full min-h-11",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
											"aria-hidden": "true",
											className: "h-3.5 w-3.5 mr-1"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: processing ? "Enregistrement en cours..." : `Choisir ${r.responder?.first_name || "cette personne"}` })]
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogTitle, { children: [
										"Choisir ",
										r.responder?.first_name || "cette personne",
										" ?"
									] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, { children: "Vous confirmez publiquement que cette personne vous aide sur cette mission. Elle apparaîtra comme « Personne retenue » ici et sur son profil public." })] }),
									pendingCount > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-border bg-muted/40 p-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs font-semibold text-foreground mb-2",
											children: [
												pendingCount - 1,
												" autre",
												pendingCount - 1 > 1 ? "s" : "",
												" réponse",
												pendingCount - 1 > 1 ? "s" : "",
												" en attente"
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(RadioGroup, {
											value: acceptMode,
											onValueChange: (v) => setAcceptMode(v),
											className: "space-y-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-start gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioGroupItem, {
													value: "decline_others",
													id: `mode-decline-${r.id}`,
													className: "mt-0.5"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
													htmlFor: `mode-decline-${r.id}`,
													className: "text-sm font-normal leading-snug cursor-pointer",
													children: "Prévenir les autres que la place est prise (recommandé)"
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-start gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioGroupItem, {
													value: "keep",
													id: `mode-keep-${r.id}`,
													className: "mt-0.5"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
													htmlFor: `mode-keep-${r.id}`,
													className: "text-sm font-normal leading-snug cursor-pointer",
													children: "Laisser les autres réponses en attente"
												})]
											})]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, { children: "Annuler" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogAction, {
										onClick: () => onSelect(acceptMode),
										children: ["Choisir ", r.responder?.first_name || "cette personne"]
									})] })
								] })] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "ghost",
									onClick: onDecline,
									disabled: processing,
									"aria-disabled": processing,
									"aria-label": `Écarter la réponse de ${r.responder?.first_name || "cette personne"}`,
									className: "rounded-full text-muted-foreground min-h-11",
									children: "Écarter"
								})
							] }),
							!isProjet && isAuthor && r.status === "accepted" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								variant: "outline",
								onClick: onOpenMessages,
								"aria-label": `Ouvrir la messagerie avec ${r.responder?.first_name || "cette personne"}`,
								className: "rounded-full gap-2 ml-auto min-h-11",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, {
									"aria-hidden": "true",
									className: "h-3.5 w-3.5"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Messagerie" })]
							}),
							!isAuthor && r.status === "declined" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] text-muted-foreground italic ml-auto",
								role: "status",
								children: "Non retenu(e)"
							}),
							isWithdrawn && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] text-muted-foreground italic ml-auto",
								role: "status",
								children: "Réponse retirée"
							})
						]
					})
				]
			})]
		})
	});
};
/**
* Retourne true uniquement si `viewerId` et `ownerId` sont des chaînes
* non vides strictement égales.
*/
function isOwner(viewerId, ownerId) {
	if (typeof viewerId !== "string" || typeof ownerId !== "string") return false;
	if (viewerId.length === 0 || ownerId.length === 0) return false;
	return viewerId === ownerId;
}
/**
* Variante orientée objet : prend la ressource et un sélecteur d'owner id.
* Pratique quand on travaille avec un objet possiblement nul.
*/
function isAuthorOf(viewerId, resource, ownerKey = "user_id") {
	if (!resource) return false;
	const ownerId = resource[ownerKey];
	return isOwner(viewerId, typeof ownerId === "string" ? ownerId : null);
}
//#endregion
export { RelatedMissionCard as a, needWhenLabel as c, useMissionNotifiedCount as d, useMissionResponseCount as f, PublicMissionView as i, notifiedLine as l, MissionResponseCard as n, isAuthorOf as o, visibleResponseCount as p, NeedPaperPanel as r, needTitleSizeClass as s, MissionQuestions as t, responsesLine as u };
