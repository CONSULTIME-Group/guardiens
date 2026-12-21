import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { s as reportSsrPageMeta, t as getSsrStore } from "./sink-OAbZut0p.mjs";
import { a as useLocation$1 } from "./router-compat-DEGK96FF.mjs";
import { n as retireHeadNode, t as markHeadNodeOwned } from "./headDom-G1e2XmHs.mjs";
import { i as normalizePathname, n as buildAbsoluteUrl, r as normalizeCanonical } from "./seo-CbbSMBCV.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/PageMeta-DRTp4tER.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var BUFFER_LIMIT = 50;
var KEY = "__seoDebugLog__";
var getBuffer = () => {
	if (typeof window === "undefined") return [];
	const g = window;
	if (!g[KEY]) g[KEY] = [];
	return g[KEY];
};
var readHead = () => {
	if (typeof document === "undefined") return {};
	const get = (sel, attr = "content") => document.head.querySelector(sel)?.getAttribute(attr) ?? null;
	return {
		title: document.title,
		robots: get("meta[name=\"robots\"]"),
		canonical: get("link[rel=\"canonical\"]", "href"),
		description: get("meta[name=\"description\"]"),
		ogTitle: get("meta[property=\"og:title\"]"),
		ogUrl: get("meta[property=\"og:url\"]")
	};
};
var detectWarnings = (entry) => {
	const w = [];
	const { input, article, rendered } = entry;
	const expectedRobots = input.noindex ? "noindex, follow" : "index, follow";
	if (rendered.robots && rendered.robots !== expectedRobots) w.push(`robots mismatch: rendered "${rendered.robots}", expected "${expectedRobots}"`);
	if (input.canonical && rendered.canonical && !rendered.canonical.endsWith(stripTrailing(input.canonical))) {
		const normalizedInput = input.canonical.trim().replace(/\/+$/g, "");
		if (rendered.canonical !== normalizedInput) w.push(`canonical mismatch: rendered "${rendered.canonical}", input "${input.canonical}"`);
	}
	if (article) {
		if (article.canonical_url && article.canonical_url !== input.canonical) w.push(`article.canonical_url ("${article.canonical_url}") not forwarded to PageMeta (got "${input.canonical ?? "∅"}")`);
		if (article.noindex === true && input.noindex !== true) w.push(`article.noindex=true but PageMeta received noindex=${String(input.noindex)}`);
	}
	if (typeof document !== "undefined") {
		const robotsCount = document.head.querySelectorAll("meta[name=\"robots\"]").length;
		const canonicalCount = document.head.querySelectorAll("link[rel=\"canonical\"]").length;
		if (robotsCount > 1) w.push(`duplicate <meta name="robots"> (${robotsCount})`);
		if (canonicalCount > 1) w.push(`duplicate <link rel="canonical"> (${canonicalCount})`);
	}
	return w;
};
var stripTrailing = (s) => s.trim().replace(/\/+$/g, "");
var logSeoSnapshot = (partial) => {
	if (typeof window === "undefined") return;
	setTimeout(() => {
		const rendered = readHead();
		const base = {
			...partial,
			ts: (/* @__PURE__ */ new Date()).toISOString(),
			rendered
		};
		const entry = {
			...base,
			warnings: detectWarnings(base)
		};
		const buf = getBuffer();
		buf.unshift(entry);
		if (buf.length > BUFFER_LIMIT) buf.length = BUFFER_LIMIT;
		if (entry.warnings.length > 0 && !String(entry.path ?? "").startsWith("/admin")) console.warn(`[seo-debug] ${entry.path}`, entry.warnings, entry);
	}, 0);
};
/** Constantes du site sans dépendance (lot P2 : lisibles depuis l'entrée). */
var SITE_URL = "https://guardiens.fr";
var DEFAULT_OG_IMAGE = `${SITE_URL}/og-default.jpg`;
/** Image de partage de l'accueil (identique à staticRoutes["/"].ogImage, parité testée). */
var HOME_OG_IMAGE = DEFAULT_OG_IMAGE;
/**
* Images de partage des rubriques (1200 × 630, JPEG). URL identiques à
* staticRoutes[].ogImage (parité testée).
*/
var SECTION_OG_IMAGES = {
	projets: {
		url: `${SITE_URL}/og/og-projets.jpg`,
		alt: "Illustration aquarelle d'une maison en pierre et d'une caisse à outils"
	},
	entraide: {
		url: `${SITE_URL}/og/og-entraide.jpg`,
		alt: "Illustration aquarelle de deux mains qui se passent un pot de terre"
	},
	sorties: {
		url: `${SITE_URL}/og/og-sorties.jpg`,
		alt: "Illustration aquarelle de deux personnes qui jouent aux cartes à une table de café"
	},
	associations: {
		url: `${SITE_URL}/og/og-associations.jpg`,
		alt: "Illustration aquarelle d'un chien en laisse et d'un chat assis"
	}
};
/** Article de presse (Le Progrès, 06/09/2026), partagé par le pied de page et PressQuote. */
var PRESS_ARTICLE_URL = "https://c.leprogres.fr/economie/2026/09/06/apres-avoir-garde-234-animaux-et-37-maisons-ils-lancent-leur-plateforme-de-home-sitting";
var DEFAULT_IMAGE = DEFAULT_OG_IMAGE;
var SITE_NAME = "Guardiens";
var OG_LOCALE = "fr_FR";
var HTML_LANG = "fr";
var getListingOgImageFromPath = (pathname) => {
	const match = pathname.match(/^\/annonces\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\/?$/i);
	if (!match) return null;
	return `https://erhccyqevdyevpyctsjj.supabase.co/functions/v1/og-sit?id=${match[1]}&v=cover-only-20260522`;
};
var PageMeta = ({ title, description, path, image = DEFAULT_IMAGE, imageAlt, type = "website", publishedAt, author, noindex = false, canonical, nofollow = false, jsonLd, ready, extraMeta, statusCode, prerenderHeader, noCanonical = false }) => {
	const location = useLocation$1();
	const currentPath = normalizePathname(path || location.pathname);
	const currentUrl = buildAbsoluteUrl(currentPath);
	const canonicalUrl = normalizeCanonical(canonical) ?? currentUrl;
	const metaDescription = description.trim();
	const resolvedImage = image === DEFAULT_IMAGE ? getListingOgImageFromPath(currentPath) ?? image : image;
	const resolvedImageAlt = imageAlt ?? (resolvedImage === DEFAULT_IMAGE ? "Un golden retriever assis dans un jardin fleuri devant une maison en pierre, au soleil couchant" : null);
	const fullTitle = `${title.replace(/\s*\|\s*Guardiens\s*$/i, "").replace(/\s*,\s*Guardiens\s*$/i, "").replace(/\s*·\s*Guardiens\s*$/i, "")} | ${SITE_NAME}`;
	const isPreviewHost = typeof window !== "undefined" && /\.lovable\.app$/i.test(window.location.hostname);
	if (typeof window === "undefined") {
		const ssrPreview = getSsrStore()?.previewHost === true;
		reportSsrPageMeta({
			path: currentPath,
			title: fullTitle,
			description: metaDescription,
			robots: ssrPreview || nofollow ? "noindex, nofollow" : noindex ? "noindex, follow" : "index, follow",
			canonical: noCanonical ? null : canonicalUrl,
			ogUrl: currentUrl,
			image: resolvedImage,
			imageAlt: resolvedImageAlt,
			type,
			publishedAt: type === "article" && publishedAt ? publishedAt : null,
			author: type === "article" && author ? author : null,
			extraMeta: extraMeta ?? [],
			jsonLd: [jsonLd || []].flat(),
			statusCode: typeof statusCode === "number" ? statusCode : null,
			header: prerenderHeader ?? null
		});
	}
	const jsonLdKey = jsonLd ? JSON.stringify(jsonLd) : "";
	const extraMetaKey = extraMeta ? JSON.stringify(extraMeta) : "";
	(0, import_react.useEffect)(() => {
		window.prerenderReady = false;
		if (ready === false) window.prerenderMetaPending = true;
		const upsertMetaTag = ({ attr, key, content }) => {
			document.head.querySelectorAll(`meta[${attr}="${key}"]`).forEach((node) => retireHeadNode(node));
			const meta = document.createElement("meta");
			meta.setAttribute(attr, key);
			meta.setAttribute("content", content);
			meta.setAttribute("data-page-meta", "true");
			markHeadNodeOwned(meta);
			document.head.appendChild(meta);
		};
		const removeMetaTag = ({ attr, key }) => {
			document.head.querySelectorAll(`meta[${attr}="${key}"]`).forEach((node) => retireHeadNode(node));
		};
		const upsertCanonical = (href) => {
			document.head.querySelectorAll("link[rel=\"canonical\"]").forEach((node) => retireHeadNode(node));
			const link = document.createElement("link");
			link.setAttribute("rel", "canonical");
			link.setAttribute("href", href);
			link.setAttribute("data-page-meta", "true");
			markHeadNodeOwned(link);
			document.head.appendChild(link);
		};
		const upsertJsonLd = (blocks) => {
			document.head.querySelectorAll("script[type=\"application/ld+json\"][data-page-meta=\"true\"]").forEach((node) => retireHeadNode(node));
			const canon = (text) => {
				try {
					return JSON.stringify(JSON.parse(text));
				} catch {
					return text;
				}
			};
			const known = new Set(blocks.map((block) => JSON.stringify(block)));
			(window.__GUARDIENS_SSR__?.head?.meta?.jsonLd ?? []).forEach((block) => known.add(JSON.stringify(block)));
			document.head.querySelectorAll("script[type=\"application/ld+json\"]:not([data-dom-owned])").forEach((node) => {
				if (known.has(canon(node.textContent ?? ""))) retireHeadNode(node);
			});
			blocks.forEach((block) => {
				const script = document.createElement("script");
				script.setAttribute("type", "application/ld+json");
				script.setAttribute("data-page-meta", "true");
				markHeadNodeOwned(script);
				script.textContent = JSON.stringify(block);
				document.head.appendChild(script);
			});
		};
		document.title = fullTitle;
		document.documentElement.setAttribute("lang", HTML_LANG);
		upsertMetaTag({
			attr: "name",
			key: "robots",
			content: isPreviewHost ? "noindex, nofollow" : nofollow ? "noindex, nofollow" : noindex ? "noindex, follow" : "index, follow"
		});
		if (isPreviewHost) upsertMetaTag({
			attr: "name",
			key: "googlebot",
			content: "noindex, nofollow"
		});
		else removeMetaTag({
			attr: "name",
			key: "googlebot"
		});
		upsertMetaTag({
			attr: "name",
			key: "description",
			content: metaDescription
		});
		if (noCanonical) document.head.querySelectorAll("link[rel=\"canonical\"]").forEach((node) => retireHeadNode(node));
		else upsertCanonical(canonicalUrl);
		if (typeof statusCode === "number") upsertMetaTag({
			attr: "name",
			key: "prerender-status-code",
			content: String(statusCode)
		});
		else removeMetaTag({
			attr: "name",
			key: "prerender-status-code"
		});
		if (prerenderHeader) upsertMetaTag({
			attr: "name",
			key: "prerender-header",
			content: prerenderHeader
		});
		else removeMetaTag({
			attr: "name",
			key: "prerender-header"
		});
		upsertMetaTag({
			attr: "property",
			key: "og:title",
			content: fullTitle
		});
		upsertMetaTag({
			attr: "property",
			key: "og:description",
			content: metaDescription
		});
		upsertMetaTag({
			attr: "property",
			key: "og:url",
			content: currentUrl
		});
		upsertMetaTag({
			attr: "property",
			key: "og:image",
			content: resolvedImage
		});
		upsertMetaTag({
			attr: "property",
			key: "og:image:secure_url",
			content: resolvedImage
		});
		upsertMetaTag({
			attr: "property",
			key: "og:type",
			content: type
		});
		upsertMetaTag({
			attr: "property",
			key: "og:site_name",
			content: SITE_NAME
		});
		upsertMetaTag({
			attr: "property",
			key: "og:locale",
			content: OG_LOCALE
		});
		upsertMetaTag({
			attr: "name",
			key: "twitter:card",
			content: "summary_large_image"
		});
		upsertMetaTag({
			attr: "name",
			key: "twitter:title",
			content: fullTitle
		});
		upsertMetaTag({
			attr: "name",
			key: "twitter:description",
			content: metaDescription
		});
		upsertMetaTag({
			attr: "name",
			key: "twitter:image",
			content: resolvedImage
		});
		if (resolvedImageAlt) {
			upsertMetaTag({
				attr: "property",
				key: "og:image:alt",
				content: resolvedImageAlt
			});
			upsertMetaTag({
				attr: "name",
				key: "twitter:image:alt",
				content: resolvedImageAlt
			});
		} else {
			removeMetaTag({
				attr: "property",
				key: "og:image:alt"
			});
			removeMetaTag({
				attr: "name",
				key: "twitter:image:alt"
			});
		}
		(extraMeta ?? []).forEach((m) => upsertMetaTag(m));
		if (type === "article" && publishedAt) upsertMetaTag({
			attr: "property",
			key: "article:published_time",
			content: publishedAt
		});
		else removeMetaTag({
			attr: "property",
			key: "article:published_time"
		});
		if (type === "article" && author) upsertMetaTag({
			attr: "property",
			key: "article:author",
			content: author
		});
		else removeMetaTag({
			attr: "property",
			key: "article:author"
		});
		upsertJsonLd([jsonLd || []].flat());
		logSeoSnapshot({
			path: currentPath,
			source: "PageMeta",
			input: {
				title: fullTitle,
				description: metaDescription,
				canonical: canonical ?? null,
				noindex: noindex || nofollow,
				type
			}
		});
		if (ready !== false) {
			window.prerenderMetaPending = false;
			window.prerenderReady = true;
		}
	}, [
		author,
		canonical,
		isPreviewHost,
		canonicalUrl,
		currentPath,
		currentUrl,
		extraMetaKey,
		fullTitle,
		jsonLdKey,
		metaDescription,
		noindex,
		nofollow,
		noCanonical,
		statusCode,
		prerenderHeader,
		publishedAt,
		ready,
		resolvedImage,
		resolvedImageAlt,
		type
	]);
	return null;
};
//#endregion
export { logSeoSnapshot as a, SECTION_OG_IMAGES as i, PRESS_ARTICLE_URL as n, PageMeta as r, HOME_OG_IMAGE as t };
