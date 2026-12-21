import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { a as useLocation$1, c as useSearchParams, r as Navigate, s as useParams$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as lazyWithRetry } from "./lazyWithRetry-B5uZHtWX.mjs";
import { t as TriangleAlert } from "../_libs/lucide-react156.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
import { t as useAdmin } from "./useAdmin-Ce4K94I0.mjs";
import { n as markMilestone } from "./perfMarks-BphGZgYC.mjs";
import { t as useAccessLevel } from "./useAccessLevel-Y5kMRPHt.mjs";
import { a as hasFiche1KeepParam, i as fiche1UsesPublicSheet, r as fiche1Active } from "./fiche1-CUnFDSUc.mjs";
import { t as useAlmaCulturalFact } from "./useAlmaCulturalFact-BC0ygLhc.mjs";
import { t as geocodeCity } from "./geocode--nw7k58q.mjs";
import { t as useAlmaUsageNudge } from "./useAlmaUsageNudge-DPXtEGBK.mjs";
import { t as loadSitLocationLabel } from "./sitLocationLoad-GpSKYINk.mjs";
import { i as shouldAskOwnerCar, n as OwnerCarQuestion, r as backfillOwnerGalleryDimensions } from "./backfillGalleryDimensions--jBWoInh.mjs";
import { r as ownSitLookupColumn, t as OWN_SIT_COLUMNS } from "./ownSitAccess-DlmU5N-H.mjs";
import { r as fetchMySitInvitation } from "./sitInvitation-CoUGxNYP.mjs";
import { t as viewFromState } from "./sitViewSource-C_DVP_Lh.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/fallback-marrakech-DbVxnrJ-.js
var fallback_marrakech_default = "/assets/fallback-marrakech-ArQ93kRi.webp";
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/SitDetail-BtT9rsPX.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Skeleton de chargement pour SitDetail / PublicSitDetail.
* Reproduit la structure visuelle pour éviter le flash de mise en page.
*/
var SitDetailSkeleton = () => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "p-6 md:p-10 max-w-4xl mx-auto pb-44 md:pb-40 animate-fade-in",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-4 w-40 bg-muted rounded mb-6 animate-pulse" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "w-full h-72 md:h-96 bg-muted rounded-xl mb-2 animate-pulse" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex gap-1.5 mb-6",
				children: Array.from({ length: 4 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "w-16 h-12 bg-muted rounded-md animate-pulse" }, i))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-8 md:h-10 w-2/3 bg-muted rounded mb-3 animate-pulse" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-3 mb-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-5 w-32 bg-muted rounded animate-pulse" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-5 w-48 bg-muted rounded animate-pulse" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-5 w-20 bg-muted rounded-full animate-pulse" })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-3 mb-6 p-4 bg-card rounded-xl border border-border",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "w-14 h-14 rounded-full bg-muted animate-pulse" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex-1 space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-4 w-32 bg-muted rounded animate-pulse" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-3 w-2/3 bg-muted rounded animate-pulse" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-9 w-28 bg-muted rounded-md animate-pulse" })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex gap-4 border-b border-border mb-6",
				children: Array.from({ length: 4 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-10 w-24 bg-muted rounded animate-pulse" }, i))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-32 bg-card border border-border rounded-xl animate-pulse" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-24 bg-card border border-border rounded-xl animate-pulse" })]
			})
		]
	});
};
/**
* Badge discret jaune ambré, visible uniquement par l'owner sur sa propre
* annonce, si son profil est incomplet (< 80 %). Lien vers /profile.
* Non bloquant : sert de rappel visuel post-publication.
*/
function IncompleteProfileBadge({ profileCompletion, fieldsRemaining, isOwnerViewer, className }) {
	const seenRef = (0, import_react.useRef)(false);
	const shouldShow = isOwnerViewer && profileCompletion < 80;
	(0, import_react.useEffect)(() => {
		if (!shouldShow || seenRef.current) return;
		seenRef.current = true;
		trackEvent("owner_incomplete_profile_badge_seen", { metadata: {
			profile_completion: profileCompletion,
			fields_remaining: fieldsRemaining
		} });
	}, [
		shouldShow,
		profileCompletion,
		fieldsRemaining
	]);
	if (!shouldShow) return null;
	const label = typeof fieldsRemaining === "number" && fieldsRemaining > 0 ? `Profil à compléter, ${fieldsRemaining} champ${fieldsRemaining > 1 ? "s" : ""} restant${fieldsRemaining > 1 ? "s" : ""}` : "Profil à compléter";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: "/profile",
		onClick: () => trackEvent("owner_incomplete_profile_badge_clicked", { metadata: {
			profile_completion: profileCompletion,
			fields_remaining: fieldsRemaining
		} }),
		className: cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium", "border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 transition-colors", "dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-200 dark:hover:bg-amber-950/60", className),
		"aria-label": `${label} (visible uniquement par vous)`,
		"data-testid": "incomplete-profile-badge",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, {
			className: "h-3 w-3",
			"aria-hidden": true
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label })]
	});
}
/**
* Synchronise la fiche annonce avec les changements en temps réel :
*
* - **`sits`** : si le statut ou `accepting_applications` change (ex. publication
*   confirmée par un autre onglet, annulation, fermeture auto), la vue locale est
*   patchée immédiatement sans refetch complet.
*
* - **`applications`** : tout INSERT/UPDATE/DELETE déclenche un recalcul léger
*   (HEAD count, pas de SELECT complet) des compteurs `appCount` et `pendingAppCount`.
*   Les filtres "non rejected/cancelled" et "pending/viewed/discussing" sont
*   identiques à ceux du fetch initial dans `SitDetail.tsx`.
*
* Sécurité : on filtre côté Postgres (`filter: sit_id=eq.<id>`) pour ne recevoir
* QUE les events liés à cette annonce. RLS continue de s'appliquer normalement.
*/
var useSitRealtime = ({ sitId, enabled = true, onSitChange, onApplicationsChange }) => {
	(0, import_react.useEffect)(() => {
		if (!sitId || !enabled) return;
		const refreshCounts = async () => {
			const { data } = await supabase.rpc("get_sit_application_counts", { p_sit_id: sitId });
			const counts = data?.[0];
			onApplicationsChange({
				appCount: counts?.app_count || 0,
				pendingAppCount: counts?.pending_app_count || 0
			});
		};
		const channel = supabase.channel(`sit-detail-${sitId}`).on("postgres_changes", {
			event: "UPDATE",
			schema: "public",
			table: "sits",
			filter: `id=eq.${sitId}`
		}, (payload) => {
			const next = payload.new;
			onSitChange({
				status: next.status,
				accepting_applications: next.accepting_applications,
				max_applications: next.max_applications,
				start_date: next.start_date,
				end_date: next.end_date,
				flexible_dates: next.flexible_dates,
				title: next.title,
				specific_expectations: next.specific_expectations,
				open_to: next.open_to
			});
		}).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "applications",
			filter: `sit_id=eq.${sitId}`
		}, () => {
			refreshCounts();
		}).subscribe();
		return () => {
			supabase.removeChannel(channel);
		};
	}, [
		sitId,
		enabled,
		onSitChange,
		onApplicationsChange
	]);
};
/**
* Orchestrateur de la fiche annonce `/sits/:id`.
*
* Responsabilités :
* 1. Charger les données (sit, owner, property, pets, ownerProfile, reviews, applications, sitter context).
* 2. Détecter le rôle visiteur (owner vs sitter).
* 3. Déléguer le rendu à `OwnerSitView` ou `SitterSitView`.
*
* Le détail des comportements vit dans les sous-vues.
*/
var loadOwnerView = () => import("./OwnerSitView-BC4bMFBp.mjs");
var loadSitterView = () => import("./SitterSitView-UNt1G_j0.mjs");
var OwnerSitView = lazyWithRetry(loadOwnerView, "OwnerSitView");
var SitterSitView = lazyWithRetry(loadSitterView, "SitterSitView");
/**
* Cible disparue (annonce retirée ou supprimée, souvent ouverte depuis une
* notification « Nouvelle annonce près de chez vous »). Lot C1 (01/11/2026) :
* on reste sur une page qui dit ce qui s'est passé et propose les annonces
* proches, au lieu de renvoyer vers « Mes annonces » de l'espace actif.
*/
var MissingSitRedirect = () => {
	(0, import_react.useEffect)(() => {
		trackEvent("sit_missing_viewed", { source: "/sits/:id" });
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-md px-6 py-16 text-center space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
				name: "robots",
				content: "noindex, nofollow"
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-heading text-2xl font-semibold text-foreground",
				children: "Cette annonce a été retirée"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm leading-relaxed text-muted-foreground",
				children: "Son propriétaire l'a retirée de Guardiens. D'autres maisons attendent un gardien près de chez vous."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col items-center gap-3 pt-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/recherche",
					className: "inline-flex min-h-[44px] items-center justify-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary/90",
					children: "Voir les annonces près de chez vous"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/sits",
					className: "inline-flex min-h-[44px] items-center text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground",
					children: "Mes annonces"
				})]
			})
		]
	});
};
/**
* Photo d'ambiance par défaut quand la propriété n'a aucune photo en base.
* Évite que la fiche détail soit visuellement vide (cohérent avec
* LiveListingsStrip côté landing).
*/
var fallbackImageForGeo = (city, country) => {
	const c = (city || "").toUpperCase();
	const co = (country || "").toUpperCase();
	if (c.includes("MARRAKECH") || c.includes("MARRAKESH") || co === "MAROC" || co === "MOROCCO") return fallback_marrakech_default;
	return null;
};
var SitDetail = () => {
	const { id } = useParams$1();
	const location = useLocation$1();
	const { user, activeRole, switchRole } = useAuth();
	(0, import_react.useEffect)(() => {
		(activeRole === "owner" ? loadOwnerView() : loadSitterView()).catch(() => {});
	}, []);
	const [searchParams, setSearchParams] = useSearchParams();
	(0, import_react.useEffect)(() => {
		if (searchParams.get("espace") !== "gardien" || !user) return;
		if ((user.role === "both" || user.role === "sitter") && activeRole !== "sitter") switchRole("sitter", "fiche_annonce");
		const next = new URLSearchParams(searchParams);
		next.delete("espace");
		setSearchParams(next, { replace: true });
	}, [
		searchParams,
		user,
		activeRole,
		switchRole,
		setSearchParams
	]);
	useAlmaCulturalFact({
		surface: "sit_detail",
		context: { role: activeRole }
	});
	useAlmaUsageNudge({
		surface: "sit_detail",
		role: activeRole === "owner" ? "owner" : "sitter",
		state: "any"
	});
	const [sit, setSit] = (0, import_react.useState)(null);
	const [owner, setOwner] = (0, import_react.useState)(null);
	const [property, setProperty] = (0, import_react.useState)(null);
	/** Lot SC4 : la question voiture vient d'être répondue sur cette page. */
	const [carAnsweredHere, setCarAnsweredHere] = (0, import_react.useState)(false);
	const [pets, setPets] = (0, import_react.useState)([]);
	const [ownerProfile, setOwnerProfile] = (0, import_react.useState)(null);
	const [reviews, setReviews] = (0, import_react.useState)([]);
	const [sitterProfile, setSitterProfile] = (0, import_react.useState)(null);
	const [coords, setCoords] = (0, import_react.useState)(null);
	const [appCount, setAppCount] = (0, import_react.useState)(0);
	const [pendingAppCount, setPendingAppCount] = (0, import_react.useState)(0);
	const [hasApplied, setHasApplied] = (0, import_react.useState)(false);
	const [myApplicationStatus, setMyApplicationStatus] = (0, import_react.useState)(null);
	const [myApplicationTimes, setMyApplicationTimes] = (0, import_react.useState)(null);
	const [hasReviewedThisSit, setHasReviewedThisSit] = (0, import_react.useState)(false);
	const [initialLogementOverride, setInitialLogementOverride] = (0, import_react.useState)("");
	const [initialAnimauxOverride, setInitialAnimauxOverride] = (0, import_react.useState)("");
	const [ownerGallery, setOwnerGallery] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const sitViewFired = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (!id) return;
		setLoading(true);
		setSit(null);
		setOwner(null);
		setProperty(null);
		setPets([]);
		setOwnerProfile(null);
		setReviews([]);
		setSitterProfile(null);
		setCoords(null);
		setAppCount(0);
		setPendingAppCount(0);
		setHasApplied(false);
		setMyApplicationStatus(null);
		setHasReviewedThisSit(false);
		setInitialLogementOverride("");
		setInitialAnimauxOverride("");
		setOwnerGallery([]);
		const load = async () => {
			const { data: sitRows } = await supabase.rpc("get_public_sit", { p_param: id });
			let sitData = sitRows?.[0];
			if (!sitData && user?.id) {
				const { data: ownRow } = await supabase.from("sits").select(OWN_SIT_COLUMNS).eq(ownSitLookupColumn(id), id).eq("user_id", user.id).maybeSingle();
				if (ownRow) sitData = {
					...ownRow,
					status: String(ownRow.status),
					dates_hidden: false
				};
			}
			if (!sitData) {
				setLoading(false);
				return;
			}
			const sitId = sitData.id;
			const isOwnerViewer = !!user?.id && user.id === sitData.user_id;
			const [privateRes, ownerRes, propRes, ownerProfRes, reviewsRes, galleryRes, fullPetsRes, countRes, viewerReads] = await Promise.all([
				isOwnerViewer ? supabase.from("sits").select("cover_photo_url, logement_override, animaux_override, last_unpublished_reason, absence_reason, sitter_expectations, specific_expectations").eq("id", sitId).maybeSingle() : Promise.resolve({ data: null }),
				supabase.from("public_profiles").select("*").eq("id", sitData.user_id).limit(1),
				supabase.from("properties").select("*").eq("id", sitData.property_id).limit(1),
				supabase.from("owner_profiles").select("*").eq("user_id", sitData.user_id).limit(1),
				supabase.rpc("public_profile_reviews", { p_user_id: sitData.user_id }),
				supabase.from("owner_gallery").select("id, photo_url, position, category").eq("user_id", sitData.user_id).order("position", { ascending: true }),
				sitData.property_id ? supabase.from("pets").select("*").eq("property_id", sitData.property_id) : Promise.resolve({ data: null }),
				supabase.rpc("get_sit_application_counts", { p_sit_id: sitId }),
				user ? Promise.all([
					supabase.from("sitter_profiles").select("*").eq("user_id", user.id).limit(1),
					supabase.from("applications").select("id, status, created_at, viewed_at").eq("sit_id", sitId).eq("sitter_id", user.id).limit(1),
					supabase.from("reviews").select("id").eq("sit_id", sitId).eq("reviewer_id", user.id).limit(1)
				]) : Promise.resolve(null)
			]);
			const ownerFields = privateRes?.data ?? {};
			setSit({
				...sitData,
				...ownerFields
			});
			setInitialLogementOverride(ownerFields.logement_override || "");
			setInitialAnimauxOverride(ownerFields.animaux_override || "");
			const ownerData = ownerRes.data?.[0] ?? null;
			const propertyData = propRes.data?.[0] ?? null;
			const reviewRows = reviewsRes.data ?? [];
			const reviewerIds = Array.from(new Set(reviewRows.map((r) => r.reviewer_id).filter(Boolean)));
			const fullPets = fullPetsRes?.data;
			const [memberRes, locationLabel, revProfsRes, safePetsRes] = await Promise.all([
				ownerProfRes.data?.[0] ? Promise.resolve({ data: null }) : supabase.from("member_owner_profiles").select("*").eq("user_id", sitData.user_id).maybeSingle(),
				loadSitLocationLabel(sitData, ownerData),
				reviewerIds.length > 0 ? supabase.from("public_profiles").select("id, first_name, avatar_url").in("id", reviewerIds) : Promise.resolve({ data: null }),
				propertyData && !(fullPets && fullPets.length > 0) ? supabase.from("public_pets").select("id, property_id, species, breed, name, age, photo_url, character, activity_level, alone_duration, walk_duration, special_needs").eq("property_id", propertyData.id) : Promise.resolve({ data: null })
			]);
			const ownerProfileData = ownerProfRes.data?.[0] ?? memberRes?.data ?? null;
			const galleryUrls = (galleryRes.data || []).map((g) => g.photo_url).filter(Boolean);
			const existingPhotos = propertyData?.photos || [];
			const mergedPhotos = galleryUrls.length > 0 ? galleryUrls : existingPhotos;
			const sitCityRaw = sitData?.city || null;
			const sitCountryRaw = sitData?.country || null;
			const fallbackPhoto = mergedPhotos.length === 0 && !propertyData?.cover_photo_url ? fallbackImageForGeo(sitCityRaw, sitCountryRaw) : null;
			const enrichedProperty = propertyData ? {
				...propertyData,
				photos: mergedPhotos.length > 0 ? mergedPhotos : fallbackPhoto ? [fallbackPhoto] : existingPhotos,
				cover_photo_url: propertyData.cover_photo_url || fallbackPhoto || null
			} : propertyData;
			const sitCity = sitData?.city?.trim();
			const sitCountry = sitData?.country?.trim();
			const baseOwner = ownerData && (sitCity || sitCountry && sitCountry !== "FR") ? {
				...ownerData,
				city: sitCity || ownerData.city,
				country: sitCountry || ownerData.country || "FR"
			} : ownerData;
			const effectiveOwner = baseOwner ? {
				...baseOwner,
				location_label: locationLabel
			} : baseOwner;
			setOwner(effectiveOwner);
			setProperty(enrichedProperty);
			setOwnerProfile(ownerProfileData ? {
				...ownerProfileData,
				accepts_sitter_pets: sitData?.accepts_sitter_pets ?? null,
				accepts_sitter_children: sitData?.accepts_sitter_children ?? null,
				car_required: propertyData?.car_required ?? null
			} : null);
			if (reviewerIds.length > 0) {
				const revMap = /* @__PURE__ */ new Map();
				(revProfsRes?.data ?? []).forEach((p) => revMap.set(p.id, {
					first_name: p.first_name,
					avatar_url: p.avatar_url
				}));
				reviewRows.forEach((r) => {
					r.reviewer = r.reviewer_id ? revMap.get(r.reviewer_id) ?? null : null;
				});
			}
			setReviews(reviewRows);
			setOwnerGallery((galleryRes.data || []).map((g) => ({
				id: g.id,
				photo_url: g.photo_url
			})));
			if (effectiveOwner?.city) geocodeCity(effectiveOwner.city, sitCountry).then((result) => {
				if (result) setCoords({
					lat: result.lat,
					lng: result.lng
				});
			});
			if (propertyData) if (fullPets && fullPets.length > 0) setPets(fullPets);
			else setPets(safePetsRes?.data || []);
			const counts = countRes?.data?.[0];
			setAppCount(counts?.app_count || 0);
			setPendingAppCount(counts?.pending_app_count || 0);
			if (viewerReads) {
				const [spRes, appRes, reviewRes] = viewerReads;
				setSitterProfile(spRes.data?.[0] ?? null);
				if (appRes.data?.[0]) {
					setHasApplied(true);
					setMyApplicationStatus(appRes.data[0].status ?? null);
					setMyApplicationTimes({
						createdAt: appRes.data[0].created_at ?? null,
						viewedAt: appRes.data[0].viewed_at ?? null
					});
				}
				setHasReviewedThisSit(!!reviewRes.data?.[0]);
			}
			setLoading(false);
		};
		load();
	}, [id, user]);
	const handleSitPatch = (0, import_react.useCallback)((patch) => {
		setSit((prev) => prev ? {
			...prev,
			...patch
		} : prev);
	}, []);
	const handleApplicationsCounts = (0, import_react.useCallback)(({ appCount, pendingAppCount }) => {
		setAppCount(appCount);
		setPendingAppCount(pendingAppCount);
	}, []);
	useSitRealtime({
		sitId: sit?.id,
		enabled: !!user,
		onSitChange: handleSitPatch,
		onApplicationsChange: handleApplicationsCounts
	});
	const { isAdmin, loading: adminLoading } = useAdmin();
	const access = useAccessLevel();
	const [fiche1Invited, setFiche1Invited] = (0, import_react.useState)(null);
	const fiche1Candidate = !!user && !!sit && !adminLoading && activeRole === "sitter" && user.id !== sit.user_id && sit.status === "published" && !hasApplied && !myApplicationStatus && !!sit.slug && searchParams.get("from") !== "share" && !hasFiche1KeepParam(location.search) && fiche1Active(isAdmin);
	(0, import_react.useEffect)(() => {
		if (!fiche1Candidate || !sit?.id || !user?.id) return;
		let cancelled = false;
		fetchMySitInvitation(sit.id, user.id).then((inv) => {
			if (!cancelled) setFiche1Invited(!!inv);
		}).catch(() => {
			if (!cancelled) setFiche1Invited(true);
		});
		return () => {
			cancelled = true;
		};
	}, [
		fiche1Candidate,
		sit?.id,
		user?.id
	]);
	const fiche1Pending = fiche1Candidate && (fiche1Invited === null || access.loading);
	const fiche1Redirect = fiche1Candidate && fiche1Invited === false && !access.loading && fiche1UsesPublicSheet({
		active: true,
		isOwner: false,
		sitStatus: sit?.status,
		hasApplication: false,
		hasInvitation: false,
		canApply: access.canApplyGuards,
		keepParam: false
	});
	(0, import_react.useEffect)(() => {
		if (!sit?.id || sitViewFired.current === sit.id) return;
		if (fiche1Pending || fiche1Redirect) return;
		sitViewFired.current = sit.id;
		const ownerOfSit = !!user && user.id === sit.user_id;
		const viewerType = !user ? "anonymous" : ownerOfSit ? "owner_of_sit" : activeRole === "sitter" ? "gardien" : "proprio";
		try {
			trackEvent("sit_view", {
				source: "/sits/:id",
				metadata: {
					sit_id: sit.id,
					viewer_type: viewerType,
					from: viewFromState(location.state)
				}
			});
		} catch {}
	}, [
		sit?.id,
		user,
		activeRole,
		fiche1Pending,
		fiche1Redirect
	]);
	(0, import_react.useEffect)(() => {
		if (!user || !sit || user.id !== sit.user_id) return;
		backfillOwnerGalleryDimensions(user.id);
	}, [user, sit]);
	(0, import_react.useEffect)(() => {
		if (!loading && sit) markMilestone("SIT_HERO");
	}, [loading, sit]);
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitDetailSkeleton, {});
	if (!sit) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MissingSitRedirect, {});
	if (id?.startsWith("demo-")) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, {
		to: "/search",
		replace: true
	});
	if (fiche1Redirect) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, {
		to: `/annonces/${sit.slug}`,
		replace: true,
		state: location.state
	});
	if (fiche1Pending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitDetailSkeleton, {});
	const isOwner = !!user && sit.user_id === user.id && sit.dates_hidden !== true;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "px-3 pt-4 pb-44 md:p-10 md:pb-40 max-w-4xl mx-auto",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Head, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("title", { children: sit.title ? `${sit.title} · Mon annonce` : "Mon annonce" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
				name: "robots",
				content: "noindex, nofollow"
			})] }),
			isOwner && ownerProfile?.profile_completion != null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mb-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IncompleteProfileBadge, {
					profileCompletion: ownerProfile.profile_completion,
					isOwnerViewer: isOwner
				})
			}),
			isOwner && property?.id && (carAnsweredHere || shouldAskOwnerCar(property, sit.status)) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OwnerCarQuestion, {
				propertyId: property.id,
				sitId: sit.id,
				onAnswered: (car_required, car_required_answered_at) => {
					setCarAnsweredHere(true);
					setProperty((p) => p ? {
						...p,
						car_required,
						car_required_answered_at
					} : p);
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
				fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitDetailSkeleton, {}),
				children: isOwner ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OwnerSitView, {
					sit,
					setSit,
					owner,
					property,
					pets,
					ownerProfile,
					reviews,
					coords,
					appCount,
					pendingAppCount,
					hasReviewedThisSit,
					initialLogementOverride,
					initialAnimauxOverride,
					ownerGallery,
					setOwnerGallery,
					currentUserId: user.id
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitterSitView, {
					sit,
					setSit,
					owner,
					property,
					pets,
					ownerProfile,
					reviews,
					coords,
					appCount,
					setAppCount,
					hasApplied,
					setHasApplied,
					myApplicationStatus,
					setMyApplicationStatus,
					myApplicationTimes,
					hasReviewedThisSit,
					sitterProfile,
					currentUserId: user?.id || "",
					activeRole
				})
			})
		]
	});
};
//#endregion
export { SitDetail as default };
