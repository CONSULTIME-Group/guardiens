import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { a as useLocation$1, c as useSearchParams, o as useNavigate$1, s as useParams$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { o as useTranslation } from "./react-DN1aXhBb.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as Calendar } from "../_libs/lucide-react25.mjs";
import { t as Check } from "../_libs/lucide-react31.mjs";
import { t as ChevronLeft } from "../_libs/lucide-react33.mjs";
import { t as ChevronRight } from "../_libs/lucide-react34.mjs";
import { t as CircleCheck } from "../_libs/lucide-react38.mjs";
import { t as CircleX } from "../_libs/lucide-react43.mjs";
import { t as Clock } from "../_libs/lucide-react46.mjs";
import { n as Dog, t as Flower2 } from "../_libs/lucide-react55.mjs";
import { t as Handshake } from "../_libs/lucide-react78.mjs";
import { t as Heart } from "../_libs/lucide-react81.mjs";
import { t as MapPin } from "../_libs/lucide-react106.mjs";
import { t as MessageSquare } from "../_libs/lucide-react113.mjs";
import { t as RotateCcw } from "../_libs/lucide-react128.mjs";
import { t as Send } from "../_libs/lucide-react134.mjs";
import { t as Share2 } from "../_libs/lucide-react137.mjs";
import { t as ShieldCheck } from "../_libs/lucide-react139.mjs";
import { t as Sparkles } from "../_libs/lucide-react143.mjs";
import { t as Star } from "../_libs/lucide-react146.mjs";
import { t as ThumbsDown } from "../_libs/lucide-react150.mjs";
import { t as ThumbsUp } from "../_libs/lucide-react151.mjs";
import { t as Users } from "../_libs/lucide-react161.mjs";
import { t as X } from "../_libs/lucide-react167.mjs";
import { r as PublicHeader } from "./PublicHeader-LdIbaFps.mjs";
import { t as PublicFooter } from "./PublicFooter-D6iW-Xt0.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
import { t as parseISO } from "../_libs/date-fns31.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { t as PageBreadcrumb } from "./PageBreadcrumb-C5YFlIe1.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, l as AlertDialogTrigger, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-BQ_bUnUG.mjs";
import { t as Label } from "./label-BPuF5-mq.mjs";
import { n as MISSION_CATEGORIES, r as MISSION_CATEGORY_LABEL } from "./missionCategories-CoPyOVKo.mjs";
import { n as haversineDistance } from "./geo-nnMrLDGW.mjs";
import { t as avatarImageUrl } from "./storageImage-nyidlxFN.mjs";
import { n as logger } from "./logger-Yp1Jdho3.mjs";
import { n as useToast } from "./use-toast-KrvZ-dr_.mjs";
import { t as useSubscriptionAccess } from "./useSubscriptionAccess-D-ZuhXI-.mjs";
import { AppLayout } from "./AppLayout-DxqRqrMK.mjs";
import { t as useAccessLevel } from "./useAccessLevel-Y5kMRPHt.mjs";
import { t as sanitizeUserTitle } from "./sanitizeTitle-CiYUc7Aw.mjs";
import { n as moneyWordingSignals } from "./missionContentGuards-BNy0rHHo.mjs";
import { t as PublicLoadError } from "./ErrorPage-D1Mhq6bh.mjs";
import { i as legacyProjetRedirectTarget } from "./projetSeo-DtjZ3kr2.mjs";
import { t as LegacyProjetRedirect } from "./LegacyProjetRedirect-C9dC0kyx.mjs";
import { i as buildMissionTitle, o as formatCityName } from "./seoTitle-BrQnaD8L.mjs";
import { t as buildOgImageUrl } from "./ogImage-CQ_9zFpp.mjs";
import { r as haversineDistance$1 } from "./geocode--nw7k58q.mjs";
import { c as sitModeLine, r as isMissionSitMode } from "./missionSitMode-BQRx8Q38.mjs";
import { r as resolveExchangeLine } from "./entraideExchange-C3-tDZyM.mjs";
import { i as publishedReachLine, n as ENTRAIDE_DURATION_LABELS, t as ENTRAIDE_COPY } from "./entraideCopy-BC_oe3qW.mjs";
import { t as IdentityRecommendedHint } from "./IdentityRecommendedHint-CpyWYLEG.mjs";
import { t as AccessGateBanner } from "./AccessGateBanner-Cvs89nNM.mjs";
import { t as ReportButton } from "./ReportButton-BUKUsy-t.mjs";
import { t as needExcerpt } from "./needExcerpt-Dfemzo-8.mjs";
import { n as respondToMission, t as CanHelpDialog } from "./CanHelpDialog-bTLAkR0c.mjs";
import { i as pendingResponseText, r as openConversationLabel } from "./missionOfferConversation-DzXiQAqR.mjs";
import { t as PushMomentOffer } from "./PushMomentOffer-BMZpaptY.mjs";
import { t as LazyApproximateLocationMap } from "./LazyApproximateLocationMap-DnLLpXmA.mjs";
import { a as RelatedMissionCard, c as needWhenLabel, d as useMissionNotifiedCount, f as useMissionResponseCount, i as PublicMissionView, l as notifiedLine, n as MissionResponseCard, o as isAuthorOf, p as visibleResponseCount, r as NeedPaperPanel, s as needTitleSizeClass, t as MissionQuestions, u as responsesLine } from "./ownership-B6ciGp_k.mjs";
import { t as isIndexableEntraideMission } from "./missionSeo-Behvb6re.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/SmallMissionDetail-CZyvOKpz.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var KEY = "guardiens_mission_source";
var TTL_MS = 864e5;
/** Déduit la provenance à partir des UTM puis, à défaut, du référent interne. */
function resolveMissionSource(search, referrer) {
	let utm_campaign = null;
	let utm_source = null;
	try {
		const params = new URLSearchParams(search);
		utm_campaign = params.get("utm_campaign");
		utm_source = params.get("utm_source");
	} catch {}
	const campaign = (utm_campaign || "").toLowerCase();
	if (campaign.includes("invitation")) return {
		source: "invitation",
		utm_campaign,
		utm_source
	};
	if (campaign.includes("digest") || campaign.includes("nudge")) return {
		source: "digest_email",
		utm_campaign,
		utm_source
	};
	if ((utm_source || "").toLowerCase() === "email") return {
		source: "digest_email",
		utm_campaign,
		utm_source
	};
	if (/\/petites-missions\/?($|\?)/.test(referrer || "")) return {
		source: "feed",
		utm_campaign,
		utm_source
	};
	return {
		source: "direct",
		utm_campaign,
		utm_source
	};
}
/** À appeler à l'affichage d'une fiche. Renvoie la provenance retenue. */
function captureMissionSource(missionId) {
	const resolved = resolveMissionSource(typeof window !== "undefined" ? window.location.search : "", typeof document !== "undefined" ? document.referrer : "");
	if (typeof window === "undefined") return resolved.source;
	try {
		const payload = {
			mission_id: missionId,
			source: resolved.source,
			utm_campaign: resolved.utm_campaign,
			utm_source: resolved.utm_source,
			timestamp: Date.now()
		};
		window.sessionStorage.setItem(KEY, JSON.stringify(payload));
	} catch {}
	return resolved.source;
}
/** Lit la provenance stockée pour cette publication. Retombe sur « direct ». */
function readMissionSource(missionId) {
	if (typeof window === "undefined") return {
		source: "direct",
		utm_campaign: null
	};
	try {
		const raw = window.sessionStorage.getItem(KEY);
		if (!raw) return {
			source: "direct",
			utm_campaign: null
		};
		const parsed = JSON.parse(raw);
		if (!parsed || parsed.mission_id !== missionId) return {
			source: "direct",
			utm_campaign: null
		};
		if (Date.now() - (parsed.timestamp || 0) > TTL_MS) return {
			source: "direct",
			utm_campaign: null
		};
		return {
			source: parsed.source,
			utm_campaign: parsed.utm_campaign ?? null
		};
	} catch {
		return {
			source: "direct",
			utm_campaign: null
		};
	}
}
var UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** Coups de main proches, classés comme dans la page : proches d'abord, sinon la sélection entière. */
function rankRelatedMissions(mission, pool) {
	let ranked = pool;
	if (mission.latitude && mission.longitude) {
		const me = {
			lat: mission.latitude,
			lng: mission.longitude
		};
		const withDist = pool.map((r) => ({
			...r,
			__distance_km: r.latitude && r.longitude ? haversineDistance(me, {
				lat: r.latitude,
				lng: r.longitude
			}) : null
		})).sort((a, b) => (a.__distance_km ?? Number.POSITIVE_INFINITY) - (b.__distance_km ?? Number.POSITIVE_INFINITY));
		const near = withDist.filter((r) => typeof r.__distance_km === "number" && r.__distance_km <= 100);
		ranked = near.length > 0 ? near : withDist;
	}
	return ranked.slice(0, 3);
}
async function loadNeedVisitorBundle(id) {
	const empty = {
		id,
		failed: false,
		need: null,
		author: null,
		related: [],
		projetRedirect: null,
		canonicalRedirect: null
	};
	try {
		const isUuid = UUID_RE.test(id);
		const query = supabase.from("public_small_missions").select("*");
		const result = await (isUuid ? query.eq("id", id) : query.eq("slug", id)).maybeSingle();
		if (result.error) return {
			...empty,
			failed: true
		};
		const m = result.data;
		if (!m) return empty;
		const projetRedirect = legacyProjetRedirectTarget(m);
		if (projetRedirect) return {
			...empty,
			projetRedirect
		};
		if (isUuid && m.slug) return {
			...empty,
			canonicalRedirect: `/petites-missions/${m.slug}`
		};
		const [authorRes, relatedRes] = await Promise.all([supabase.rpc("get_mission_author_public", { _mission_id: m.id }), supabase.from("public_small_missions").select("id, slug, title, description, category, city, postal_code, created_at, duration_estimate, photos, mission_type, exchange_offer, latitude, longitude").eq("status", "open").neq("id", m.id).neq("category", "projet").or(`category.eq.${m.category},city.eq.${m.city}`).order("created_at", { ascending: false }).limit(30)]);
		const authorRow = Array.isArray(authorRes.data) ? authorRes.data[0] : authorRes.data;
		let helpsWith = null;
		if (authorRow?.user_id) try {
			const { data: hw } = await supabase.from("public_helpers").select("helps_with").eq("id", authorRow.user_id).maybeSingle();
			helpsWith = hw?.helps_with ?? null;
		} catch {}
		return {
			...empty,
			need: m,
			author: authorRow ? {
				...authorRow,
				created_at: authorRow.member_since,
				helps_with: helpsWith
			} : null,
			related: rankRelatedMissions(m, relatedRes.data || [])
		};
	} catch {
		return {
			...empty,
			failed: true
		};
	}
}
/** Lecture du serveur, reprise telle quelle par le navigateur (jamais relancée ici). */
function useNeedVisitorSeed(id) {
	const { data } = useQuery({
		queryKey: ["mission-visitor", id ?? ""],
		queryFn: () => loadNeedVisitorBundle(id),
		enabled: typeof window === "undefined" && !!id && !id.startsWith("demo-"),
		staleTime: Infinity
	});
	return data && data.id === id && !data.failed ? data : null;
}
var MissionPhotoGallery = ({ photos }) => {
	const [lightboxIndex, setLightboxIndex] = (0, import_react.useState)(null);
	if (!photos || photos.length === 0) return null;
	const openLightbox = (i) => setLightboxIndex(i);
	const closeLightbox = () => setLightboxIndex(null);
	const goPrev = () => setLightboxIndex((prev) => prev !== null && prev > 0 ? prev - 1 : photos.length - 1);
	const goNext = () => setLightboxIndex((prev) => prev !== null && prev < photos.length - 1 ? prev + 1 : 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex gap-3 overflow-x-auto pb-2 mb-6 scrollbar-thin",
		children: photos.map((url, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			onClick: () => openLightbox(i),
			className: "shrink-0 w-32 h-24 rounded-xl overflow-hidden border border-border hover:ring-2 hover:ring-primary/30 transition-all",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: url,
				alt: "",
				className: "w-full h-full object-cover"
			})
		}, url))
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open: lightboxIndex !== null,
		onOpenChange: closeLightbox,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-w-3xl p-0 bg-black/95 border-none overflow-hidden",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
					className: "sr-only",
					children: "Photo de la mission"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
					className: "sr-only",
					children: "Aperçu agrandi des photos de la mission."
				}),
				lightboxIndex !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative flex items-center justify-center min-h-[50vh]",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: photos[lightboxIndex],
							alt: "",
							className: "max-w-full max-h-[80vh] object-contain"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: closeLightbox,
							className: "absolute top-3 right-3 w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-colors",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" })
						}),
						photos.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: goPrev,
							className: "absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-colors",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "h-5 w-5" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: goNext,
							className: "absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-colors",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-5 w-5" })
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "absolute bottom-3 left-1/2 -translate-x-1/2 text-white/60 text-xs",
							children: [
								lightboxIndex + 1,
								" / ",
								photos.length
							]
						})
					]
				})
			]
		})
	})] });
};
/**
* Bandeau de confirmation post-publication d'une petite mission.
*
* Affiché UNIQUEMENT si :
*   - l'URL contient ?published=1 (prop `published`)
*   - ET l'utilisateur courant est bien l'auteur de la mission (prop `isAuthor`)
*
* Les deux conditions sont contrôlées en amont par le parent (verrou strict),
* mais on les revérifie ici par défense en profondeur.
*
* Les actions :
*   - "Partager le lien" : navigator.share si dispo, sinon clipboard.
*     URL partagée TOUJOURS nettoyée (sans ?published=1).
*   - "Retour à mon tableau de bord" : lien vers /dashboard.
*   - X : déclenche `onClose` (le parent supprime ?published=1 de l'URL).
*/
function MissionPublishedBanner({ missionTitle, isAuthor, published, onClose, onToast, dashboardHref = "/dashboard", waveAudience = null }) {
	if (!published || !isAuthor) return null;
	const handleShare = async () => {
		const cleanUrl = (typeof window !== "undefined" ? window.location.href : "").split("?")[0];
		if (typeof navigator !== "undefined" && navigator.share) try {
			await navigator.share({
				title: missionTitle,
				url: cleanUrl
			});
			return;
		} catch {}
		try {
			await navigator.clipboard.writeText(cleanUrl);
			onToast({
				title: "Lien copié.",
				description: "Vous pouvez le partager où vous voulez."
			});
		} catch {
			onToast({
				title: "Copie impossible.",
				description: "Sélectionnez l'URL manuellement.",
				variant: "destructive"
			});
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"data-testid": "mission-published-banner",
		className: "relative rounded-xl border border-primary/20 bg-primary/5 p-5 mb-6 animate-fade-in motion-reduce:animate-none",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: onClose,
				"aria-label": "Fermer la confirmation",
				className: "absolute right-3 top-3 rounded-md p-1 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				className: "font-heading font-semibold text-foreground pr-8",
				children: [ENTRAIDE_COPY.needOnline, "."]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 text-sm text-muted-foreground",
				children: [publishedReachLine(waveAudience), " Vous choisissez qui vous aide."]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex flex-wrap items-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					size: "sm",
					onClick: handleShare,
					children: "Partager le lien"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: dashboardHref,
					className: "text-sm text-primary hover:underline",
					children: "Retour à mon tableau de bord"
				})]
			})
		]
	});
}
Object.fromEntries(MISSION_CATEGORIES.map((c) => [c.key, { label: c.label }]));
/**
* Correspondance catégorie de mission vers compétence déclarée par le membre.
* Les compétences réelles sont : animaux, jardin, competences, coups_de_main.
* Une catégorie sans compétence équivalente vaut `null` : le bloc
* d'invitation retombe alors sur une sélection par proximité seule, il ne
* disparaît jamais silencieusement.
*/
var MISSION_TO_SKILL = {
	animals: "animaux",
	garden: "jardin",
	house: "coups_de_main",
	skills: "competences",
	errand: "coups_de_main",
	transport: "coups_de_main",
	company: null,
	other: null
};
MISSION_CATEGORY_LABEL.garden, MISSION_CATEGORY_LABEL.animals, MISSION_CATEGORY_LABEL.skills, MISSION_CATEGORY_LABEL.house;
/**
* Bloc d'invitation directe affiché au propriétaire d'une mission fraîchement
* publiée. Liste jusqu'à 5 aidants dont les compétences correspondent à la
* catégorie de la mission, classés par proximité si géoloc disponible.
*
* Chaque invitation déclenche la RPC `invite_helper_to_mission` qui crée une
* notification côté aidant (dédup 7 jours, vérification ownership).
*
* Affiché uniquement si :
*   - l'utilisateur courant est l'auteur de la mission
*   - la mission est encore ouverte
*/
var MAX_HELPERS = 5;
var SEARCH_RADIUS_KM = 50;
function MatchedHelpersInviteBlock({ missionId, missionCategory, ownerId, ownerLat, ownerLng }) {
	const { toast } = useToast();
	const [helpers, setHelpers] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [invited, setInvited] = (0, import_react.useState)(/* @__PURE__ */ new Set());
	const [pending, setPending] = (0, import_react.useState)(/* @__PURE__ */ new Set());
	const skillKey = (0, import_react.useMemo)(() => MISSION_TO_SKILL[missionCategory], [missionCategory]);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		(async () => {
			const box = (q) => ownerLat != null && ownerLng != null ? q.gte("latitude_approx", ownerLat - .5).lte("latitude_approx", ownerLat + .5).gte("longitude_approx", ownerLng - .75).lte("longitude_approx", ownerLng + .75) : q;
			const read = (withSkill) => {
				let query = box(supabase.from("public_profiles").select("id, first_name, avatar_url, city, latitude_approx, longitude_approx, skill_categories, available_for_help").eq("available_for_help", true).neq("id", ownerId));
				if (withSkill && skillKey) query = query.contains("skill_categories", [skillKey]);
				return query.limit(500);
			};
			let { data } = await read(true);
			if (skillKey && (data?.length ?? 0) < MAX_HELPERS) {
				const all = await read(false);
				const seen = new Set((data ?? []).map((h) => h.id));
				data = [...data ?? [], ...(all.data ?? []).filter((h) => !seen.has(h.id))];
			}
			if (cancelled || !data) return;
			const filtered = data.map((h) => {
				let distance = null;
				if (ownerLat != null && ownerLng != null && h.latitude_approx != null && h.longitude_approx != null) distance = haversineDistance$1(ownerLat, ownerLng, h.latitude_approx, h.longitude_approx);
				return {
					...h,
					distance
				};
			}).filter((h) => ownerLat == null || ownerLng == null ? true : h.distance != null && h.distance <= SEARCH_RADIUS_KM);
			const hasSkill = (h) => !!skillKey && Array.isArray(h.skill_categories) && h.skill_categories.includes(skillKey);
			filtered.sort((a, b) => {
				const sa = hasSkill(a) ? 0 : 1;
				const sb = hasSkill(b) ? 0 : 1;
				if (sa !== sb) return sa - sb;
				if (a.distance != null && b.distance != null) return a.distance - b.distance;
				if (a.distance != null) return -1;
				if (b.distance != null) return 1;
				return 0;
			});
			setHelpers(filtered.slice(0, MAX_HELPERS));
			setLoading(false);
		})();
		return () => {
			cancelled = true;
		};
	}, [
		skillKey,
		ownerId,
		ownerLat,
		ownerLng
	]);
	const handleInvite = async (helperId, firstName) => {
		setPending((p) => new Set(p).add(helperId));
		const { data: notifId, error } = await supabase.rpc("invite_helper_to_mission", {
			p_mission_id: missionId,
			p_helper_id: helperId
		});
		setPending((p) => {
			const n = new Set(p);
			n.delete(helperId);
			return n;
		});
		if (error) {
			toast({
				title: "Invitation impossible",
				description: "Réessayez dans un instant.",
				variant: "destructive"
			});
			return;
		}
		setInvited((p) => new Set(p).add(helperId));
		if (notifId) supabase.functions.invoke("notify-mission-invitation", { body: {
			mission_id: missionId,
			helper_id: helperId
		} }).catch(() => {});
		toast({
			title: "Invitation envoyée",
			description: `${firstName || "Ce membre"} recevra une notification.`
		});
	};
	if (loading || helpers.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl border border-primary/20 bg-card p-5 mb-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-heading text-base font-semibold text-foreground",
				children: "Invitez directement des aidants qui correspondent"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground mt-1",
				children: skillKey ? "Ces membres ont déclaré la compétence qui colle à votre demande, et se sont rendus disponibles." : "Ces membres se sont rendus disponibles pour aider près de chez vous."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-4 divide-y divide-border",
				children: helpers.map((h) => {
					const isInvited = invited.has(h.id);
					const isPending = pending.has(h.id);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex items-center gap-3 py-3",
						children: [
							h.avatar_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: avatarImageUrl(h.avatar_url, 40),
								alt: "",
								loading: "lazy",
								className: "h-10 w-10 rounded-full object-cover border border-border shrink-0"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-10 w-10 rounded-full bg-muted flex items-center justify-center text-sm font-bold text-muted-foreground shrink-0",
								children: h.first_name?.charAt(0) || "?"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex-1 min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: `/gardiens/${h.id}`,
									className: "text-sm font-medium text-foreground hover:underline truncate inline-block max-w-full",
									children: h.first_name || "Membre"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1.5 text-xs text-muted-foreground",
									children: [h.city && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-3 w-3 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate",
										children: h.city
									})] }), h.distance != null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "shrink-0",
										children: [
											"· ",
											Math.round(h.distance),
											" km"
										]
									})]
								})]
							}),
							isInvited ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-1 text-xs font-semibold text-success shrink-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3.5 w-3.5" }), "Invité"]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "outline",
								disabled: isPending,
								onClick: () => handleInvite(h.id, h.first_name),
								className: "shrink-0",
								children: isPending ? "..." : "Inviter"
							})
						]
					}, h.id);
				})
			})
		]
	});
}
/**
* Lot Z2 (audit C-15 du 13/10/2026) : « Clôturer sans sélectionner ».
*
* Avant : les deux écritures ignoraient leur erreur, le toast « Mission
* clôturée » s'affichait toujours, et le besoin passait en cancelled sans
* closed_at ni close_reason (deux besoins en base dans cet état, avec 3
* propositions restées en attente).
*
* Ordre conservé : les propositions en attente sont déclinées, puis le besoin
* est clos avec sa date et son motif. Toute erreur, ou un besoin que la base
* n'a pas modifié, remonte à l'écran.
*/
var AUTHOR_CLOSE_NO_SELECT_REASON = "closed_by_author";
var DEFAULT_ERROR = "Clôture impossible. Réessayez dans un instant.";
async function closeMissionWithoutSelection(client, { missionId, pendingResponseIds, now = /* @__PURE__ */ new Date() }) {
	if (pendingResponseIds.length > 0) {
		const { error } = await client.from("small_mission_responses").update({ status: "declined" }).in("id", pendingResponseIds);
		if (error) return {
			ok: false,
			message: error.message || DEFAULT_ERROR
		};
	}
	const { data, error } = await client.from("small_missions").update({
		status: "cancelled",
		closed_at: now.toISOString(),
		close_reason: AUTHOR_CLOSE_NO_SELECT_REASON
	}).eq("id", missionId).select("id");
	if (error) return {
		ok: false,
		message: error.message || DEFAULT_ERROR
	};
	if (!Array.isArray(data) || data.length === 0) return {
		ok: false,
		message: DEFAULT_ERROR
	};
	return { ok: true };
}
/** Une proposition en attente ou retenue : l'auteur a déjà de quoi avancer. */
var LIVE_RESPONSE_STATUSES = /* @__PURE__ */ new Set(["pending", "accepted"]);
function showMissionInviteBlock({ isAuthor, status, responses }) {
	if (!isAuthor || status !== "open") return false;
	return !(responses ?? []).some((r) => LIVE_RESPONSE_STATUSES.has(String(r?.status)));
}
/**
* Repères de rédaction, en lecture seule. Aucun texte de cet encadré ne peut
* atterrir dans le champ : les messages tout faits produisaient des réponses
* identiques d'un membre à l'autre.
*/
var WRITING_TIPS = [
	"Dites qui vous êtes en une phrase.",
	"Dites ce que vous pouvez faire concrètement, et quand.",
	"Posez la question qui vous manque pour vous décider."
];
var MIN_LEN = 10;
var MAX_LEN = 500;
var MissionResponseModal = ({ open, onOpenChange, missionType, authorFirstName, submitting, onSubmit }) => {
	const [message, setMessage] = (0, import_react.useState)("");
	const trimmed = message.trim();
	const valid = trimmed.length >= MIN_LEN && trimmed.length <= MAX_LEN;
	const tooShort = trimmed.length > 0 && trimmed.length < MIN_LEN;
	const handleSubmit = async () => {
		if (!valid || submitting) return;
		const { moderateContent, describeRetainedText, RETENTION_TITLE } = await import("./moderation-9YaRgA8i.mjs").then((n) => n.a).then((n) => n.a);
		const { toast } = await import("./use-toast-KrvZ-dr_.mjs").then((n) => n.r).then((n) => n.r);
		const verdict = await moderateContent("message", trimmed);
		if (verdict.status === "block") {
			toast({
				title: RETENTION_TITLE.mission_response,
				description: describeRetainedText("mission_response", verdict),
				variant: "destructive"
			});
			return;
		}
		await onSubmit(message);
		setMessage("");
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-w-lg",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: missionType === "offre" ? `Solliciter ${authorFirstName || "cette personne"}` : `Répondre à ${authorFirstName || "l'auteur"}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogDescription, { children: [
					"Votre réponse n'est lue que par ",
					authorFirstName || "l'auteur de l'annonce",
					". Elle n'apparaît nulle part publiquement."
				] })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border border-border bg-muted/40 p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-medium text-foreground mb-1.5",
							children: "Ce qui donne envie de répondre"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "space-y-1 text-xs text-muted-foreground list-disc pl-4",
							children: WRITING_TIPS.map((tip) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: tip }, tip))
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						value: message,
						onChange: (e) => setMessage(e.target.value.slice(0, MAX_LEN)),
						placeholder: "Écrivez votre réponse…",
						rows: 5,
						className: `resize-none ${tooShort ? "ring-1 ring-destructive/40" : ""}`,
						"aria-invalid": tooShort
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between mt-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `text-[11px] ${tooShort ? "text-destructive" : "text-muted-foreground"}`,
							children: tooShort ? `Encore ${MIN_LEN - trimmed.length} caractères minimum pour envoyer` : `Lue uniquement par ${authorFirstName || "l'auteur de l'annonce"}`
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: `text-[11px] ${message.length > 450 ? "text-warning" : "text-muted-foreground"}`,
							children: [
								message.length,
								"/",
								MAX_LEN
							]
						})]
					})] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					onClick: () => onOpenChange(false),
					disabled: submitting,
					children: "Annuler"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					onClick: handleSubmit,
					disabled: !valid || submitting,
					className: "gap-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-3.5 w-3.5" }), submitting ? "Envoi…" : "Envoyer ma réponse"]
				})] })
			]
		})
	});
};
/** Jour calendaire local au format yyyy-MM-dd. */
function localIsoDay(now = /* @__PURE__ */ new Date()) {
	return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}
var day = (value) => {
	if (!value) return null;
	const v = String(value).slice(0, 10);
	return /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null;
};
/** Date qui décide si un besoin est encore d'actualité. */
function missionReferenceDate(m) {
	if (!m) return null;
	return day(m.end_date) || day(m.date_needed);
}
/** Vrai quand la période du besoin est terminée (jour antérieur à aujourd'hui). */
function isMissionDatePassed(m, now = /* @__PURE__ */ new Date()) {
	const ref = missionReferenceDate(m);
	return ref !== null && ref < localIsoDay(now);
}
/** Nombre de jours entiers entre deux jours yyyy-MM-dd (b moins a). */
function daysBetween(a, b) {
	const [ay, am, ad] = a.split("-").map(Number);
	const [by, bm, bd] = b.split("-").map(Number);
	return Math.round((Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad)) / 864e5);
}
/** Ajoute n jours à un jour yyyy-MM-dd. */
function addDaysIso(isoDay, n) {
	const [y, m, d] = isoDay.split("-").map(Number);
	const t = new Date(Date.UTC(y, m - 1, d + n));
	return `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, "0")}-${String(t.getUTCDate()).padStart(2, "0")}`;
}
/** Vrai quand le besoin a une période (une date de fin) à reporter avec lui. */
function hasMissionPeriod(m) {
	return Boolean(day(m?.end_date));
}
/**
* Fin proposée pour un nouveau début : même durée que la période d'origine
* (fin moins début), ou le nouveau début si le besoin n'avait qu'une fin.
* Null quand le besoin n'a pas de période.
*/
function suggestedEndDate(m, newStart) {
	const start = day(newStart);
	const end = day(m?.end_date);
	if (!start || !end) return null;
	const from = day(m?.date_needed);
	return addDaysIso(start, from ? Math.max(0, daysBetween(from, end)) : 0);
}
/** Messages affichés sous le champ, phrases simples. */
var RESCHEDULE_ERRORS = {
	start_missing: "Choisissez la nouvelle date.",
	start_past: "Choisissez une date à partir d'aujourd'hui.",
	end_before_start: "La fin de période se place le jour de la nouvelle date ou après."
};
/**
* Valide la saisie et construit la mise à jour de small_missions.
* Un besoin sans période garde end_date vide ; un besoin avec période reçoit
* la fin saisie, ou à défaut la fin proposée (même durée).
*/
function buildReschedulePatch(m, input, now = /* @__PURE__ */ new Date()) {
	const start = day(input.start);
	if (!start) return {
		ok: false,
		reason: "start_missing"
	};
	if (start < localIsoDay(now)) return {
		ok: false,
		reason: "start_past"
	};
	if (!hasMissionPeriod(m)) return {
		ok: true,
		patch: {
			date_needed: start,
			end_date: null
		}
	};
	const end = day(input.end) || suggestedEndDate(m, start) || start;
	if (end < start) return {
		ok: false,
		reason: "end_before_start"
	};
	return {
		ok: true,
		patch: {
			date_needed: start,
			end_date: end
		}
	};
}
/**
* Lot X2 : « Reporter » un besoin publié. L'auteur choisit une nouvelle date
* (à partir d'aujourd'hui) et, si le besoin a une période, sa nouvelle fin.
* Écriture directe sur sa ligne (politique « Users can update own missions »).
*/
var RescheduleMissionDialog = ({ open, onOpenChange, mission, onSaved }) => {
	const { toast } = useToast();
	const withPeriod = hasMissionPeriod(mission);
	const today = localIsoDay();
	const [start, setStart] = (0, import_react.useState)("");
	const [end, setEnd] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)(null);
	const [saving, setSaving] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!open) return;
		setStart("");
		setEnd("");
		setError(null);
	}, [open]);
	const onStartChange = (value) => {
		setStart(value);
		setError(null);
		if (withPeriod) {
			const proposed = suggestedEndDate(mission, value);
			if (proposed && (!end || end < value)) setEnd(proposed);
		}
	};
	const handleSave = async () => {
		if (saving) return;
		const result = buildReschedulePatch(mission, {
			start,
			end
		});
		if (result.ok === false) {
			setError(RESCHEDULE_ERRORS[result.reason]);
			return;
		}
		setSaving(true);
		try {
			const { data, error: updateError } = await supabase.from("small_missions").update(result.patch).eq("id", mission.id).eq("user_id", mission.user_id).select("id").maybeSingle();
			if (updateError) throw updateError;
			if (!data) throw new Error("La nouvelle date n'a pas pu être enregistrée.");
			trackEvent("mission_rescheduled", { metadata: {
				mission_id: mission.id,
				with_period: withPeriod
			} });
			onSaved(result.patch);
			onOpenChange(false);
			toast({
				title: "Nouvelle date enregistrée",
				description: "Votre besoin reste visible avec cette date."
			});
		} catch (err) {
			logger.error("[RescheduleMissionDialog]", { err: String(err?.message || err) });
			toast({
				variant: "destructive",
				title: "Date non enregistrée",
				description: err?.message || "Réessayez dans un instant."
			});
		} finally {
			setSaving(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "sm:max-w-md",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Choisir une nouvelle date" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Votre besoin reste en ligne avec la date que vous choisissez." })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "reschedule-start",
								children: withPeriod ? "Nouvelle date de début" : "Nouvelle date"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "reschedule-start",
								type: "date",
								min: today,
								value: start,
								onChange: (e) => onStartChange(e.target.value),
								"aria-invalid": Boolean(error),
								"aria-describedby": error ? "reschedule-error" : void 0
							})]
						}),
						withPeriod && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "reschedule-end",
								children: "Fin de période"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "reschedule-end",
								type: "date",
								min: start || today,
								value: end,
								onChange: (e) => {
									setEnd(e.target.value);
									setError(null);
								}
							})]
						}),
						error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							id: "reschedule-error",
							role: "alert",
							className: "text-sm text-destructive",
							children: error
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, {
					className: "gap-2 sm:gap-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => onOpenChange(false),
						disabled: saving,
						children: "Garder la date actuelle"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: () => void handleSave(),
						disabled: saving,
						children: saving ? "Enregistrement" : "Enregistrer la date"
					})]
				})
			]
		})
	});
};
var MISSION_DESC_MAX = 2e3;
/** Message d'erreur de longueur, formulé de façon positive ; null quand le texte convient. */
function descriptionLengthMessage(value) {
	const n = value.trim().length;
	if (n < 60) return `Quelques mots de plus : 60 caractères au minimum (il en reste ${60 - n}).`;
	if (n > 2e3) return `Un texte plus court : ${MISSION_DESC_MAX} caractères au maximum.`;
	return null;
}
/**
* Lot UX-V1 : l'auteur corrige la description de son besoin publié.
* Le titre reste inchangé : le trigger de slug le régénère sinon et l'adresse
* partagée changerait. Écriture directe sur sa ligne (politique « Users can
* update own missions »), comme RescheduleMissionDialog.
*/
var EditMissionDescriptionDialog = ({ open, onOpenChange, mission, onSaved }) => {
	const { toast } = useToast();
	const [value, setValue] = (0, import_react.useState)("");
	const [saving, setSaving] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (open) setValue(mission.description ?? "");
	}, [open, mission.description]);
	const lengthError = descriptionLengthMessage(value);
	const moneyNote = moneyWordingSignals(mission.title, value) !== null;
	const handleSave = async () => {
		if (saving || lengthError) return;
		const description = value.trim();
		setSaving(true);
		try {
			const { data, error } = await supabase.from("small_missions").update({ description }).eq("id", mission.id).eq("user_id", mission.user_id).select("id").maybeSingle();
			if (error) throw error;
			if (!data) throw new Error("La description n'a pas pu être enregistrée.");
			trackEvent("mission_description_edited", { metadata: { mission_id: mission.id } });
			onSaved({ description });
			onOpenChange(false);
			toast({
				title: "Description enregistrée",
				description: "Votre besoin affiche le nouveau texte."
			});
		} catch (err) {
			logger.error("[EditMissionDescriptionDialog]", { err: String(err?.message || err) });
			toast({
				variant: "destructive",
				title: "Description non enregistrée",
				description: err?.message || "Réessayez dans un instant."
			});
		} finally {
			setSaving(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "sm:max-w-lg",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Modifier la description" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Le titre et l'adresse de votre besoin restent identiques, seul le texte change." })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "edit-mission-description",
							children: "Description"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							id: "edit-mission-description",
							rows: 8,
							value,
							maxLength: MISSION_DESC_MAX,
							onChange: (e) => setValue(e.target.value),
							"aria-invalid": Boolean(lengthError),
							"aria-describedby": lengthError ? "edit-mission-description-error" : void 0
						}),
						lengthError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							id: "edit-mission-description-error",
							role: "alert",
							className: "text-sm text-destructive",
							children: lengthError
						}),
						moneyNote && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							role: "note",
							className: "text-xs text-muted-foreground",
							children: "L'entraide s'échange en services et en attentions : proposez plutôt un coup de main en retour. C'est une simple relecture, vous restez libre d'enregistrer."
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, {
					className: "gap-2 sm:gap-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => onOpenChange(false),
						disabled: saving,
						children: "Garder le texte actuel"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: () => void handleSave(),
						disabled: saving || Boolean(lengthError),
						children: saving ? "Enregistrement" : "Enregistrer"
					})]
				})
			]
		})
	});
};
var CLOSURE_DECLINE_TITLE = "Ce besoin est clos";
var CLOSURE_DECLINE_TEXT = "Ce besoin est clos, merci pour votre proposition.";
function isClosureDecline(response) {
	return !!response && response.status === "declined" && response.decline_reason === "mission_closed";
}
/** Rayon max (km) pour considérer une mission « près de chez vous ». */
var NEAR_RADIUS_KM = 100;
/** Libellés tirés de la source unique, icône fonctionnelle par catégorie. */
var CATEGORY_ICON = {
	animals: Dog,
	garden: Flower2
};
var CATEGORY_META = Object.fromEntries(MISSION_CATEGORIES.map((c) => [c.key, {
	label: c.label,
	icon: CATEGORY_ICON[c.key] || Handshake,
	colorClass: "text-primary"
}]));
/** Lot E18 : durées lues dans le lexique (« Plusieurs passages » pour several, n° 38). */
var DURATION_LABELS = ENTRAIDE_DURATION_LABELS;
/** Titlecase pour ville saisie en MAJUSCULES (ex: VERGONS → Vergons, AIX-EN-PROVENCE → Aix-en-Provence). */
function titlecaseCity(s) {
	return formatCityName(s);
}
function timeAgoFr(iso) {
	const diff = Date.now() - new Date(iso).getTime();
	const m = Math.floor(diff / 6e4);
	if (m < 1) return "à l'instant";
	if (m < 60) return `il y a ${m} min`;
	const h = Math.floor(m / 60);
	if (h < 24) return `il y a ${h} h`;
	const d = Math.floor(h / 24);
	if (d < 7) return `il y a ${d} j`;
	const w = Math.floor(d / 7);
	if (w < 5) return `il y a ${w} sem`;
	return new Date(iso).toLocaleDateString("fr-FR", {
		day: "numeric",
		month: "short"
	});
}
function memberSince(iso) {
	if (!iso) return null;
	return `Membre depuis ${new Date(iso).toLocaleDateString("fr-FR", {
		month: "long",
		year: "numeric"
	})}`;
}
var STATUS_LABELS = {
	open: {
		label: "Besoin ouvert",
		className: "bg-success-soft text-success"
	},
	in_progress: {
		label: "En cours",
		className: "bg-info-soft text-info"
	},
	completed: {
		label: "Coup de main terminé",
		className: "bg-muted text-muted-foreground"
	},
	cancelled: {
		label: "Besoin clos",
		className: "bg-muted text-muted-foreground"
	}
};
var PUBLISHER_BADGES = [
	{
		key: "coup_de_main_en_or",
		label: "Coup de main en or",
		icon: Star,
		iconColor: "text-warning",
		bgColor: "bg-warning-soft",
		borderColor: "border-warning-border",
		selectedBg: "bg-warning/15"
	},
	{
		key: "super_voisin",
		label: "Personne en or",
		icon: Heart,
		iconColor: "text-success",
		bgColor: "bg-success-soft",
		borderColor: "border-success-border",
		selectedBg: "bg-success-soft/80"
	},
	{
		key: "on_remet_ca",
		label: "On remet ça",
		icon: RotateCcw,
		iconColor: "text-info",
		bgColor: "bg-info-soft",
		borderColor: "border-info-border",
		selectedBg: "bg-info-soft/80"
	}
];
var CANDIDATE_BADGES = [
	{
		key: "guide_aux_petits_oignons",
		label: "Guide aux petits oignons",
		icon: Star,
		iconColor: "text-warning",
		bgColor: "bg-warning-soft",
		borderColor: "border-warning-border",
		selectedBg: "bg-warning/15"
	},
	{
		key: "toujours_joignable",
		label: "Toujours joignable",
		icon: MessageSquare,
		iconColor: "text-success",
		bgColor: "bg-success-soft",
		borderColor: "border-success-border",
		selectedBg: "bg-success-soft/80"
	},
	{
		key: "on_reviendra",
		label: "On reviendra",
		icon: RotateCcw,
		iconColor: "text-info",
		bgColor: "bg-info-soft",
		borderColor: "border-info-border",
		selectedBg: "bg-info-soft/80"
	}
];
var InlineFeedbackForm = ({ missionId, receiverId, receiverName, badges, onSubmitted }) => {
	const { user } = useAuth();
	const { toast } = useToast();
	const [positive, setPositive] = (0, import_react.useState)(null);
	const [selectedBadge, setSelectedBadge] = (0, import_react.useState)(null);
	const [comment, setComment] = (0, import_react.useState)("");
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const handleSubmit = async () => {
		if (!user || positive === null) return;
		setSubmitting(true);
		const { error } = await supabase.from("mission_feedbacks").insert({
			mission_id: missionId,
			giver_id: user.id,
			receiver_id: receiverId,
			positive,
			badge_key: selectedBadge,
			comment: comment.trim() || null
		});
		setSubmitting(false);
		if (error) if (error.code === "23505") toast({ title: "Retour deja envoyé" });
		else {
			toast({
				variant: "destructive",
				title: "Erreur"
			});
			return;
		}
		else toast({ title: "Merci pour votre retour !" });
		onSubmitted();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "bg-card rounded-card border border-border p-5 space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm font-medium",
				children: ["Votre avis sur ", receiverName]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => setPositive(true),
					className: `flex-1 flex flex-col items-center gap-1.5 p-3 rounded-field border-2 transition-all ${positive === true ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThumbsUp, { className: `h-6 w-6 ${positive === true ? "text-primary" : "text-muted-foreground"}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs font-medium",
						children: "Oui"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => setPositive(false),
					className: `flex-1 flex flex-col items-center gap-1.5 p-3 rounded-field border-2 transition-all ${positive === false ? "border-destructive bg-destructive/5" : "border-border hover:border-destructive/30"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThumbsDown, { className: `h-6 w-6 ${positive === false ? "text-destructive" : "text-muted-foreground"}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs font-medium",
						children: "Non"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: "Attribuer un écusson (optionnel)"
				}), badges.map((b) => {
					const Icon = b.icon;
					const sel = selectedBadge === b.key;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setSelectedBadge(sel ? null : b.key),
						className: `w-full flex items-center gap-3 p-2.5 rounded-field border-2 text-left transition-all ${sel ? `${b.selectedBg} ${b.borderColor}` : `${b.bgColor} border-transparent`}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: `h-4 w-4 ${b.iconColor}` }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm font-medium",
								children: b.label
							}),
							sel && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4 text-primary ml-auto" })
						]
					}, b.key);
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
				placeholder: "Un mot (optionnel)",
				value: comment,
				onChange: (e) => setComment(e.target.value.slice(0, 100)),
				maxLength: 100,
				className: "min-h-[50px]"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-muted-foreground text-right mt-0.5",
				children: [comment.length, "/100"]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				onClick: handleSubmit,
				disabled: positive === null || submitting,
				className: "w-full",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-4 w-4 mr-2" }),
					" ",
					submitting ? "Envoi..." : "Envoyer mon avis"
				]
			})
		]
	});
};
var SmallMissionDetail = () => {
	const { t: tr } = useTranslation();
	const { id: rawId } = useParams$1();
	const id = rawId?.replace(/[\s\u00A0\u200B-\u200D\uFEFF]+/g, "") || void 0;
	const navigate = useNavigate$1();
	const [searchParams, setSearchParams] = useSearchParams();
	const location = useLocation$1();
	const { user } = useAuth();
	const { hasAccess } = useSubscriptionAccess();
	const { level: accessLevel, profileCompletion, canApplyMissions, identityRecommended } = useAccessLevel();
	const { toast } = useToast();
	const seed = useNeedVisitorSeed(id);
	const seedSkip = (0, import_react.useRef)(seed ? seed.id : "");
	const [mission, setMission] = (0, import_react.useState)(seed?.need ?? null);
	const [author, setAuthor] = (0, import_react.useState)(seed?.author ?? null);
	const [responses, setResponses] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(!seed);
	const [loadFailed, setLoadFailed] = (0, import_react.useState)(false);
	const [canonicalRedirect, setCanonicalRedirect] = (0, import_react.useState)(seed?.canonicalRedirect ?? null);
	const [projetRedirect, setProjetRedirect] = (0, import_react.useState)(seed?.projetRedirect ?? null);
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const [hasResponded, setHasResponded] = (0, import_react.useState)(false);
	const [closeModalOpen, setCloseModalOpen] = (0, import_react.useState)(false);
	const [closingNoSelect, setClosingNoSelect] = (0, import_react.useState)(false);
	const [deleteModalOpen, setDeleteModalOpen] = (0, import_react.useState)(false);
	const [deleting, setDeleting] = (0, import_react.useState)(false);
	const [processingResponseId, setProcessingResponseId] = (0, import_react.useState)(null);
	const [completing, setCompleting] = (0, import_react.useState)(false);
	const [responseModalOpen, setResponseModalOpen] = (0, import_react.useState)(false);
	const [canHelpOpen, setCanHelpOpen] = (0, import_react.useState)(false);
	const [rescheduleOpen, setRescheduleOpen] = (0, import_react.useState)(false);
	const [editDescOpen, setEditDescOpen] = (0, import_react.useState)(false);
	const [feedbackSent, setFeedbackSent] = (0, import_react.useState)({});
	const [receivedFeedbacks, setReceivedFeedbacks] = (0, import_react.useState)([]);
	const [relatedMissions, setRelatedMissions] = (0, import_react.useState)(seed?.related ?? []);
	const myResponse = responses.find((r) => r.responder_id === user?.id);
	const loadVersion = (0, import_react.useRef)(0);
	const load = (0, import_react.useCallback)(async () => {
		const version = ++loadVersion.current;
		const current = () => version === loadVersion.current;
		const commit = (update) => {
			if (current()) update();
		};
		if (!user && id && seedSkip.current === id) {
			seedSkip.current = "";
			return;
		}
		seedSkip.current = "";
		try {
			commit(() => setLoading(true));
			commit(() => setLoadFailed(false));
			commit(() => setMission(null));
			commit(() => setProjetRedirect(null));
			commit(() => setCanonicalRedirect(null));
			if (!id) {
				commit(() => setLoading(false));
				return;
			}
			if (id.startsWith("demo-")) {
				navigate("/petites-missions", { replace: true });
				return;
			}
			const isUuidParam = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
			const query = supabase.from(user ? "small_missions" : "public_small_missions").select("*");
			let result;
			try {
				result = await (isUuidParam ? query.eq("id", id) : query.eq("slug", id)).maybeSingle();
			} catch {
				commit(() => setLoadFailed(true));
				commit(() => setLoading(false));
				return;
			}
			if (!current()) return;
			if (result.error) {
				commit(() => setLoadFailed(true));
				commit(() => setLoading(false));
				return;
			}
			const m = result.data;
			if (!m) {
				commit(() => setLoading(false));
				return;
			}
			const projetTarget = legacyProjetRedirectTarget(m);
			if (projetTarget) {
				commit(() => setProjetRedirect(projetTarget));
				commit(() => setLoading(false));
				return;
			}
			if (isUuidParam && m.slug) {
				commit(() => setCanonicalRedirect(`/petites-missions/${m.slug}`));
				return;
			}
			commit(() => setMission(m));
			const [authorRes, relatedRes, respsRes, givenFbRes, recFbRes] = await Promise.all([
				supabase.rpc("get_mission_author_public", { _mission_id: m.id }),
				supabase.from("public_small_missions").select("id, slug, title, description, category, city, postal_code, created_at, duration_estimate, photos, mission_type, exchange_offer, latitude, longitude").eq("status", "open").neq("id", m.id).neq("category", "projet").or(`category.eq.${m.category},city.eq.${m.city}`).order("created_at", { ascending: false }).limit(30),
				supabase.from("small_mission_responses").select("*").eq("mission_id", m.id).order("created_at", { ascending: false }),
				user ? supabase.from("mission_feedbacks").select("receiver_id").eq("mission_id", m.id).eq("giver_id", user.id) : Promise.resolve({ data: [] }),
				user ? supabase.from("mission_feedbacks").select("*").eq("mission_id", m.id).eq("receiver_id", user.id) : Promise.resolve({ data: [] })
			]);
			if (!current()) return;
			const authorRow = Array.isArray(authorRes.data) ? authorRes.data[0] : authorRes.data;
			let authorHelpsWith = null;
			if (authorRow?.user_id) try {
				const { data: hw } = await supabase.from("public_helpers").select("helps_with").eq("id", authorRow.user_id).maybeSingle();
				authorHelpsWith = hw?.helps_with ?? null;
			} catch {}
			if (!current()) return;
			commit(() => setAuthor(authorRow ? {
				...authorRow,
				created_at: authorRow.member_since,
				helps_with: authorHelpsWith
			} : null));
			const pool = relatedRes.data || [];
			let ranked = pool;
			if (m.latitude && m.longitude) {
				const meLat = m.latitude;
				const meLng = m.longitude;
				const withDist = pool.map((r) => {
					const d = r.latitude && r.longitude ? haversineDistance({
						lat: meLat,
						lng: meLng
					}, {
						lat: r.latitude,
						lng: r.longitude
					}) : Number.POSITIVE_INFINITY;
					return {
						...r,
						__distance_km: d
					};
				}).sort((a, b) => a.__distance_km - b.__distance_km);
				const near = withDist.filter((r) => r.__distance_km <= NEAR_RADIUS_KM);
				ranked = near.length > 0 ? near : withDist;
			}
			commit(() => setRelatedMissions(ranked.slice(0, 3)));
			const respRows = (respsRes.data ?? []).slice();
			const recFbRows = (recFbRes.data ?? []).slice();
			const hydrateIds = Array.from(/* @__PURE__ */ new Set([...respRows.map((r) => r.responder_id).filter(Boolean), ...recFbRows.map((f) => f.giver_id).filter(Boolean)]));
			if (hydrateIds.length > 0) {
				const { data: hProfs } = await supabase.from("public_profiles").select("id, first_name, avatar_url, identity_verified, created_at").in("id", hydrateIds);
				const hMap = /* @__PURE__ */ new Map();
				(hProfs ?? []).forEach((p) => hMap.set(p.id, {
					first_name: p.first_name,
					avatar_url: p.avatar_url,
					identity_verified: p.identity_verified === true,
					created_at: p.created_at ?? null
				}));
				respRows.forEach((r) => {
					r.responder = r.responder_id ? hMap.get(r.responder_id) ?? null : null;
				});
				recFbRows.forEach((f) => {
					f.giver = f.giver_id ? hMap.get(f.giver_id) ?? null : null;
				});
			}
			commit(() => setResponses(respRows));
			if (user) {
				commit(() => setHasResponded(!!respRows.some((r) => r.responder_id === user.id)));
				const sentMap = {};
				givenFbRes.data?.forEach((f) => {
					sentMap[f.receiver_id] = true;
				});
				commit(() => setFeedbackSent(sentMap));
				commit(() => setReceivedFeedbacks(recFbRows));
			}
			commit(() => setLoading(false));
		} catch (error) {
			logger.warn("[SmallMissionDetail] load failed", { error: String(error) });
			commit(() => setLoadFailed(true));
			commit(() => setLoading(false));
		}
	}, [
		id,
		user,
		navigate
	]);
	(0, import_react.useLayoutEffect)(() => {
		load();
		return () => {
			loadVersion.current += 1;
		};
	}, [load]);
	const missionUuid = mission?.id;
	const notifiedCount = useMissionNotifiedCount(missionUuid);
	const publicResponseCount = useMissionResponseCount(missionUuid);
	(0, import_react.useEffect)(() => {
		if (!missionUuid) return;
		try {
			const key = `mission_viewed_${missionUuid}`;
			if (sessionStorage.getItem(key)) return;
			sessionStorage.setItem(key, "1");
			supabase.rpc("increment_small_mission_view", { _mission_id: missionUuid }).then(() => {}, () => {});
		} catch {}
	}, [missionUuid]);
	const viewTrackedRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (!missionUuid || !mission) return;
		if (viewTrackedRef.current === missionUuid) return;
		viewTrackedRef.current = missionUuid;
		const source = captureMissionSource(missionUuid);
		trackEvent("mission_view", {
			source: "/petites-missions/:id",
			metadata: {
				mission_id: missionUuid,
				category: mission.category ?? null,
				mission_type: mission.mission_type ?? "besoin",
				has_photo: Array.isArray(mission.photos) && mission.photos.length > 0,
				has_exchange_offer: Boolean((mission.exchange_offer || "").trim()),
				viewer_type: user ? "member" : "anonymous",
				arrival_source: source
			}
		});
	}, [
		missionUuid,
		mission,
		user
	]);
	(0, import_react.useEffect)(() => {
		if (!missionUuid || !user) return;
		const channel = supabase.channel(`mission-detail-${missionUuid}`).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "small_mission_responses",
			filter: `mission_id=eq.${missionUuid}`
		}, () => {
			load();
		}).subscribe();
		return () => {
			supabase.removeChannel(channel);
		};
	}, [
		missionUuid,
		load,
		user
	]);
	const handleRespond = async (overrideMessage, exchangeDate = null) => {
		if (!user || !id || submitting) return false;
		setSubmitting(true);
		try {
			const outcome = await respondToMission({
				missionId: missionUuid,
				userId: user.id,
				message: overrideMessage ?? "",
				exchangeDate
			});
			switch (outcome.kind) {
				case "empty":
					toast({
						variant: "destructive",
						title: "Message vide",
						description: "Écrivez un mot avant d'envoyer votre réponse."
					});
					return false;
				case "too_short":
					toast({
						variant: "destructive",
						title: "Message trop court",
						description: `Ajoutez au moins ${outcome.min} caractères, ou laissez le mot vide.`
					});
					return false;
				case "missing": throw new Error("Besoin introuvable.");
				case "closed":
					toast({
						title: ENTRAIDE_COPY.needClosed,
						description: "Ce besoin est clos, merci pour votre proposition."
					});
					return false;
				case "own_mission":
					toast({
						title: "Ce besoin est le vôtre",
						description: "Les réponses des autres membres arrivent ici."
					});
					return false;
				case "duplicate":
					toast({
						title: "Déjà envoyé",
						description: "Votre « Je peux » est déjà parti pour ce besoin."
					});
					setHasResponded(true);
					return false;
				case "account_not_active":
					toast({
						variant: "destructive",
						title: "Compte non actif",
						description: "Contactez le support pour rétablir l'accès à l'entraide."
					});
					return false;
				case "cap_reached":
					toast({
						variant: "destructive",
						title: "Besoin complet pour l'instant",
						description: "5 personnes ont déjà proposé leur aide. Une place se libérera si l'auteur en décline une."
					});
					return false;
				case "failed": throw new Error(outcome.message);
			}
			const inserted = outcome.inserted;
			if (inserted) {
				const { data: meProf } = await supabase.from("public_profiles").select("id, first_name, avatar_url").eq("id", user.id).maybeSingle();
				const insertedRow = {
					...inserted,
					responder: meProf ? {
						first_name: meProf.first_name,
						avatar_url: meProf.avatar_url
					} : null
				};
				setResponses((prev) => {
					if (prev.some((r) => r.id === insertedRow.id)) return prev;
					return [insertedRow, ...prev];
				});
			}
			setHasResponded(true);
			const originFeed = readMissionSource(missionUuid);
			trackEvent("mission_response_source", { metadata: {
				mission_id: missionUuid,
				source: originFeed.source,
				utm_campaign: originFeed.utm_campaign,
				path: "composer"
			} });
			toast({
				title: "C'est envoyé",
				description: `${author?.first_name || "La personne qui demande"} est prévenue et vous répond dans la messagerie.`
			});
			return true;
		} catch (err) {
			logger.error("[handleRespond]", { err: String(err) });
			toast({
				variant: "destructive",
				title: "Erreur",
				description: err?.message || "Impossible d'envoyer votre réponse."
			});
		} finally {
			setSubmitting(false);
		}
		return false;
	};
	const openResponseConversation = async (r) => {
		if (!r) {
			navigate("/messages");
			return;
		}
		let convId = r.conversation_id ?? null;
		if (!convId) {
			const { data, error } = await supabase.rpc("open_mission_response_conversation", { p_response_id: r.id });
			if (error || !data) {
				toast({
					variant: "destructive",
					title: "Conversation indisponible",
					description: "Réessayez dans un instant."
				});
				return;
			}
			convId = data;
		}
		navigate(`/messages/${convId}`);
	};
	const handleAcceptResponse = async (responseId, mode = "decline_others") => {
		if (processingResponseId) return;
		const resp = responses.find((r) => r.id === responseId);
		if (!resp) return;
		setProcessingResponseId(responseId);
		try {
			const pendingOthers = responses.filter((r) => r.id !== responseId && r.status === "pending");
			trackEvent("mission_accept_response_cascade_choice", { metadata: {
				mode,
				pending_count: pendingOthers.length
			} });
			const { data, error } = await supabase.rpc("accept_mission_response", {
				p_response_id: responseId,
				p_decline_others: mode === "decline_others"
			});
			if (error) throw error;
			const result = data ?? {};
			const convId = result.conversation_id ?? null;
			const declinedIds = Array.isArray(result.declined_responder_ids) ? result.declined_responder_ids : [];
			setMission((prev) => prev?.status === "open" ? {
				...prev,
				status: "in_progress"
			} : prev);
			setResponses((prev) => prev.map((r) => {
				if (r.id === responseId) return {
					...r,
					status: "accepted"
				};
				if (mode === "decline_others" && r.status === "pending" && r.id !== responseId) return {
					...r,
					status: "declined"
				};
				return r;
			}));
			supabase.functions.invoke("notify-mission-event", { body: {
				event_type: "mission_accepted",
				mission_id: missionUuid,
				actor_id: user.id,
				target_ids: [resp.responder_id],
				metadata: { conversation_id: convId }
			} }).catch(() => {});
			if (declinedIds.length > 0) supabase.functions.invoke("notify-mission-event", { body: {
				event_type: "mission_declined",
				mission_id: missionUuid,
				actor_id: user.id,
				target_ids: declinedIds
			} }).catch(() => {});
			toast({ title: resp.responder?.first_name ? `Vous avez choisi ${resp.responder.first_name}` : "C'est noté, la conversation est ouverte" });
		} catch (err) {
			logger.error("[handleAcceptResponse]", { err: String(err) });
			toast({
				variant: "destructive",
				title: "Erreur",
				description: err?.message || "Le choix n'a pas été enregistré, réessayez dans un instant."
			});
			setResponses((prev) => prev.map((r) => r.id === responseId ? {
				...r,
				status: "pending"
			} : r));
		} finally {
			setProcessingResponseId(null);
		}
	};
	const handleDeclineResponse = async (responseId) => {
		if (processingResponseId) return;
		const resp = responses.find((r) => r.id === responseId);
		if (!resp) return;
		setProcessingResponseId(responseId);
		try {
			const { error } = await supabase.from("small_mission_responses").update({ status: "declined" }).eq("id", responseId);
			if (error) throw error;
			setResponses((prev) => prev.map((r) => r.id === responseId ? {
				...r,
				status: "declined"
			} : r));
			supabase.functions.invoke("notify-mission-event", { body: {
				event_type: "mission_declined",
				mission_id: missionUuid,
				actor_id: user.id,
				target_ids: [resp.responder_id]
			} }).catch(() => {});
		} catch (err) {
			logger.error("[handleDeclineResponse]", { err: String(err) });
			toast({
				variant: "destructive",
				title: "Erreur",
				description: err?.message || "Impossible de décliner."
			});
		} finally {
			setProcessingResponseId(null);
		}
	};
	const handleDeleteMission = async () => {
		if (deleting) return;
		setDeleting(true);
		try {
			const { error } = mission.status === "open" || mission.status === "in_progress" ? await supabase.from("small_missions").update({
				status: "cancelled",
				close_reason: "author_withdrew",
				closed_at: (/* @__PURE__ */ new Date()).toISOString()
			}).eq("id", mission.id) : await supabase.from("small_missions").delete().eq("id", mission.id);
			if (error) throw error;
			setDeleteModalOpen(false);
			toast({
				title: "Publication retirée",
				description: "Votre besoin est retiré de la page Entraide."
			});
			navigate("/petites-missions");
		} catch (err) {
			logger.error("[handleDeleteMission]", { err: String(err) });
			toast({
				variant: "destructive",
				title: "Suppression impossible",
				description: err?.message || "Réessayez dans un instant."
			});
		} finally {
			setDeleting(false);
		}
	};
	const handleCloseNoSelect = async () => {
		if (closingNoSelect) return;
		setClosingNoSelect(true);
		try {
			const pending = responses.filter((r) => r.status === "pending");
			const closed = await closeMissionWithoutSelection(supabase, {
				missionId: mission.id,
				pendingResponseIds: pending.map((r) => r.id)
			});
			if (closed.ok === false) throw new Error(closed.message);
			if (pending.length > 0) supabase.functions.invoke("notify-mission-event", { body: {
				event_type: "mission_cancelled",
				mission_id: missionUuid,
				actor_id: user.id,
				target_ids: pending.map((r) => r.responder_id)
			} }).catch(() => {});
			setMission((prev) => ({
				...prev,
				status: "cancelled",
				close_reason: AUTHOR_CLOSE_NO_SELECT_REASON
			}));
			setResponses((prev) => prev.map((r) => r.status === "pending" ? {
				...r,
				status: "declined"
			} : r));
			setCloseModalOpen(false);
			toast({ title: ENTRAIDE_COPY.needClosed });
		} catch (err) {
			logger.error("[handleCloseNoSelect]", { err: String(err) });
			toast({
				variant: "destructive",
				title: "Erreur",
				description: err?.message || "Impossible de clôturer."
			});
		} finally {
			setClosingNoSelect(false);
		}
	};
	const handleMarkCompleted = async () => {
		if (completing) return;
		setCompleting(true);
		try {
			const { data: done, error } = await supabase.rpc("mark_mission_done", { p_mission_id: mission.id });
			if (error) throw error;
			if (!done?.ok) throw new Error(done?.reason || "mark_done_failed");
			setMission((prev) => ({
				...prev,
				status: "completed",
				close_reason: done.counted ? "meetup_confirmed" : "completed_by_author"
			}));
			if (done.already) return;
			const accepted = responses.filter((r) => r.status === "accepted");
			if (accepted.length > 0) supabase.functions.invoke("notify-mission-event", { body: {
				event_type: "mission_completed",
				mission_id: missionUuid,
				actor_id: user.id,
				target_ids: accepted.map((r) => r.responder_id)
			} }).catch(() => {});
			toast({ title: "Merci, le coup de main est noté" });
		} catch (err) {
			logger.error("[handleMarkCompleted]", { err: String(err) });
			toast({
				variant: "destructive",
				title: "Erreur",
				description: err?.message || "Réessayez dans un instant."
			});
		} finally {
			setCompleting(false);
		}
	};
	const hasPublishedFlag = searchParams.get("published") === "1";
	const rawToken = searchParams.get("t");
	const actionToken = rawToken && /^[a-f0-9]{20,200}$/i.test(rawToken) ? rawToken : null;
	const hasInvitedFlag = searchParams.get("invited") === "1";
	const isAuthor = isAuthorOf(user?.id, mission);
	const showPublishedBanner = Boolean(user?.id) && isAuthor && hasPublishedFlag;
	const showInvitedBanner = Boolean(user?.id) && !isAuthor && hasInvitedFlag && mission?.status === "open" && !responses.some((r) => r.responder_id === user?.id);
	(0, import_react.useEffect)(() => {
		if (!loading && mission && hasPublishedFlag && !isAuthor) logger.warn("mission_published_banner.unauthorized_attempt", {
			missionId: mission.id,
			viewerId: user?.id ?? null,
			authorId: mission.user_id,
			anonymous: !user?.id,
			path: typeof window !== "undefined" ? window.location.pathname : null
		});
	}, [
		loading,
		mission,
		hasPublishedFlag,
		isAuthor,
		user?.id
	]);
	const handleClosePublishedBanner = () => {
		setSearchParams({}, { replace: true });
	};
	if (loadFailed) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicLoadError, {});
	if (canonicalRedirect) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LegacyProjetRedirect, {
		target: `${canonicalRedirect}${typeof window === "undefined" ? "" : `${window.location.search}${window.location.hash}`}`,
		title: "Besoin déplacé",
		description: "Ce besoin est à son adresse actuelle."
	});
	if (projetRedirect) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LegacyProjetRedirect, { target: projetRedirect });
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		!user && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicHeader, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
			title: "Chargement du besoin",
			description: "Chargement d'un besoin d'entraide Guardiens.",
			noindex: true,
			noCanonical: true,
			ready: false
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10 animate-pulse",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-4 w-48 bg-muted rounded mb-6" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-8 space-y-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-64 md:h-80 bg-muted rounded-card" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-8 w-3/4 bg-muted rounded" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-4 w-1/2 bg-muted rounded" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-4 w-full bg-muted rounded" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-4 w-full bg-muted rounded" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-4 w-2/3 bg-muted rounded" })
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-4 space-y-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-72 bg-muted rounded-card" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-48 bg-muted rounded-card" })]
				})]
			})]
		}),
		!user && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicFooter, {})
	] });
	if (!mission) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		!user && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicHeader, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
			title: "Besoin retiré",
			description: "Ce besoin d'entraide a été retiré par son auteur.",
			noindex: true,
			noCanonical: true,
			statusCode: 404
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "p-6 md:p-10 max-w-3xl mx-auto min-h-[40vh]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-heading text-2xl font-bold mb-2",
					children: tr("mission_detail.not_found_title")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-muted-foreground mb-4",
					children: tr("mission_detail.not_found_body")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/petites-missions",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, { children: tr("mission_detail.see_open") })
				})
			]
		}),
		!user && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicFooter, {})
	] });
	const catMeta = CATEGORY_META[mission.category] || CATEGORY_META.animals;
	catMeta.icon;
	const statusMeta = STATUS_LABELS[mission.status] || STATUS_LABELS.open;
	const acceptedResponses = responses.filter((r) => r.status === "accepted");
	const pendingResponses = responses.filter((r) => r.status === "pending");
	const responsesCapReached = pendingResponses.length >= 5;
	const responsesCapMessage = "5 personnes ont déjà dit « Je peux ». Une place se libère si l'auteur en remercie une.";
	const isOfferMission = mission.mission_type === "offre";
	const missionRefDate = missionReferenceDate(mission);
	const isDatePassed = !isOfferMission && isMissionDatePassed(mission);
	const shouldNoindex = !isIndexableEntraideMission(mission);
	const handleSharePublishedLink = async () => {
		const cleanUrl = window.location.href.split("?")[0];
		if (typeof navigator !== "undefined" && navigator.share) try {
			await navigator.share({
				title: mission.title,
				url: cleanUrl
			});
			return;
		} catch {}
		try {
			await navigator.clipboard.writeText(cleanUrl);
			toast({
				title: "Lien copié.",
				description: "Vous pouvez le partager où vous voulez."
			});
		} catch {
			toast({
				title: "Copie impossible.",
				description: "Sélectionnez l'URL manuellement.",
				variant: "destructive"
			});
		}
	};
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicHeader, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicMissionView, {
			mission,
			author,
			catMeta: { label: catMeta.label },
			durationLabel: mission.duration_estimate ? DURATION_LABELS[mission.duration_estimate] || mission.duration_estimate : null,
			relatedMissions,
			relatedNear: relatedMissions.some((rm) => typeof rm.__distance_km === "number" && rm.__distance_km <= NEAR_RADIUS_KM),
			titlecaseCity,
			timeAgoFr,
			memberSinceLong: memberSince,
			onShare: handleSharePublishedLink,
			viewCount: mission.view_count ?? 0,
			responsesCount: visibleResponseCount(responses.length, publicResponseCount),
			noindex: shouldNoindex,
			canHelpToken: actionToken,
			helpsWith: author?.helps_with ?? null,
			notifiedCount
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicFooter, {})
	] });
	const heroImage = mission.photos?.[0] || null;
	const extraPhotos = (mission.photos || []).slice(1);
	const cityLabel = titlecaseCity(mission.city) || "France";
	const displayTitle = sanitizeUserTitle(mission.title) || mission.title;
	const durationLabel = mission.duration_estimate ? DURATION_LABELS[mission.duration_estimate] || mission.duration_estimate : null;
	/** Lot E18 : ouvre la fenêtre « Je peux » (geste unique, mesure mission_can_help). */
	const openCanHelp = (source) => {
		try {
			trackEvent("mission_response_modal_opened", { metadata: {
				mission_id: mission.id,
				mission_type: "besoin",
				source
			} });
		} catch {}
		setCanHelpOpen(true);
	};
	/** Ancienne offre d'aide (mission_type offre) : fenêtre de message libre. */
	const openOfferModal = () => {
		setResponseModalOpen(true);
		trackEvent("mission_response_modal_opened", { metadata: {
			mission_id: mission.id,
			mission_type: "offre"
		} });
	};
	const exchangeLine = resolveExchangeLine({
		exchangeOffer: mission.exchange_offer,
		helpsWith: author?.helps_with ?? null,
		firstName: author?.first_name ?? null
	});
	const renderSidebarCard = () => {
		if (isAuthor) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-card p-5 rounded-card shadow-sm border border-border space-y-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1",
					children: "Votre besoin"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: `inline-flex items-center gap-2 text-sm font-medium ${mission.status === "open" ? "text-success" : "text-muted-foreground"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `w-2 h-2 rounded-full ${mission.status === "open" ? "bg-success" : "bg-muted-foreground/50"}` }), statusMeta.label]
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 gap-3 pt-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-muted/50 rounded-card p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1",
							children: "Réponses"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-heading text-3xl font-bold text-foreground leading-none",
							children: responses.length
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-muted/50 rounded-card p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1",
							children: "En attente"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-heading text-3xl font-bold text-foreground leading-none",
							children: pendingResponses.length
						})]
					})]
				}),
				(mission.status === "open" || mission.status === "in_progress") && responses.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: "#reponses",
					className: "block",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						className: "w-full rounded-full",
						size: "lg",
						children: "Voir les réponses"
					})
				}),
				mission.status === "in_progress" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					onClick: handleMarkCompleted,
					disabled: completing,
					variant: "outline",
					className: "w-full rounded-full gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4" }),
						" ",
						completing ? "Validation…" : "Le coup de main a eu lieu"
					]
				}),
				(mission.status === "open" || mission.status === "in_progress") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: () => setEditDescOpen(true),
					variant: "outline",
					className: "w-full rounded-full",
					children: "Modifier la description"
				}),
				mission.status === "open" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => setCloseModalOpen(true),
					className: "text-xs text-muted-foreground hover:text-destructive w-full text-center transition-colors",
					children: "Clore ce besoin"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => setDeleteModalOpen(true),
					className: "text-xs text-muted-foreground hover:text-destructive w-full text-center transition-colors",
					children: "Retirer cette publication"
				})
			]
		});
		if (myResponse) {
			if (myResponse.status === "accepted" && mission.status === "in_progress") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-card p-5 rounded-card shadow-sm border border-success-border space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-5 w-5 text-success" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-heading text-lg font-semibold text-success",
							children: "C'est vous qui aidez"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted-foreground leading-relaxed",
						children: [author?.first_name || "L'auteur", " vous a choisi(e). Organisez la suite dans la messagerie."]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: () => void openResponseConversation(myResponse),
						className: "w-full rounded-full gap-2",
						size: "lg",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "h-4 w-4" }), " Aller à la messagerie"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialog, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTrigger, {
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "min-h-[44px] w-full text-sm font-medium text-muted-foreground underline underline-offset-4 hover:text-foreground",
							"data-testid": "release-my-place",
							children: "Un empêchement ? Je libère ma place"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Libérer votre place ?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogDescription, { children: [author?.first_name || "L'auteur", " est prévenu(e) tout de suite et son besoin s'ouvre de nouveau aux membres proches."] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, { children: "Je reste" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
						className: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
						onClick: async () => {
							const { data, error } = await supabase.rpc("withdraw_my_accepted_response", { p_mission_id: mission.id });
							if (error) {
								toast({
									variant: "destructive",
									title: "Votre place reste réservée",
									description: "Le changement a échoué. Réessayez dans un instant."
								});
								return;
							}
							const nextResponse = "withdrawn";
							const nextNeed = "open";
							setResponses((prev) => prev.map((r) => r.id === myResponse.id ? {
								...r,
								status: nextResponse
							} : r));
							if (data?.reopened) setMission({
								...mission,
								status: nextNeed
							});
							trackEvent("mission_response_withdrawn", { metadata: {
								mission_id: mission.id,
								response_id: myResponse.id,
								was_accepted: true
							} });
							toast({
								title: "Votre place est libérée",
								description: `${author?.first_name || "L'auteur"} est prévenu(e).`
							});
						},
						children: "Je libère ma place"
					})] })] })] })
				]
			});
			if (myResponse.status === "pending") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-card p-5 rounded-card shadow-sm border border-border space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-5 w-5 text-info" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-heading text-lg font-semibold",
							children: "Votre « Je peux » est parti"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground leading-relaxed",
						"data-testid": "my-response-pending-text",
						children: pendingResponseText(author?.first_name)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PushMomentOffer, { moment: "help_offered" }),
					myResponse.exchange_date && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-foreground",
						children: [
							"Vous avez proposé le ",
							format(parseISO(myResponse.exchange_date), "EEEE d MMMM", { locale: fr }),
							"."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted-foreground",
						children: [
							"Envoyée ",
							timeAgoFr(myResponse.created_at),
							"."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: () => void openResponseConversation(myResponse),
						className: "w-full rounded-full gap-2 min-h-11",
						"data-testid": "my-response-open-conversation",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, {
								className: "h-4 w-4",
								"aria-hidden": "true"
							}),
							" ",
							openConversationLabel(author?.first_name)
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialog, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTrigger, {
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							size: "sm",
							className: "w-full rounded-full",
							children: "Retirer ma réponse"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Retirer votre réponse ?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogDescription, { children: [author?.first_name || "L'auteur", " en sera informé(e). Tant que le besoin est ouvert, vous pourrez proposer à nouveau votre aide depuis la page Entraide."] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, { children: "Annuler" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
						className: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
						onClick: async () => {
							const { error } = await supabase.from("small_mission_responses").update({ status: "withdrawn" }).eq("id", myResponse.id);
							if (error) {
								toast({
									variant: "destructive",
									title: "Erreur",
									description: error.message
								});
								return;
							}
							setResponses((prev) => prev.map((r) => r.id === myResponse.id ? {
								...r,
								status: "withdrawn"
							} : r));
							trackEvent("mission_response_withdrawn", { metadata: {
								mission_id: missionUuid,
								response_id: myResponse.id
							} });
							supabase.functions.invoke("notify-mission-event", { body: {
								event_type: "mission_response_withdrawn",
								mission_id: missionUuid,
								actor_id: user.id,
								target_ids: [mission.user_id]
							} }).catch(() => {});
							toast({ title: "Réponse retirée" });
						},
						children: "Retirer définitivement"
					})] })] })] })
				]
			});
			if (myResponse.status === "declined" && isClosureDecline(myResponse)) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-card p-5 rounded-card shadow-sm border border-border space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-5 w-5 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-heading text-lg font-semibold text-foreground",
							children: CLOSURE_DECLINE_TITLE
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground leading-relaxed",
						children: CLOSURE_DECLINE_TEXT
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/petites-missions",
						className: "block",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							className: "w-full rounded-full",
							children: "Voir d'autres coups de main"
						})
					})
				]
			});
			if (myResponse.status === "declined") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-card p-5 rounded-card shadow-sm border border-border space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-5 w-5 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-heading text-lg font-semibold text-muted-foreground",
							children: "Non retenu(e)"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground leading-relaxed",
						children: "Quelqu'un d'autre a été choisi cette fois. Merci d'avoir osé proposer."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/petites-missions",
						className: "block",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							className: "w-full rounded-full",
							children: "Voir d'autres coups de main"
						})
					})
				]
			});
			if (myResponse.status === "withdrawn") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-card p-5 rounded-card shadow-sm border border-border space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-heading text-lg font-semibold text-muted-foreground",
						children: "Réponse retirée"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground leading-relaxed",
						children: "Vous avez retiré votre proposition sur ce besoin."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/petites-missions",
						className: "block",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							className: "w-full rounded-full",
							children: "Voir d'autres coups de main"
						})
					})
				]
			});
			return null;
		}
		if (mission.status === "open" && accessLevel === 1) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-card p-5 rounded-card shadow-sm border border-border space-y-4",
			children: [actionToken && mission.mission_type !== "offre" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: `/entraide/je-peux?t=${actionToken}`,
				className: "block",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					className: "w-full rounded-full font-bold text-base",
					size: "lg",
					children: ENTRAIDE_COPY.canHelp
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccessGateBanner, {
				level: accessLevel,
				profileCompletion,
				context: "mission"
			})]
		});
		if (mission.status === "open" && canApplyMissions) {
			const isOffer = mission.mission_type === "offre";
			const authorName = author?.first_name || "l'auteur du besoin";
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-card p-5 rounded-card shadow-sm border border-border space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-heading text-lg font-bold text-foreground leading-snug",
						children: isOffer ? "Solliciter cette aide" : `Un coup de main pour ${author?.first_name || "ce besoin"} ?`
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted-foreground leading-relaxed mt-1",
						children: [
							"Votre réponse arrive chez ",
							authorName,
							" seul(e). Vous vous organisez ensemble dans la messagerie, et la rencontre reste libre."
						]
					})] }),
					responsesCapReached ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-card border border-warning/40 bg-warning-soft/40 p-4 text-sm text-foreground/85",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-medium",
							children: "Besoin complet pour l'instant."
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-muted-foreground",
							children: responsesCapMessage
						})]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						className: "hidden lg:inline-flex w-full rounded-full font-bold text-base",
						size: "lg",
						disabled: submitting,
						onClick: () => isOffer ? openOfferModal() : openCanHelp("page"),
						children: isOffer ? "Solliciter cette aide" : ENTRAIDE_COPY.canHelp
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted-foreground",
						children: [
							"Vous pouvez retirer votre réponse tant que ",
							authorName,
							" n'a pas choisi."
						]
					})
				]
			});
		}
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-card p-5 rounded-card shadow-sm border border-border space-y-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-heading text-lg font-semibold",
					children: statusMeta.label
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-muted-foreground leading-relaxed",
					children: [
						mission.status === "in_progress" && "Ce coup de main est en cours d'organisation.",
						mission.status === "completed" && "Le coup de main a eu lieu. Merci à celles et ceux qui ont aidé.",
						mission.status === "cancelled" && "Ce besoin est clos, merci à celles et ceux qui ont proposé leur aide."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/petites-missions",
					className: "block",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						className: "w-full rounded-full",
						children: "Voir d'autres coups de main"
					})
				})
			]
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AppLayout, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "text-foreground",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
				title: buildMissionTitle(displayTitle, mission.city),
				description: (() => {
					const raw = mission.description?.trim();
					if (raw && raw.length >= 60) return raw.slice(0, 155);
					return [
						`${catMeta.label} à ${cityLabel}`,
						exchangeLine.kind !== "fixed" ? `En retour : ${exchangeLine.text}` : null,
						"Coup de main entre particuliers : un service contre un service, 0 €."
					].filter(Boolean).join(". ").slice(0, 155);
				})(),
				image: mission.photos?.[0] || buildOgImageUrl({
					title: displayTitle,
					subtitle: `Coup de main à ${cityLabel}`,
					kind: "mission"
				}),
				type: "article",
				publishedAt: mission.created_at,
				noindex: shouldNoindex
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", {
				type: "application/ld+json",
				children: JSON.stringify({
					"@context": "https://schema.org",
					"@type": "WebPage",
					name: displayTitle,
					description: mission.description?.slice(0, 300),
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
				className: "max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 md:py-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mb-6",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageBreadcrumb, { items: [{
							label: "Entraide",
							href: "/petites-missions"
						}, { label: displayTitle }] })
					}),
					showPublishedBanner && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mb-6",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MissionPublishedBanner, {
							missionTitle: mission.title,
							isAuthor,
							published: true,
							onClose: handleClosePublishedBanner,
							onToast: (t) => toast(t),
							waveAudience: typeof location.state?.waveAudience === "number" ? location.state.waveAudience : null
						})
					}),
					showInvitedBanner && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-6 bg-info-soft border border-info-border rounded-card p-4 flex items-start gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-5 w-5 text-info shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-medium text-info",
								children: author?.first_name ? `${author.first_name} vous invite à donner un coup de main` : "Vous êtes invité(e) à donner un coup de main"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-info/80 mt-1",
								children: "Lisez le besoin, puis dites « Je peux » si le moment vous va."
							})]
						})]
					}),
					showMissionInviteBlock({
						isAuthor,
						status: mission.status,
						responses
					}) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MatchedHelpersInviteBlock, {
						missionId: mission.id,
						missionCategory: mission.category,
						ownerId: mission.user_id,
						ownerLat: mission.latitude,
						ownerLng: mission.longitude
					}),
					mission.status === "in_progress" && acceptedResponses.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-success-soft border border-success-border rounded-card p-4 mb-6 flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-5 w-5 text-success shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm font-medium text-success",
							children: ["Coup de main organisé avec ", acceptedResponses.map((r) => r.responder?.first_name).filter(Boolean).join(", ")]
						})]
					}),
					mission.status === "completed" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-muted border border-border rounded-card p-4 mb-6 flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-5 w-5 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium text-muted-foreground",
							children: "Le coup de main a eu lieu"
						})]
					}),
					mission.status === "cancelled" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-muted border border-border rounded-card p-4 mb-6 flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-5 w-5 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium text-muted-foreground",
							children: ENTRAIDE_COPY.needClosed
						})]
					}),
					isDatePassed && (mission.status === "open" || mission.status === "in_progress") && missionRefDate && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExpiredMissionBanner, {
						missionId: mission.id,
						refDate: missionRefDate,
						isAuthor,
						onReschedule: () => setRescheduleOpen(true)
					}),
					isAuthor && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EditMissionDescriptionDialog, {
						open: editDescOpen,
						onOpenChange: setEditDescOpen,
						mission,
						onSaved: (patch) => setMission((prev) => prev ? {
							...prev,
							...patch
						} : prev)
					}),
					isAuthor && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RescheduleMissionDialog, {
						open: rescheduleOpen,
						onOpenChange: setRescheduleOpen,
						mission,
						onSaved: (patch) => setMission((prev) => prev ? {
							...prev,
							...patch
						} : prev)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 lg:gap-10 items-start",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
							className: "lg:col-span-8 min-w-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
									className: "mb-6 md:mb-8",
									children: [
										user && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
											to: "/dashboard",
											className: "inline-flex items-center gap-2 mb-4 pl-1 pr-3 py-1 rounded-full bg-success-soft border border-success-border hover:opacity-90 transition-opacity max-w-full",
											"aria-label": "Retour à votre espace",
											children: [user.avatarUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
												src: avatarImageUrl(user.avatarUrl, 24),
												alt: "",
												className: "w-6 h-6 rounded-full object-cover shrink-0"
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "w-6 h-6 rounded-full bg-success text-success-foreground flex items-center justify-center text-[10px] font-bold shrink-0",
												children: (user.firstName || "?").charAt(0).toUpperCase()
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-1.5 text-xs font-medium text-success min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-1.5 h-1.5 rounded-full bg-success shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "truncate",
													children: ["Connecté", user.firstName ? ` · ${user.firstName}` : ""]
												})]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 mb-3 md:mb-4 flex-wrap",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-terra",
													"data-testid": "need-eyebrow",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "inline-block h-px w-5 bg-terra",
															"aria-hidden": true
														}),
														"Coup de main · ",
														cityLabel
													]
												}),
												mission.status !== "open" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: `px-2.5 py-1 rounded-field text-sm font-semibold ${statusMeta.className}`,
													children: statusMeta.label
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
													variant: "outline",
													size: "sm",
													onClick: handleSharePublishedLink,
													className: "gap-1.5 rounded-full ml-auto h-8 px-3",
													"aria-label": "Partager ce besoin",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "hidden sm:inline",
														children: "Partager"
													})]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
											className: `font-heading ${needTitleSizeClass(displayTitle)} leading-[1.2] font-bold mb-3 text-foreground break-words [text-wrap:balance]`,
											children: displayTitle
										}),
										isMissionSitMode(mission.sit_mode) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mb-3 inline-flex items-center rounded-full border border-border bg-muted/40 px-3 py-1 text-xs sm:text-sm text-foreground",
											children: sitModeLine(mission.sit_mode, author?.first_name)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-muted-foreground",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "inline-flex items-center gap-1.5 min-w-0",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-3.5 w-3.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "truncate",
														children: [cityLabel, mission.postal_code ? ` (${mission.postal_code.slice(0, 2)})` : ""]
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "inline-flex items-center gap-1.5",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-3.5 w-3.5 shrink-0" }),
														"Publié ",
														timeAgoFr(mission.created_at)
													]
												}),
												durationLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "inline-flex items-center gap-1.5",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "h-3.5 w-3.5 shrink-0" }), durationLabel]
												}),
												responses.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "inline-flex items-center gap-1.5",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "h-3.5 w-3.5 shrink-0" }),
														responses.length,
														" réponse",
														responses.length > 1 ? "s" : ""
													]
												})
											]
										})
									]
								}),
								!heroImage && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NeedPaperPanel, {
									className: "mb-5 md:mb-8",
									category: mission.category,
									title: mission.title,
									description: mission.description,
									city: cityLabel
								}),
								heroImage && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mb-5 md:mb-8 rounded-card  overflow-hidden border border-border bg-muted",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: heroImage,
										alt: displayTitle,
										className: "w-full aspect-video object-cover",
										loading: "eager"
									})
								}),
								extraPhotos.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mb-8",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MissionPhotoGallery, { photos: mission.photos })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "max-w-2xl space-y-6 md:space-y-8",
									children: [
										author && (() => {
											const AuthorInner = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "shrink-0",
													children: author.avatar_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
														src: avatarImageUrl(author.avatar_url, 48),
														alt: author.first_name || "Auteur",
														className: "w-12 h-12 rounded-full object-cover border border-border"
													}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "w-12 h-12 rounded-full bg-muted flex items-center justify-center font-heading text-base font-bold text-foreground",
														children: author.first_name?.charAt(0) || "?"
													})
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "min-w-0 flex-1",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
															className: "text-base font-semibold text-foreground flex items-center gap-2 flex-wrap",
															children: [
																mission.mission_type === "offre" ? "Proposé par" : "Demandé par",
																" ",
																author.first_name || "un membre",
																author.identity_verified && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																	className: "inline-flex items-center gap-1 text-[11px] font-medium text-success bg-success-soft px-2 py-0.5 rounded-full",
																	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-3 w-3" }), " Vérifié"]
																})
															]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "text-xs text-muted-foreground mt-0.5",
															children: [memberSince(author.created_at), titlecaseCity(author.city) || null].filter(Boolean).join(" · ")
														}),
														author.user_id && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "text-xs text-primary font-medium mt-1 group-hover:underline",
															children: "Voir son profil →"
														})
													]
												}),
												!isAuthor && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "flex items-center gap-2 shrink-0",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportButton, {
														targetId: mission.id,
														targetType: "small_mission"
													})
												})
											] });
											return author.user_id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
												to: `/gardiens/${author.user_id}`,
												className: "group flex items-center gap-4 pb-6 border-b border-border hover:opacity-90 transition-opacity",
												children: AuthorInner
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex items-center gap-4 pb-6 border-b border-border",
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
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 mb-3 flex-wrap",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
												className: "font-heading text-xl md:text-2xl font-bold text-foreground",
												children: mission.mission_type === "offre" ? "La proposition" : "Le besoin"
											}), mission.mission_type === "offre" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "inline-flex items-center px-2.5 py-0.5 rounded-full bg-success/15 text-success text-[11px] font-body font-semibold tracking-wide",
												children: "Propose son aide"
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "space-y-4 text-base md:text-[17px] leading-relaxed text-foreground/85 whitespace-pre-wrap",
											children: mission.description
										})] }),
										exchangeLine.kind === "fixed" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-base text-foreground/85 leading-relaxed",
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
										}),
										mission.category !== "projet" && mission.mission_type !== "offre" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MissionQuestions, {
											missionId: mission.id,
											authorFirstName: author?.first_name ?? null,
											needTitle: displayTitle,
											userId: user?.id ?? null,
											isAuthor,
											isOpen: mission.status === "open",
											loginRedirect: `/petites-missions/${mission.slug || mission.id}`
										})
									]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
							id: "proposer-aide",
							className: "lg:col-span-4 lg:sticky lg:top-6 space-y-4 scroll-mt-20",
							children: [
								renderSidebarCard(),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-card rounded-card border border-border shadow-sm divide-y divide-border",
									children: [
										author && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-4",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2.5",
												children: mission.mission_type === "offre" ? "Proposé par" : "Demandé par"
											}), (() => {
												const AuthorRow = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [author.avatar_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
													src: avatarImageUrl(author.avatar_url, 40),
													alt: author.first_name || "Auteur",
													className: "w-10 h-10 rounded-full object-cover shrink-0"
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "w-10 h-10 rounded-full bg-muted flex items-center justify-center font-heading text-sm font-bold text-foreground shrink-0",
													children: author.first_name?.charAt(0) || "?"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "min-w-0 flex-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-sm font-semibold text-foreground truncate flex items-center gap-1.5",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "truncate",
															children: author.first_name || "Un membre"
														}), author.identity_verified && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
															className: "h-3.5 w-3.5 text-success shrink-0",
															"aria-label": "Identité vérifiée"
														})]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-[11px] text-muted-foreground truncate",
														children: [memberSince(author.created_at), titlecaseCity(author.city) || null].filter(Boolean).join(" · ")
													})]
												})] });
												return author.user_id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
													to: `/gardiens/${author.user_id}`,
													className: "flex items-center gap-3 hover:opacity-80 transition-opacity",
													children: AuthorRow
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "flex items-center gap-3",
													children: AuthorRow
												});
											})()]
										}),
										mission.category === "animals" && (mission.pet_species || mission.pet_size) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
											className: "p-4",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dt", {
												className: "text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-0.5 inline-flex items-center gap-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dog, { className: "h-3 w-3" }), " Animal"]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
												className: "text-sm font-semibold text-foreground capitalize truncate",
												children: [mission.pet_species, mission.pet_size].filter(Boolean).join(" · ")
											})]
										}),
										((mission.view_count ?? 0) > 0 || responses.length > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-4 grid grid-cols-2 gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-0.5",
												children: "Vues"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "font-heading text-lg font-bold text-foreground leading-none",
												children: mission.view_count ?? 0
											})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-0.5",
												children: "Réponses"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "font-heading text-lg font-bold text-foreground leading-none",
												children: responses.length
											})] })]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-card rounded-card overflow-hidden shadow-sm border border-border",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LazyApproximateLocationMap, {
										city: mission.city,
										postalCode: mission.postal_code,
										lat: mission.latitude,
										lng: mission.longitude,
										className: "h-44"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-4",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-semibold text-sm text-foreground mb-1",
											children: "Localisation approximative"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground leading-relaxed",
											children: "L'adresse exacte est partagée après mise en relation."
										})]
									})]
								})
							]
						})]
					}),
					(mission.status === "open" || mission.status === "in_progress" || mission.status === "completed") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
						id: "reponses",
						className: "mt-8 md:mt-12 pt-6 md:pt-8 border-t border-border scroll-mt-8",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "max-w-3xl",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3 mb-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "h-5 w-5 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
										className: "font-heading text-2xl md:text-3xl font-bold",
										children: ["Réponses ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-muted-foreground font-normal",
											children: [
												"(",
												responses.length,
												")"
											]
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "bg-muted/40 border border-border rounded-card p-4 mb-5 text-sm text-foreground/80 leading-relaxed",
									children: isAuthor ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold text-foreground",
											children: "Vous êtes l'auteur."
										}),
										" ",
										"Chaque proposition ci-dessous n'est visible que par vous et la personne qui l'a écrite. Quand une réponse vous convient, cliquez sur",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold text-foreground",
											children: " « Choisir »"
										}),
										" suivi de son prénom : la conversation s'ouvre, et cette personne apparaît ici et sur son profil public. Une question avant de choisir ? Écrivez à la personne depuis sa réponse."
									] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold text-foreground",
											children: "Votre réponse reste privée."
										}),
										" ",
										author?.first_name || "L'auteur",
										" seul(e) la lit. Si ",
										author?.first_name || "l'auteur",
										" vous",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold text-foreground",
											children: " choisit"
										}),
										", votre prénom apparaît ici et sur votre profil public."
									] })
								}),
								responses.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "bg-muted/40 rounded-card p-6 text-center mb-5",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-muted-foreground",
										children: isAuthor ? "Les réponses arrivent ici." : "Vous seriez la première réponse."
									})
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "space-y-3 mb-6 list-none p-0",
									"aria-label": `Réponses au besoin (${responses.length})`,
									children: responses.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MissionResponseCard, {
										response: r,
										isAuthor,
										currentUserId: user?.id,
										missionOwnerId: mission.user_id,
										processing: processingResponseId === r.id,
										pendingCount: pendingResponses.length,
										onSelect: (mode) => handleAcceptResponse(r.id, mode),
										onDecline: () => handleDeclineResponse(r.id),
										onOpenMessages: () => openResponseConversation(r)
									}) }, r.id))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "sr-only",
									"aria-live": "polite",
									"aria-atomic": "true",
									children: responses.length > 0 ? `${responses.length} réponse${responses.length > 1 ? "s" : ""} envoyée${responses.length > 1 ? "s" : ""}.` : ""
								}),
								!isAuthor && mission.status === "open" && canApplyMissions && !hasResponded && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
									id: "composer",
									className: "scroll-mt-24 space-y-3",
									"aria-labelledby": "composer-heading",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											id: "composer-heading",
											className: "sr-only",
											children: "Répondre à ce besoin"
										}),
										pendingResponses.length > 0 && !responsesCapReached && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-sm text-muted-foreground",
											children: [
												pendingResponses.length,
												" personne",
												pendingResponses.length > 1 ? "s ont" : " a",
												" déjà dit « Je peux » (5 au plus)."
											]
										}),
										responsesCapReached && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-card border border-warning/40 bg-warning-soft/40 p-4 text-sm text-foreground/85",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "font-medium",
												children: "Besoin complet pour l'instant."
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-1 text-muted-foreground",
												children: responsesCapMessage
											})]
										}),
										identityRecommended && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IdentityRecommendedHint, {}),
										mission.mission_type === "offre" && !responsesCapReached && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											size: "lg",
											variant: "outline",
											className: "rounded-full gap-1.5",
											onClick: openOfferModal,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, {
												className: "h-3.5 w-3.5",
												"aria-hidden": "true"
											}), "Solliciter cette aide"]
										})
									]
								}),
								!isAuthor && hasResponded && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-success-soft/40 border border-success/30 rounded-card p-4 text-sm text-foreground/80 flex items-center gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4 text-success shrink-0" }),
										"Votre « Je peux » est parti. ",
										author?.first_name || "L'auteur",
										" vous répond dans la messagerie, une notification vous prévient."
									]
								}),
								!isAuthor && mission.status === "open" && !canApplyMissions && accessLevel === 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "rounded-card border border-border p-4",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccessGateBanner, {
										level: accessLevel,
										profileCompletion,
										context: "mission"
									})
								})
							]
						})
					}),
					isAuthor && mission.status === "completed" && acceptedResponses.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "mt-8 md:mt-12 pt-6 md:pt-8 border-t border-border",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-heading text-2xl md:text-3xl font-bold mb-6",
							children: "Laisser un avis"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-4 max-w-3xl",
							children: acceptedResponses.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: feedbackSent[r.responder_id] ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-muted/50 rounded-card p-4 flex items-center gap-2 text-sm text-muted-foreground",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4 text-success" }),
									"Avis envoyé pour ",
									r.responder?.first_name
								]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InlineFeedbackForm, {
								missionId: missionUuid,
								receiverId: r.responder_id,
								receiverName: r.responder?.first_name || "l'aidant",
								badges: PUBLISHER_BADGES,
								onSubmitted: () => setFeedbackSent((prev) => ({
									...prev,
									[r.responder_id]: true
								}))
							}) }, r.id))
						})]
					}),
					!isAuthor && myResponse?.status === "accepted" && mission.status === "completed" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "mt-8 md:mt-12 pt-6 md:pt-8 border-t border-border max-w-3xl",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-heading text-2xl md:text-3xl font-bold mb-6",
							children: "Votre retour sur ce coup de main"
						}), feedbackSent[mission.user_id] ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-muted/50 rounded-card p-4 flex items-center gap-2 text-sm text-muted-foreground",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4 text-success" }), "Vous avez donné votre avis, merci !"]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InlineFeedbackForm, {
							missionId: missionUuid,
							receiverId: mission.user_id,
							receiverName: author?.first_name || "l'auteur du besoin",
							badges: CANDIDATE_BADGES,
							onSubmitted: () => setFeedbackSent((prev) => ({
								...prev,
								[mission.user_id]: true
							}))
						})]
					}),
					receivedFeedbacks.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "mt-12 max-w-3xl",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-heading text-xl font-bold mb-4",
							children: "Avis reçus"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-3",
							children: receivedFeedbacks.map((fb) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-card rounded-card border border-border p-4 flex items-start gap-3",
								children: [fb.giver?.avatar_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: avatarImageUrl(fb.giver.avatar_url, 36),
									className: "w-9 h-9 rounded-full object-cover"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-9 h-9 rounded-full bg-muted flex items-center justify-center text-xs font-bold",
									children: fb.giver?.first_name?.charAt(0)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-semibold",
											children: fb.giver?.first_name
										}),
										fb.positive !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: `inline-flex items-center gap-1 text-xs mt-1 ${fb.positive ? "text-success" : "text-destructive"}`,
											children: [fb.positive ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThumbsUp, { className: "h-3 w-3" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThumbsDown, { className: "h-3 w-3" }), fb.positive ? "Positif" : "Négatif"]
										}),
										fb.comment && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm text-muted-foreground mt-1",
											children: fb.comment
										})
									]
								})]
							}, fb.id))
						})]
					}),
					relatedMissions.length > 0 && (() => {
						const anyNear = relatedMissions.some((rm) => typeof rm.__distance_km === "number" && rm.__distance_km <= NEAR_RADIUS_KM);
						const sectionTitle = anyNear ? "Près de chez vous" : "D'autres coups de main";
						const sectionSubtitle = anyNear ? `D'autres coups de main à ${cityLabel} et alentours` : "Voici des besoins récents ailleurs en France.";
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "mt-8 md:mt-12 pt-6 md:pt-8 border-t border-border",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col md:flex-row md:items-end justify-between mb-6 gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-heading text-2xl md:text-3xl font-bold mb-1",
									children: sectionTitle
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-muted-foreground text-sm",
									children: sectionSubtitle
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/petites-missions",
									className: "font-bold text-sm border-b-2 border-foreground pb-0.5 hover:opacity-70 transition-opacity self-start md:self-auto",
									children: "Tout parcourir"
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
						});
					})()
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: closeModalOpen,
				onOpenChange: setCloseModalOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Clore ce besoin ?" }) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: pendingResponses.length > 0 ? `Le besoin se ferme. ${pendingResponses.length} personne${pendingResponses.length > 1 ? "s" : ""} en attente ${pendingResponses.length > 1 ? "reçoivent" : "reçoit"} un merci.` : "Le besoin se ferme et quitte la page Entraide." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => setCloseModalOpen(false),
						children: "Annuler"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "destructive",
						onClick: handleCloseNoSelect,
						disabled: closingNoSelect,
						children: closingNoSelect ? "Clôture..." : "Clore"
					})] })
				] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: deleteModalOpen,
				onOpenChange: setDeleteModalOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Retirer cette publication ?" }) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Votre besoin sera clos et retiré de la page Entraide. Les personnes qui ont proposé leur aide seront prévenues." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => setDeleteModalOpen(false),
						children: "Annuler"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "destructive",
						onClick: handleDeleteMission,
						disabled: deleting,
						children: deleting ? "Retrait..." : "Retirer"
					})] })
				] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CanHelpDialog, {
				open: canHelpOpen,
				firstName: author?.first_name ?? null,
				needTitle: displayTitle,
				needMeta: [cityLabel, durationLabel].filter(Boolean).join(" · ") || null,
				needDescription: needExcerpt(mission.description, mission.title),
				needDateNeeded: mission.date_needed ?? null,
				needEndDate: mission.end_date ?? null,
				sending: submitting,
				onCancel: () => setCanHelpOpen(false),
				onSend: async (message, exchangeDate) => {
					if (await handleRespond(message, exchangeDate)) try {
						trackEvent("mission_can_help", { metadata: {
							mission_id: mission.id,
							source: "page",
							with_date: Boolean(exchangeDate)
						} });
					} catch {}
					setCanHelpOpen(false);
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MissionResponseModal, {
				open: responseModalOpen,
				onOpenChange: setResponseModalOpen,
				missionType: mission.mission_type === "offre" ? "offre" : "besoin",
				authorFirstName: author?.first_name,
				submitting,
				onSubmit: async (msg) => {
					if (await handleRespond(msg)) trackEvent("mission_response_submitted_from_modal", { metadata: { mission_id: mission.id } });
					setResponseModalOpen(false);
				}
			})
		]
	}), !isAuthor && mission.status === "open" && canApplyMissions && !hasResponded && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "lg:hidden fixed bottom-[calc(var(--bottom-nav-h,0px)+var(--cookie-banner-h,0px))] md:bottom-[var(--cookie-banner-h,0px)] left-0 right-0 z-40 bg-background/95 backdrop-blur border-t border-border px-4 py-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] shadow-[0_-8px_24px_-12px_hsl(var(--foreground)/0.15)]",
		"data-testid": "mission-sticky-bar",
		children: responsesCapReached ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "text-sm text-center text-muted-foreground leading-relaxed",
			children: ["Besoin complet pour l'instant. ", responsesCapMessage]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-3",
			children: [notifiedLine(notifiedCount) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex min-w-0 flex-1 flex-col",
				"data-testid": "mission-notified-line",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-sm font-semibold text-foreground",
					children: notifiedLine(notifiedCount)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-sm text-muted-foreground",
					children: responsesLine(visibleResponseCount(responses.length, publicResponseCount))
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				size: "lg",
				className: `${notifiedLine(notifiedCount) ? "shrink-0 px-7" : "w-full"} min-h-12 rounded-full font-bold text-base`,
				onClick: () => mission.mission_type === "offre" ? openOfferModal() : openCanHelp("sticky"),
				children: mission.mission_type === "offre" ? "Solliciter cette aide" : ENTRAIDE_COPY.canHelp
			})]
		})
	})] });
};
/**
* Bannière "date dépassée" (Chantier 8 EntraideHub Pass 1, lot X2).
* Affichée en tête d'un besoin dont la période est terminée (fin de période,
* sinon date souhaitée) et de statut open|in_progress.
* Auteur : bouton « Reporter », qui ouvre le choix d'une nouvelle date sur la page.
* Autre visiteur : simple info textuelle.
*/
var ExpiredMissionBanner = ({ missionId, refDate, isAuthor, onReschedule }) => {
	const daysOverdue = Math.max(0, daysBetween(refDate, localIsoDay()));
	const seenRef = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		if (seenRef.current) return;
		seenRef.current = true;
		trackEvent("mission_expired_badge_seen", { metadata: {
			mission_id: missionId,
			days_overdue: daysOverdue
		} });
	}, [missionId, daysOverdue]);
	const formatted = (() => {
		try {
			return format(parseISO(refDate), "d MMMM yyyy", { locale: fr });
		} catch {
			return refDate;
		}
	})();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "bg-warning/10 border border-warning/40 rounded-card p-4 mb-6 flex flex-col sm:flex-row sm:items-center gap-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex-1 min-w-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-medium text-warning-foreground",
				children: isAuthor ? `La date de ce besoin était le ${formatted}, il y a ${daysOverdue} jour${daysOverdue > 1 ? "s" : ""}.` : `La date souhaitée (${formatted}) est passée depuis ${daysOverdue} jour${daysOverdue > 1 ? "s" : ""}.`
			}), isAuthor && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-warning-foreground/80 mt-1",
				children: "Reportez-la à une nouvelle date, ou clôturez-la si elle n'est plus d'actualité."
			})]
		}), isAuthor && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex items-center gap-2 shrink-0",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "outline",
				size: "sm",
				onClick: () => {
					trackEvent("mission_expired_reschedule_clicked", { metadata: { mission_id: missionId } });
					onReschedule();
				},
				children: "Reporter"
			})
		})]
	});
};
//#endregion
export { SmallMissionDetail as default };
