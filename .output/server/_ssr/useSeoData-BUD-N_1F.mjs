import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Minus } from "../_libs/lucide-react115.mjs";
import { t as TrendingDown } from "../_libs/lucide-react119.mjs";
import { t as TrendingUp } from "../_libs/lucide-react155.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { t as Badge } from "./badge-BkDxt5Of.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useSeoData-BUD-N_1F.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var MetricCard = ({ title, icon, value, subtitle, change, invertChange, isNew }) => {
	const getChangeDisplay = () => {
		if (isNew) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
			variant: "secondary",
			className: "text-[10px] px-1.5 py-0",
			children: "Nouveau"
		});
		if (change === void 0 || change === null || isNaN(change)) return null;
		const isPositive = invertChange ? change < 0 : change > 0;
		const isNeutral = Math.abs(change) < .5;
		const formatted = `${change > 0 ? "+" : ""}${change.toFixed(1)}%`;
		if (isNeutral) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "flex items-center gap-1 text-xs text-muted-foreground",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, { className: "h-3 w-3" }),
				" ",
				formatted
			]
		});
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: `flex items-center gap-1 text-xs font-medium ${isPositive ? "text-success" : "text-destructive"}`,
			children: [isPositive ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "h-3 w-3" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingDown, { className: "h-3 w-3" }), formatted]
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
		className: "pb-2",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
			className: "text-sm font-medium text-muted-foreground flex items-center gap-2",
			children: [
				icon,
				" ",
				title
			]
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-3xl font-bold text-foreground",
		children: value
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-2 mt-1",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted-foreground",
			children: subtitle
		}), getChangeDisplay()]
	})] })] });
};
/**
* Lot A10 : définitions uniques des chiffres de l'onglet Trafic.
*/
/** Slug d'article depuis une URL Google (articles publiés sous /actualites/, ancien chemin /articles/). */
function articleSlugFromUrl(url) {
	return pagePath(url).replace(/^\/(articles|actualites)\//, "");
}
/**
* Lot SEO-A : chemin d'une page Google sans domaine, sans ancre (#prix) ni
* paramètre (?lang=en), sans barre finale. Search Console compte séparément
* les liens d'ancre et les anciennes variantes ?lang= (redirigées depuis) :
* on les regroupe sur la page réelle.
*/
function pagePath(url) {
	let path = url;
	try {
		path = new URL(url).pathname;
	} catch {
		path = url.replace(/^https?:\/\/[^/]+/, "").replace(/[#?].*$/, "");
	}
	if (path.length > 1) path = path.replace(/\/$/, "");
	return path || "/";
}
/** Lot SEO-A : clics et impressions par chemin réel (ancres et paramètres regroupés). */
function aggregatePages(pages) {
	const out = /* @__PURE__ */ new Map();
	for (const p of pages) {
		const key = pagePath(p.page);
		const cur = out.get(key) ?? {
			clicks: 0,
			impressions: 0
		};
		cur.clicks += p.clicks ?? 0;
		cur.impressions += p.impressions;
		out.set(key, cur);
	}
	return out;
}
/**
* Lot SEO-A : statut d'un article publié tel que Google le voit, avec les
* mêmes règles que le sitemap : redirection en base (table redirects),
* noindex, ou canonique qui pointe vers une autre adresse. Seuls les articles
* « indexable » ont vocation à apparaître dans Google.
*/
function articleIndexStatus(a, redirectedSlugs) {
	if (redirectedSlugs.has(a.slug)) return "redirige";
	if (a.noindex === true) return "noindex";
	const canon = (a.canonical_url ?? "").trim();
	if (canon && pagePath(canon) !== `/actualites/${a.slug}`) return "canonique_ailleurs";
	return "indexable";
}
/** Articles publiés depuis plus de 7 jours, jamais affichés par Google, sur la liste complète des pages. */
function articlesWithoutImpressions(published, pages, now = /* @__PURE__ */ new Date()) {
	const sevenDaysAgo = new Date(now);
	sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
	const seen = new Set(pages.filter((p) => p.impressions > 0).map((p) => articleSlugFromUrl(p.page)));
	return published.filter((a) => a.published_at && new Date(a.published_at) < sevenDaysAgo && !seen.has(a.slug)).sort((a, b) => (b.published_at ?? "").localeCompare(a.published_at ?? ""));
}
/** Pages Google au format commun, liste complète si disponible, sinon top renvoyé par l'ancien cache. */
function pagesFromSeo(gsc) {
	if (!gsc) return [];
	if (gsc.allPages) return gsc.allPages;
	return (gsc.topPages ?? []).map((p) => ({
		page: p.keys?.[0] ?? "",
		impressions: p.impressions
	}));
}
/** Durée lisible : « 2 min 05 s ». */
function formatDurationFr(seconds) {
	const total = Math.max(0, Math.round(seconds));
	const m = Math.floor(total / 60);
	const s = total % 60;
	return `${m} min ${s < 10 ? "0" : ""}${s} s`;
}
/** Nombre de jours inclusifs entre deux dates AAAA-MM-JJ. */
function daysInclusive(start, end) {
	const d = (Date.parse(`${end}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / 864e5;
	return Math.round(d) + 1;
}
function periodLabel(start, end, fallback = "Période") {
	if (!start || !end) return fallback;
	const n = daysInclusive(start, end);
	const f = (x) => (/* @__PURE__ */ new Date(`${x}T00:00:00Z`)).toLocaleDateString("fr-FR", {
		timeZone: "UTC",
		day: "numeric",
		month: "short"
	});
	return `${n} jours (${f(start)} au ${f(end)})`;
}
/** Sessions du seul canal Organic Search. null si le canal est absent de la réponse. */
function organicSessions(channels) {
	if (!channels) return null;
	const row = channels.find((c) => c.channel === "Organic Search");
	return row ? row.sessions : 0;
}
var fmtInt = (n) => n.toLocaleString("fr-FR");
/** Positions connues (Search Console ne les renvoie que pour les 25 premières pages en cache). */
function positionsFromTopPages(rows) {
	const out = /* @__PURE__ */ new Map();
	for (const r of rows ?? []) {
		const key = pagePath(r.keys?.[0] ?? "");
		if (!out.has(key)) out.set(key, {
			position: r.position,
			ctr: r.ctr
		});
	}
	return out;
}
/**
* Lot SEO-A : actions prioritaires sur les articles indexables, une seule par
* article, triées par impressions. « loin » : position connue au-delà de 20 ;
* « titre » : Google montre l'article mais on clique peu, le titre et la
* description sont le levier. Les articles sans impression ont leur propre bloc.
*/
function priorityActions(articles, totals, positions, limit = 8) {
	const out = [];
	for (const a of articles) {
		if (a.status !== "indexable") continue;
		const path = `/actualites/${a.slug}`;
		const t = totals.get(path);
		if (!t || t.impressions < 100) continue;
		const ctr = t.clicks / t.impressions;
		if (ctr >= .01) continue;
		const position = positions.get(path)?.position ?? null;
		out.push({
			article: a,
			kind: position !== null && position > 20 ? "loin" : "titre",
			impressions: t.impressions,
			clicks: t.clicks,
			ctr,
			position
		});
	}
	return out.sort((x, y) => y.impressions - x.impressions).slice(0, limit);
}
/** Lot SEO-A : dix articles les plus cliqués, sur la liste complète des pages Google. */
function topArticles(articles, totals, positions, limit = 10) {
	const rows = [];
	for (const a of articles) {
		const path = `/actualites/${a.slug}`;
		const t = totals.get(path);
		if (!t || t.impressions === 0) continue;
		rows.push({
			article: a,
			clicks: t.clicks,
			impressions: t.impressions,
			ctr: t.clicks / t.impressions,
			position: positions.get(path)?.position ?? null
		});
	}
	return rows.sort((x, y) => y.clicks - x.clicks || y.impressions - x.impressions).slice(0, limit);
}
/** Lot SEO-A : répartition des articles publiés par statut Google. */
function countByStatus(articles) {
	const out = {
		indexable: 0,
		redirige: 0,
		noindex: 0,
		canonique_ailleurs: 0
	};
	for (const a of articles) out[a.status]++;
	return out;
}
var useSeoData = () => {
	const [data, setData] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [error, setError] = (0, import_react.useState)(null);
	const lastFetch = (0, import_react.useRef)(0);
	const fetchData = (0, import_react.useCallback)(async (forceRefresh = false) => {
		if (!forceRefresh && Date.now() - lastFetch.current < 6e5 && data) return;
		setLoading(true);
		setError(null);
		try {
			const url = forceRefresh ? "fetch-seo-data?refresh=true" : "fetch-seo-data";
			const { data: result, error: fnError } = await supabase.functions.invoke(url);
			if (fnError) throw new Error(fnError.message);
			if (result?.error && !result?.gsc) throw new Error(result.error);
			setData(result);
			lastFetch.current = Date.now();
		} catch (err) {
			setError(err.message || "Erreur lors du chargement des données SEO");
		} finally {
			setLoading(false);
		}
	}, [data]);
	(0, import_react.useEffect)(() => {
		fetchData();
	}, []);
	const refresh = () => fetchData(true);
	return {
		data,
		loading,
		error,
		refresh
	};
};
//#endregion
export { countByStatus as a, organicSessions as c, periodLabel as d, positionsFromTopPages as f, useSeoData as h, articlesWithoutImpressions as i, pagePath as l, topArticles as m, aggregatePages as n, fmtInt as o, priorityActions as p, articleIndexStatus as r, formatDurationFr as s, MetricCard as t, pagesFromSeo as u };
