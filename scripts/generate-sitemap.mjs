/**
 * Generates a static public/sitemap.xml at build time.
 * INCREMENTAL: caches per-source updated_at in .sitemap-cache.json
 * Re-fetches only sources whose head changed since last build.
 * Force full rebuild: SITEMAP_FORCE=1 node scripts/generate-sitemap.mjs
 *
 * Source unique de vérité pour les routes statiques : src/data/siteRoutes.ts
 * (staticRoutes + SITE_URL). Ne PAS redéclarer ces valeurs ici.
 *
 * Dernière régénération forcée : 2026-09-06 (sortie de noindex de 20 pages villes)
 */
import { createClient } from "@supabase/supabase-js";
import { createSitemapDocument } from "../supabase/functions/sitemap/live.js";
import { collectSitemapData } from "../supabase/functions/_shared/sitemap-data.js";
import { communityTotals, llmsTotalsLine, LLMS_TOTALS_LINE_RE } from "../supabase/functions/_shared/community-totals.js";
import { SITTER_PROFILES_IN_SEARCH } from "../supabase/functions/_shared/sitterProfileIndexability.js";
import { entraideCitiesLlmsBlock, LLMS_ENTRAIDE_CITIES_RE } from "../supabase/functions/_shared/entraideCityIndexability.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { fetchOrCache as sharedFetchOrCache, normalizeCache, emptyCache } from "./lib/sitemapCache.mjs";
import { probeCompositeKey, fetchAllPages, supabasePage, readStaticRoutes, readStaticCitySlugs } from "./lib/sitemapCore.mjs";



const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CACHE_PATH = path.resolve(__dirname, "../.sitemap-cache.json");
const FORCE = process.env.SITEMAP_FORCE === "1";

// ─── Source de vérité : src/data/siteRoutes.ts ───────────────────────
// Lecture par l'arbre syntaxique TypeScript (scripts/lib/sitemapCore.mjs).
function loadStaticRoutes() {
  const filePath = path.resolve(__dirname, "../src/data/siteRoutes.ts");
  return readStaticRoutes(fs.readFileSync(filePath, "utf-8"));
}

const { siteUrl: SITE_URL, routes: STATIC_ROUTES } = loadStaticRoutes();

// Filtrage automatique : on ne garde que les routes marquées indexables.
// Pas de SITEMAP_EXCLUDE en doublon, la décision est prise dans siteRoutes.ts
// via le flag `index`. Toute incohérence est impossible par construction.
const staticPages = STATIC_ROUTES.filter((r) => r.indexable);

// Villes "statiques" (src/data/cities.ts) : pages riches garanties, toujours servies.
// Ne jamais ajouter un slug sans page réelle : toute entrée doit être servie par
// CityPage (CITIES) ou exister en seo_city_pages, sinon elle part en 404.
const cityLandingPages = readStaticCitySlugs(fs.readFileSync(path.resolve(__dirname, "../src/data/cities.ts"), "utf-8"));

// Lot SIT1 : date du dernier changement visible des pages dont le texte vit
// dans le code (gabarit des pages villes, page guide).
const contentDates = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../src/data/pageContentDates.json"), "utf-8"));

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || "https://erhccyqevdyevpyctsjj.supabase.co";
const SUPABASE_KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVyaGNjeXFldmR5ZXZweWN0c2pqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ0MjMzMzQsImV4cCI6MjA4OTk5OTMzNH0.ltBQtcouoqd5tuv_wQXb92x5Q5YYa9mkEQvZUx0wLTY";

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

/** Lecture paginée intégrale d'une source publique (voir sitemapCore). */
async function readAll(source, table, columns, key, build) {
  try {
    return await fetchAllPages({ source, key, page: supabasePage(supabase, table, columns, key, build) });
  } catch (error) {
    // Lot DATA1 : un visiteur ne lit plus la liste des membres à côté du site. Les fiches retenues viennent
    // alors du plan du site en ligne, écrit par la fonction `sitemap` avec la même règle.
    if (!String(error?.message).includes("se lit sur guardiens.fr") || !(table in LIVE_ROWS)) throw error;
    return LIVE_ROWS[table](await liveSitterIds());
  }
}

let liveIds = null;
async function liveSitterIds() {
  if (liveIds) return liveIds;
  // Lot FIC1 : aucune fiche gardien au plan du site, la liste vide est voulue.
  if (!SITTER_PROFILES_IN_SEARCH) return (liveIds = []);
  const res = await fetch(`${SUPABASE_URL}/functions/v1/sitemap`, { signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`plan du site en ligne illisible (${res.status})`);
  liveIds = [...new Set([...(await res.text()).matchAll(/\/gardiens\/([0-9a-f-]{36})</g)].map((m) => m[1]))];
  if (liveIds.length === 0) throw new Error("plan du site en ligne sans fiche gardien");
  return liveIds;
}
const LIVE_ROWS = {
  // Fiches déjà retenues par la règle commune : un texte assez long et une identité vérifiée la passent de nouveau.
  public_profiles: (ids) => ids.map((id) => ({ id, bio: "fiche retenue ".repeat(8), identity_verified: true, role: "sitter" })),
  public_sitter_profiles: () => [],
};

function loadCache() {
  if (FORCE) return emptyCache();
  try {
    return normalizeCache(JSON.parse(fs.readFileSync(CACHE_PATH, "utf-8")));
  } catch {
    return emptyCache();
  }
}

function writeAtomic(target, content) {
  const tmp = `${target}.tmp-${process.pid}`;
  fs.writeFileSync(tmp, content, "utf-8");
  fs.renameSync(tmp, target);
}

function saveCache(cache) {
  writeAtomic(CACHE_PATH, JSON.stringify(cache, null, 2));
}

/** Clé composite date|nombre, null si l'une des deux sondes échoue (sitemapCore). */
function maxUpdatedAtWithCount(table, column, filter = null) {
  return probeCompositeKey(supabase, table, column, filter);
}

// Source de vérité unique du cache : scripts/lib/sitemapCache.mjs.
function fetchOrCache(key, cache, headProbe, fetcher, builder) {
  return sharedFetchOrCache(key, cache, headProbe, fetcher, builder, FORCE);
}


async function main() {
  // Référence d'heure unique capturée au début du build (bornage des dates futures).
  const buildNow = new Date();
  const today = buildNow;
  const cache = loadCache();

  const collections = await collectSitemapData({ readAll, fetchOrCache, maxUpdatedAtWithCount, cache, today });
  const { associations, entraideCities } = collections;

  const routeConfig = { version: 1, siteUrl: SITE_URL, staticPages, cityLandingPages, contentDates };
  const { xml, entries, locs } = createSitemapDocument(routeConfig, collections, today);

  // llms.txt : compteurs calculés depuis le sitemap, préparés AVANT toute écriture.
  // Lot SEO1 (19/10/2026) : le sitemap ne garde que les départements qui ont
  // au moins une ville publiée (departmentsWithPublishedCity, sitemap-data.js),
  // « départements couverts » compte donc ces seuls départements (70 au
  // 19/10/2026, 30 pages à zéro ville en noindex).
  const cityCount = locs.filter((l) => /^\/house-sitting\/[^/]+$/.test(l)).length;
  const deptCount = locs.filter((l) => /^\/departement\/[^/]+$/.test(l)).length;
  const llmsPath = path.resolve(__dirname, "../public/llms.txt");
  let llms = null;
  if (fs.existsSync(llmsPath)) {
    llms = fs.readFileSync(llmsPath, "utf-8")
      .replace(
        /^(- \[House-sitting par ville\]\(\/house-sitting\): .*?)\d+ villes couvertes\.$/m,
        `$1${cityCount} villes couvertes.`,
      )
      .replace(
        /^(- \[House-sitting par département\]\(\/departement\): .*?)\d+ départements couverts\.$/m,
        `$1${deptCount} départements couverts.`,
      );
    // Lot CPT1 : compteurs cumulés, mêmes chiffres que l'accueil. Lecture en
    // échec : la ligne existante reste telle quelle, le build continue.
    try {
      const { data: statsRows, error: statsErr } = await supabase.rpc("get_public_stats");
      const statsRow = Array.isArray(statsRows) ? statsRows[0] : statsRows;
      if (!statsErr && statsRow && LLMS_TOTALS_LINE_RE.test(llms)) {
        llms = llms.replace(LLMS_TOTALS_LINE_RE, llmsTotalsLine(communityTotals(statsRow), buildNow));
      }
    } catch (e) {
      console.warn("   llms.txt: compteurs non rafraîchis", e?.message ?? e);
    }
    const assocLines = associations
      .map(a => `- [${a._name}](${a.loc}) : ${a._summary}, ${a._city} (${a._dept}).`)
      .join("\n");
    const assocBlock = `<!-- associations:start -->\n## Associations à soutenir\n\n${assocLines}\n<!-- associations:end -->`;
    llms = /<!-- associations:start -->[\s\S]*?<!-- associations:end -->/.test(llms)
      ? llms.replace(/<!-- associations:start -->[\s\S]*?<!-- associations:end -->/, assocBlock)
      : `${llms.trimEnd()}\n\n${assocBlock}\n`;
    // Lot SEO-E : seules les pages villes d'entraide indexables (règle
    // entraideCityIndexability.js, la même que le sitemap) figurent ici.
    if (LLMS_ENTRAIDE_CITIES_RE.test(llms)) {
      const citySlugs = new Set(entraideCities.map((e) => e.loc.split("/").pop()));
      llms = llms.replace(LLMS_ENTRAIDE_CITIES_RE, entraideCitiesLlmsBlock(citySlugs));
    }
  }

  // Écritures seulement ici, toutes les lectures ayant réussi.
  const outPath = path.resolve(__dirname, "../public/sitemap.xml");
  writeAtomic(outPath, xml);
  writeAtomic(path.resolve(__dirname, "../public/sitemap-routes.json"), JSON.stringify(routeConfig));
  if (llms != null) {
    writeAtomic(llmsPath, llms);
    console.log(`   llms.txt: ${cityCount} villes, ${deptCount} départements, ${associations.length} associations, ${entraideCities.length} villes d'entraide`);
  }
  saveCache(cache);

  console.log(`\n✅ Sitemap generated: ${entries.length} URLs → ${outPath}`);
  console.log(`   Cache: ${CACHE_PATH}${FORCE ? " (forced)" : ""}`);
}

main().catch((err) => {
  // Échec de lecture ou de validation : levé avant toute écriture, aucun
  // fichier remplacé. Échec d'écriture : chaque fichier est remplacé de façon
  // atomique, mais l'ensemble n'est pas transactionnel (un fichier déjà
  // renommé reste en place).
  console.error("❌ Sitemap generation failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
