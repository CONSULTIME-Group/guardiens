import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { r as isLookOn } from "./lookPreview-BVTqDLEb.mjs";
import { i as i18n, o as useTranslation } from "./react-DN1aXhBb.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as Skeleton } from "./skeleton-DiZLvPFt.mjs";
import { t as Badge } from "./badge-BkDxt5Of.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-Bj_w_qst.mjs";
import { n as AvatarFallback, r as AvatarImage, t as Avatar } from "./avatar-CNkpB1gL.mjs";
import { t as useIsMobile } from "./use-mobile-BHjt32rF.mjs";
import { n as publicFirstName } from "./displayName-Cn8PBXP8.mjs";
import { t as AffinityBadge } from "./AffinityBadge-Uvha1dsU.mjs";
import { t as useAffinityWithShadow } from "./useAffinityWithShadow-BPf54xfY.mjs";
import { t as useAlmaCulturalFact } from "./useAlmaCulturalFact-BC0ygLhc.mjs";
import { t as useAlmaUsageNudge } from "./useAlmaUsageNudge-DPXtEGBK.mjs";
import { t as EmptyState } from "./EmptyState-DUzx50N3.mjs";
import { t as useFavorites } from "./useFavorites-DD7ueJnU.mjs";
import { t as FavoriteButton } from "./FavoriteButton-BgfVcpeD.mjs";
import { t as useViewerSitterForAffinity } from "./useViewerSitterForAffinity-Bd7T3a9K.mjs";
import { t as readVisiblePets } from "./visiblePets-ChVBbUWq.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/Favorites-DICtDjOl.js
var import_jsx_runtime = require_jsx_runtime();
i18n.addResourceBundle("fr", "common", JSON.parse("{\"favorites_page\":{\"meta_title\":\"Mes favoris, Guardiens\",\"meta_description\":\"Retrouvez vos gardiens et annonces sauvegardés.\",\"title\":\"Mes favoris\",\"empty_title\":\"Aucun favori pour l'instant\",\"empty_description\":\"Parcourez les profils de gardiens ou les annonces et cliquez sur l'icône cœur pour les retrouver ici.\",\"explore_sitters\":\"Explorer les gardiens\",\"tab_sitters\":\"Gardiens\",\"tab_sits\":\"Annonces\",\"no_sitter_fav_title\":\"Vos gardiens favoris se rangent ici\",\"no_sitter_fav_desc\":\"Trouvez des gardiens de confiance et sauvegardez-les.\",\"search_sitter\":\"Chercher un gardien\",\"no_sit_fav_title\":\"Vos annonces favorites se rangent ici\",\"no_sit_fav_desc\":\"Sauvegardez des annonces pour les retrouver facilement.\",\"view_listings\":\"Voir les annonces\",\"member_fallback\":\"Membre\",\"listing_fallback\":\"Annonce de garde\"}}"), true, true);
/** Squelette de chargement pour la page Favoris.
*  Reflète la structure réelle (tabs sticky + liste de cartes)
*  pour éviter tout décalage de mise en page. */
var CardSkeleton = () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "flex items-center gap-3 p-3 border border-border rounded-xl min-h-[60px]",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-10 w-10 rounded-full shrink-0" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex-1 space-y-2 min-w-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-3.5 w-2/3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-3 w-1/3" })]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-8 w-8 rounded-full shrink-0" })
	]
});
var FavoritesSkeleton = ({ count = 4 }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: "space-y-3 animate-pulse",
	"aria-hidden": "true",
	children: Array.from({ length: count }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardSkeleton, {}, i))
});
var SitterCard = ({ sitter, fallbackLabel, viewerOwnerContext }) => {
	const firstName = publicFirstName(sitter.first_name) || fallbackLabel;
	const initials = firstName[0]?.toUpperCase() ?? "?";
	const { full: affinity, displayed: affinityDisplayed } = useAffinityWithShadow(viewerOwnerContext ?? null, sitter.sitter_profile ?? null, {
		context: "favorites",
		targetId: sitter.id,
		enabled: !!viewerOwnerContext && !!sitter.sitter_profile
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "flex items-center gap-3 px-3 py-3 min-h-[60px] rounded-xl border border-border bg-card hover:bg-accent/40 transition-colors",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: `/gardiens/${sitter.id}`,
				className: "shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-full",
				tabIndex: -1,
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Avatar, {
					className: "h-10 w-10",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
						src: sitter.avatar_url ?? void 0,
						alt: ""
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarFallback, {
						className: "bg-primary/10 text-primary text-sm font-medium",
						children: initials
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: `/gardiens/${sitter.id}`,
					className: "block text-sm font-medium text-foreground hover:text-primary transition-colors truncate leading-snug",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "capitalize",
						children: firstName
					})
				}), sitter.city && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground truncate mt-0.5",
					children: sitter.city
				})]
			}),
			affinity && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AffinityBadge, {
				result: affinity,
				size: "sm",
				className: "shrink-0",
				trackingContext: "favorites",
				trackingId: sitter.id,
				displayScore: affinity.sortScore
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FavoriteButton, {
				targetType: "sitter",
				targetId: sitter.id,
				size: "md",
				className: "shrink-0"
			})
		]
	});
};
var formatDate = (d, locale) => new Date(d).toLocaleDateString(locale, {
	day: "numeric",
	month: "short"
});
var SitCard = ({ sit, fallbackLabel, locale }) => {
	const { t } = useTranslation();
	const { sitter: viewerSitter } = useViewerSitterForAffinity();
	const ownerInput = sit.ownerAffinity ? {
		...sit.ownerAffinity,
		pets: sit.pets || [],
		accepts_sitter_pets: sit.accepts_sitter_pets ?? null,
		accepts_sitter_children: sit.accepts_sitter_children ?? null
	} : null;
	const { full } = useAffinityWithShadow(ownerInput, viewerSitter, {
		context: "favorites_sits",
		targetId: sit.id,
		enabled: !!ownerInput && !!viewerSitter
	});
	const dateLabel = sit.start_date && sit.end_date ? `${formatDate(sit.start_date, locale)} au ${formatDate(sit.end_date, locale)}` : sit.start_date ? `Dès le ${formatDate(sit.start_date, locale)}` : null;
	const isActive = sit.status === "open" || sit.status === "published";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "flex items-center gap-3 px-3 py-3 min-h-[60px] rounded-xl border border-border bg-card hover:bg-accent/40 transition-colors",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex-1 min-w-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: `/annonces/${sit.id}`,
				className: "block text-sm font-medium text-foreground hover:text-primary transition-colors line-clamp-1 leading-snug",
				children: sit.title ?? fallbackLabel
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 mt-0.5 flex-wrap",
				children: [
					dateLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs text-muted-foreground",
						children: dateLabel
					}),
					isActive && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						variant: "secondary",
						className: "text-[10px] h-4 px-1.5 py-0 leading-none",
						children: "Ouverte"
					}),
					full && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AffinityBadge, {
						result: full,
						size: "sm",
						trackingContext: "favorites_sits",
						trackingId: sit.id
					})
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FavoriteButton, {
			targetType: "sit",
			targetId: sit.id,
			size: "md",
			className: "shrink-0"
		})]
	});
};
var PageSkeleton = () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "max-w-xl mx-auto px-4 pt-5 pb-8 space-y-4",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b border-border",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex gap-2 py-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-[44px] w-32 rounded-lg bg-muted animate-pulse" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-[44px] w-32 rounded-lg bg-muted animate-pulse" })]
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FavoritesSkeleton, { count: 5 })]
});
var Favorites = () => {
	const lookPhone = useIsMobile() && isLookOn();
	const { t, i18n } = useTranslation();
	const { user, activeRole } = useAuth();
	const { data: favorites, isLoading: isLoadingFavorites } = useFavorites();
	useAlmaCulturalFact({
		surface: "favorites",
		context: { role: activeRole }
	});
	useAlmaUsageNudge({
		surface: "favorites",
		role: activeRole === "owner" ? "owner" : "sitter",
		state: "any"
	});
	const sitterIds = favorites?.filter((f) => f.target_type === "sitter").map((f) => f.target_id) ?? [];
	const sitIds = favorites?.filter((f) => f.target_type === "sit").map((f) => f.target_id) ?? [];
	const locale = i18n.language?.startsWith("en") ? "en-GB" : "fr-FR";
	const { data: sitters, isLoading: isLoadingSitters } = useQuery({
		queryKey: ["favorite-sitters", sitterIds],
		queryFn: async () => {
			if (!sitterIds.length) return [];
			const [{ data: profiles, error }, { data: sitterProfs }] = await Promise.all([supabase.from("public_profiles").select("id, first_name, avatar_url, city").in("id", sitterIds), supabase.from("sitter_profiles_affinity").select("user_id, experience_years, life_pace, lifestyle, availability_during, has_vehicle, has_license, languages, interests, work_during_sit, sensitivities, animal_types, sitter_type, travels_with_children, travels_with_own_animals, special_animal_skills, farm_animals_ok").in("user_id", sitterIds)]);
			if (error) throw error;
			const spMap = new Map((sitterProfs || []).map((s) => [s.user_id, s]));
			return (profiles ?? []).map((p) => ({
				...p,
				sitter_profile: spMap.get(p.id) || null
			}));
		},
		enabled: sitterIds.length > 0
	});
	const { data: viewerOwnerContext } = useQuery({
		queryKey: ["favorites-viewer-owner", user?.id],
		queryFn: async () => {
			if (!user) return null;
			const [{ data: owner }, { data: props }] = await Promise.all([supabase.from("owner_profiles").select("preferred_sitter_types, home_ambiance, languages, interests, life_pace, presence_expected").eq("user_id", user.id).maybeSingle(), supabase.from("properties").select("id, pets:pets(species, special_needs)").eq("user_id", user.id)]);
			if (!owner) return null;
			const pets = (props || []).flatMap((p) => p.pets || []);
			return {
				...owner,
				pets
			};
		},
		enabled: !!user && sitterIds.length > 0
	});
	const { data: sits, isLoading: isLoadingSits } = useQuery({
		queryKey: [
			"favorite-sits",
			sitIds,
			user?.id
		],
		queryFn: async () => {
			if (!sitIds.length) return [];
			const { data, error } = await supabase.from("sits").select("id, title, start_date, end_date, status, user_id, property_id, accepts_sitter_pets, accepts_sitter_children").in("id", sitIds);
			if (error) throw error;
			const rawRows = data ?? [];
			let acceptedSitIds = /* @__PURE__ */ new Set();
			if (user) {
				const { data: acceptedApps } = await supabase.from("applications").select("sit_id").eq("sitter_id", user.id).eq("status", "accepted").in("sit_id", sitIds);
				acceptedSitIds = new Set((acceptedApps ?? []).map((a) => a.sit_id));
			}
			const rows = rawRows.map((s) => {
				return s.status === "published" || !!user && s.user_id === user.id || acceptedSitIds.has(s.id) ? s : {
					...s,
					start_date: null,
					end_date: null
				};
			});
			const ownerIds = [...new Set(rows.map((s) => s.user_id).filter(Boolean))];
			const propertyIds = [...new Set(rows.map((s) => s.property_id).filter(Boolean))];
			const [{ data: owners }, { data: pets }] = await Promise.all([ownerIds.length > 0 ? supabase.from("public_owner_profiles").select("user_id, preferred_sitter_types, home_ambiance, languages, interests, life_pace, presence_expected").in("user_id", ownerIds) : Promise.resolve({ data: [] }), readVisiblePets(propertyIds, "property_id, species, special_needs").then((data) => ({ data }))]);
			const ownerBy = new Map((owners || []).map((o) => [o.user_id, o]));
			const petsByProp = /* @__PURE__ */ new Map();
			(pets || []).forEach((p) => {
				const arr = petsByProp.get(p.property_id) || [];
				arr.push({
					species: p.species,
					special_needs: p.special_needs
				});
				petsByProp.set(p.property_id, arr);
			});
			return rows.map((s) => ({
				...s,
				ownerAffinity: ownerBy.get(s.user_id) || null,
				pets: petsByProp.get(s.property_id) || []
			}));
		},
		enabled: sitIds.length > 0
	});
	if (isLoadingFavorites) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageSkeleton, {});
	const hasSitters = (sitters?.length ?? 0) > 0;
	const hasSits = (sits?.length ?? 0) > 0;
	const defaultTab = hasSitters ? "sitters" : "sits";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
		title: t("favorites_page.meta_title"),
		description: t("favorites_page.meta_description"),
		noindex: true,
		nofollow: true
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-xl mx-auto pb-10",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "px-4 pt-5 pb-3",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-xl font-heading font-bold text-foreground leading-tight",
				children: t("favorites_page.title")
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
			defaultValue: defaultTab,
			className: "w-full",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "sticky top-12 md:top-0 z-10 bg-background/95 backdrop-blur-sm border-b border-border px-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, {
						className: "w-full h-[44px] grid grid-cols-2 bg-transparent gap-1 p-0 border-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
							value: "sitters",
							className: "h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent text-sm font-medium gap-1.5",
							children: [t("favorites_page.tab_sitters"), hasSitters && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: "secondary",
								className: "text-[10px] h-4 px-1.5 py-0 leading-none",
								children: sitters.length
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
							value: "sits",
							className: "h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent text-sm font-medium gap-1.5",
							children: [t("favorites_page.tab_sits"), hasSits && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: "secondary",
								className: "text-[10px] h-4 px-1.5 py-0 leading-none",
								children: sits.length
							})]
						})]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "sitters",
					className: "mt-0 px-4 pt-4",
					children: isLoadingSitters ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FavoritesSkeleton, { count: 4 }) : !hasSitters ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
						illustration: "walkingDog",
						title: t("favorites_page.no_sitter_fav_title"),
						description: "Vous n'avez pas encore sauvegardé de gardien. Parcourez les profils et appuyez sur le cœur pour retrouver vos favoris ici.",
						actionLabel: t("favorites_page.search_sitter"),
						actionTo: "/search",
						look: lookPhone
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-2",
						children: sitters.map((sitter) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitterCard, {
							sitter,
							fallbackLabel: t("favorites_page.member_fallback"),
							viewerOwnerContext: viewerOwnerContext ?? null
						}, sitter.id))
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "sits",
					className: "mt-0 px-4 pt-4",
					children: isLoadingSits ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FavoritesSkeleton, { count: 4 }) : !hasSits ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
						illustration: "emptyCalendar",
						title: t("favorites_page.no_sit_fav_title"),
						description: "Vous n'avez pas encore sauvegardé d'annonce de garde. Explorez les annonces disponibles et ajoutez celles qui vous intéressent.",
						actionLabel: t("favorites_page.view_listings"),
						actionTo: "/sits",
						look: lookPhone
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-2",
						children: sits.map((sit) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitCard, {
							sit,
							fallbackLabel: t("favorites_page.listing_fallback"),
							locale
						}, sit.id))
					})
				})
			]
		})]
	})] });
};
//#endregion
export { Favorites as default };
