import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { o as useNavigate$1, s as useParams$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { t as SITE_URL } from "./seo-CbbSMBCV.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as lazyWithRetry } from "./lazyWithRetry-B5uZHtWX.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as PageBreadcrumb } from "./PageBreadcrumb-C5YFlIe1.mjs";
import { t as displayName } from "./socialProofDisplay-jP91_lb6.mjs";
import { E as thankWalk, M as walkSummarySentence, N as walkTags, T as shareWalkPath, h as fetchCityWalks, k as walkErrorMessage, v as fetchPublicWalk } from "./walks-BlicACT3.mjs";
import { r as WalkCard } from "./GuideWalksBlock-D2OW2kKm.mjs";
import NotFound from "./NotFound-aIkpHi4m.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/WalkDetail-DC_Ducz2.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot CLE5b2a (09/12/2026, maquette « Fiche balade publique », GO de
* Jérémie) : /guides/:slug/balades/:walkSlug.
*
* Départ sur fond Plan IGN, repères, photos, texte du membre, phrase des faits
* écrite en texte (lecteurs et moteurs), balisage Place, « Merci pour la
* balade », balades voisines et invitation à partager. Indexée seulement au-delà
* de 300 signes et une photo (get_public_walk.indexable), sinon noindex.
*/
var WalkStartMap = lazyWithRetry(() => import("./WalkStartMap-DbkiUwg3.mjs"), "WalkStartMap");
function WalkDetail() {
	const { slug = "", walkSlug = "" } = useParams$1();
	const { user } = useAuth();
	const navigate = useNavigate$1();
	const [thanks, setThanks] = (0, import_react.useState)(null);
	const [thanked, setThanked] = (0, import_react.useState)(false);
	const [sending, setSending] = (0, import_react.useState)(false);
	const { data: walk, isLoading } = useQuery({
		queryKey: [
			"public-walk",
			slug,
			walkSlug,
			user?.id ?? "visitor"
		],
		staleTime: 6e4,
		queryFn: () => fetchPublicWalk(slug, walkSlug)
	});
	const { data: around } = useQuery({
		queryKey: ["city-walks", slug],
		enabled: !!walk,
		staleTime: 3e5,
		queryFn: () => fetchCityWalks(slug, 4)
	});
	if (isLoading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "p-6 text-muted-foreground",
		children: "Chargement…"
	});
	if (!walk) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotFound, {});
	const count = thanks ?? walk.thanks;
	const isThanked = thanked || walk.thanked;
	const tags = walkTags(walk);
	const summary = walkSummarySentence(walk);
	const guideCity = walk.guide_city ?? walk.city;
	const path = `/guides/${walk.guide_slug}/balades/${walk.slug}`;
	const others = (around?.walks ?? []).filter((w) => w.slug !== walk.slug).slice(0, 3);
	const description = `${walk.name} : ${tags.join(", ")}. ${walk.body}`.slice(0, 155);
	const placeLd = {
		"@context": "https://schema.org",
		"@type": "Place",
		name: walk.name,
		description: summary,
		url: `${SITE_URL}${path}`,
		address: {
			"@type": "PostalAddress",
			addressLocality: walk.city,
			addressCountry: "FR"
		},
		geo: {
			"@type": "GeoCoordinates",
			latitude: walk.start_lat,
			longitude: walk.start_lng
		},
		...walk.photos[0] ? { image: walk.photos[0] } : {},
		...walk.reviewed_at ? { dateModified: walk.reviewed_at.slice(0, 10) } : {}
	};
	const thank = async () => {
		if (!user) {
			navigate(`/login?redirect=${encodeURIComponent(path)}`);
			return;
		}
		setSending(true);
		try {
			const n = await thankWalk(walk.id);
			setThanks(n);
			setThanked(true);
			try {
				trackEvent("walk_thanked", { metadata: { guide: walk.guide_slug } });
			} catch {}
		} catch (e) {
			toast.error(walkErrorMessage(e));
		} finally {
			setSending(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
		title: `${walk.name}, balade avec son chien à ${walk.city}`,
		description,
		path,
		image: walk.photos[0],
		noindex: !walk.indexable,
		jsonLd: placeLd
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background",
		"data-testid": "walk-detail",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageBreadcrumb, { items: [
			{
				label: "Guides",
				href: "/guides"
			},
			{
				label: `${guideCity} avec son chien`,
				href: `/guides/${walk.guide_slug}`
			},
			{ label: walk.name }
		] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
			className: "mx-auto max-w-3xl space-y-6 px-4 pb-14 pt-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-heading text-[30px] font-semibold leading-tight text-foreground md:text-[38px]",
						children: walk.name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "flex flex-wrap gap-2",
						"aria-label": "Repères",
						children: [tags.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "rounded-full bg-primary/10 px-3 py-1 text-[13.5px] text-primary",
							children: t
						}, t)), walk.from_sit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "rounded-full bg-[#F6EFE6] px-3 py-1 text-[13.5px] text-[#8A5D3B]",
							children: "Testée pendant une garde"
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
					fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-[260px] rounded-xl bg-muted" }),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WalkStartMap, {
						center: [walk.start_lat, walk.start_lng],
						point: [walk.start_lat, walk.start_lng],
						height: 260,
						label: walk.start_label
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "-mt-3 text-sm text-muted-foreground",
					children: ["Fond Plan IGN · départ : ", walk.start_label]
				}),
				walk.photos.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: `grid gap-2 ${walk.photos.length > 1 ? "grid-cols-2 md:grid-cols-3" : ""}`,
					children: walk.photos.map((src, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src,
						alt: `${walk.name}, photo ${i + 1} du parcours`,
						loading: i === 0 ? "eager" : "lazy",
						className: "aspect-[4/3] w-full rounded-xl object-cover"
					}, src))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-heading text-xl font-semibold",
							children: "La balade"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "whitespace-pre-line text-[16px] leading-relaxed text-foreground",
							children: walk.body
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[15px] leading-relaxed text-muted-foreground",
							"data-testid": "walk-summary",
							children: summary
						}),
						walk.leash !== "liberte" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "En forêt, du 15 avril au 30 juin, laisse obligatoire hors des allées."
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-foreground",
						children: [walk.author_first_name ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: ["Partagée par ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: displayName(walk.author_first_name) })] }) : "Partagée par un membre", walk.kind === "chien" ? `, propriétaire à ${walk.city}` : ""]
					}), !walk.own && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "button",
						variant: isThanked ? "outline" : "default",
						className: "min-h-11",
						onClick: thank,
						disabled: sending || isThanked,
						"data-testid": "walk-thank",
						children: [isThanked ? "Merci envoyé" : "Merci pour la balade", count > 0 ? ` · ${count}` : ""]
					})]
				}),
				others.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "font-heading text-xl font-semibold",
					children: ["Autour de ", guideCity]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
					children: others.map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WalkCard, { w }, w.slug))
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-2xl bg-[#F6EFE6] p-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-heading text-lg font-semibold",
							children: "Vous connaissez un beau chemin ?"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-[15px] text-foreground",
							children: "Partagez-le avec les membres du coin. Guardiens est gratuit."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 flex flex-wrap gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								className: "min-h-11",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: shareWalkPath({ guide: walk.guide_slug }),
									children: "Partager une balade"
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								variant: "outline",
								className: "min-h-11",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: `/guides/${walk.guide_slug}`,
									children: ["Le guide de ", guideCity]
								})
							})]
						})
					]
				})
			]
		})]
	})] });
}
//#endregion
export { WalkDetail as default };
