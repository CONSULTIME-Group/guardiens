import { dedupeEntries, normalizeLastmod, renderSitemapXml, validateSitemapXml } from "../_shared/sitemap-core.js";
import { isEntraideCityPath } from "../_shared/entraideCityIndexability.js";

export const ROUTES_ORIGIN = "https://guardiens.lovable.app/sitemap-routes.json";
const SITE = "https://guardiens.fr";

export function validateRoutesConfig(config) {
  if (config?.version !== 1 || config.siteUrl !== SITE || !Array.isArray(config.staticPages) || !Array.isArray(config.cityLandingPages)) {
    throw new Error("Invalid sitemap route inventory");
  }
  if (!config.staticPages.some(p => p.loc === "/") || !config.cityLandingPages.length) throw new Error("Incomplete sitemap route inventory");
  for (const page of config.staticPages) {
    if (page.indexable !== true || !/^\/(?:[a-zA-Z0-9_-]+\/?)*$/.test(page.loc) || !/^(daily|weekly|monthly|yearly)$/.test(page.changefreq) || !/^(0(?:\.\d+)?|1(?:\.0+)?)$/.test(page.priority)) {
      throw new Error("Invalid static sitemap route");
    }
  }
  for (const slug of config.cityLandingPages) if (!/^[a-z0-9-]+$/.test(slug)) throw new Error("Invalid static city slug");
  // Lot SIT1 : dates de contenu portées par le code (facultatives, un
  // inventaire plus ancien reste valable).
  const dates = config.contentDates;
  if (dates !== undefined) {
    const isDay = value => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
    if (!dates || typeof dates !== "object" || !dates.pages || typeof dates.pages !== "object" || (dates.cityTemplate !== undefined && !isDay(dates.cityTemplate)) || !Object.values(dates.pages).every(isDay)
      || (dates.guides !== undefined && (!dates.guides || typeof dates.guides !== "object" || !Object.values(dates.guides).every(isDay)))) {
      throw new Error("Invalid content dates");
    }
  }
  return config;
}

export function createSitemapDocument(config, collections, today = new Date()) {
  validateRoutesConfig(config);
  // Lot SEO-E : les pages villes d'entraide viennent seulement de la source
  // entraideCities (règle des 90 jours), jamais de l'inventaire statique.
  // Hub /projets : au sitemap seulement quand la page est indexable, même règle
  // que projetsHubSeo (au moins un projet ouvert éligible). Sans projet, la page
  // porte noindex et ne doit pas être envoyée à Google.
  const projetsIndexable = Array.isArray(collections.projetMissions) && collections.projetMissions.length > 0;
  // Lot SIT1 : une page change aussi quand son gabarit change. Date annoncée :
  // la plus récente entre le texte en base et le gabarit. normalizeLastmod
  // écarte une date future.
  const pageDate = loc => normalizeLastmod(config.contentDates?.pages[loc], today);
  const cityTemplateDate = normalizeLastmod(config.contentDates?.cityTemplate, today);
  // Lot GSIT1 : guides de ville dont le texte vit dans le code (guideOverrides).
  const guideDate = loc => normalizeLastmod(config.contentDates?.guides?.[loc.slice("/guides/".length)], today);
  const latest = (a, b) => (!a || (b && b > a) ? b : a);
  const raw = config.staticPages
    .filter(page => !isEntraideCityPath(page.loc))
    .filter(page => page.loc !== "/projets" || projetsIndexable)
    .map(page => ({ loc: page.loc, lastmod: pageDate(page.loc), changefreq: page.changefreq, priority: page.priority }));
  for (const slug of config.cityLandingPages) raw.push({ loc: `/house-sitting/${slug}`, lastmod: cityTemplateDate, changefreq: "weekly", priority: "0.9" });
  for (const key of ["articles", "seoCity", "guides", "depts", "breeds", "profiles", "sits", "entraideMissions", "projetMissions", "associations", "entraideCities", "walks", "perrons"]) {
    // Lots CLE5b2b et PER2 : balades et pages de sorties sont facultatives (vues lues en douceur).
    const list = key === "walks" || key === "perrons" ? (collections[key] ?? []) : collections[key];
    if (!Array.isArray(list)) throw new Error(`Missing sitemap source: ${key}`);
    for (const entry of list) {
      if (!/^\/(?:[a-zA-Z0-9_-]+\/?)*$/.test(entry.loc)) throw new Error(`Invalid sitemap path: ${key}`);
      const rowDate = normalizeLastmod(entry.lastmod, today);
      const lastmod = key === "seoCity" ? latest(rowDate, cityTemplateDate) : key === "guides" ? latest(rowDate, guideDate(entry.loc)) : rowDate;
      raw.push({ loc: entry.loc, lastmod, changefreq: entry.changefreq, priority: entry.priority });
    }
  }
  const { entries, dupes } = dedupeEntries(raw);
  if (entries.length > 50_000) throw new Error("Sitemap requires an index: URL limit reached");
  const xml = renderSitemapXml(config.siteUrl, entries);
  if (new TextEncoder().encode(xml).byteLength > 50 * 1024 * 1024) throw new Error("Sitemap size limit reached");
  const locs = validateSitemapXml(xml, config.siteUrl, today).map(loc => loc.slice(config.siteUrl.length));
  return { xml, entries, locs, dupes };
}

// Une instance partage les lectures concurrentes. Un resultat expire ne masque
// jamais une panne ou une source partielle. Les modifications arrivent sous 60 s.
export function createLiveSitemapHandler({ generate, now = Date.now, ttlMs = 60_000 }) {
  let cached = null;
  let inFlight = null;
  return async function handler(req) {
    if (req.method !== "GET" && req.method !== "HEAD") return new Response("Method not allowed", { status: 405, headers: { Allow: "GET, HEAD" } });
    try {
      if (!cached || now() - cached.at >= ttlMs) {
        if (!inFlight) {
          inFlight = Promise.resolve().then(generate).then(xml => {
            validateSitemapXml(xml, SITE, new Date(now()));
            cached = { xml, at: now() };
          }).finally(() => { inFlight = null; });
        }
        await inFlight;
      }
      return new Response(req.method === "HEAD" ? null : cached.xml, { status: 200, headers: {
        "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "no-store",
        "X-Sitemap-Generated-At": new Date(cached.at).toISOString(), "Access-Control-Allow-Origin": "*",
      } });
    } catch (error) {
      console.error("[sitemap] generation failed", error instanceof Error ? error.message : "unknown error");
      return new Response(req.method === "HEAD" ? null : "Sitemap temporarily unavailable", { status: 503, headers: {
        "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "Retry-After": "60",
      } });
    }
  };
}
