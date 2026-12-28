#!/usr/bin/env node
/**
 * Synchronise la tête du document par défaut (titre, description, OG, Twitter, <noscript>)
 * depuis la source unique de vérité : src/data/siteRoutes.ts (route "/" + DEFAULT_OG_IMAGE).
 *
 * Lot SSR (20/12/2026) : index.html a disparu avec le passage au rendu serveur. La tête par
 * défaut vit dans src/app/head-inline.ts (constantes lues par src/routes/__root.tsx) ; c'est ce
 * fichier que le script contrôle et réécrit. Le nom du script est gardé pour les appels existants.
 *
 * Modes :
 *   node scripts/sync-index-html.mjs            # écrit head-inline.ts si divergence
 *   node scripts/sync-index-html.mjs --check    # CI : exit 1 si divergence, aucune écriture
 *
 * Exécuté automatiquement au build (cf. package.json "build").
 */

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
// SYNC_INDEX_ROOT : copie de travail des tests, pour ne jamais toucher aux vrais fichiers pendant que d'autres les lisent.
const ROOT = process.env.SYNC_INDEX_ROOT ? resolve(process.env.SYNC_INDEX_ROOT) : resolve(__dirname, "..");
const INDEX_PATH = resolve(ROOT, "src/app/head-inline.ts");
const ROUTES_PATH = resolve(ROOT, "src/data/siteRoutes.ts");

const CHECK_ONLY = process.argv.includes("--check");

// ──────────────────────────────────────────────────────────────
// 0. Garde-fou : vocabulaire proscrit
// ──────────────────────────────────────────────────────────────
// Empêche la sync de réécrire des balises corrigées avec du contenu non
// conforme à la charte éditoriale (mémoires Core "Mot PROSCRIT" + "PROSCRIT
// régional"). Si un développeur réintroduit "AURA", "voisin" ou "votre région"
// dans siteRoutes.ts, le build casse AVANT que index.html ne soit pollué.
const FORBIDDEN_RULES = [
  { pattern: /\bAURA\b/, label: "AURA (acronyme régional proscrit)" },
  { pattern: /Auvergne-Rhône-Alpes/i, label: "« Auvergne-Rhône-Alpes » (proscrit régional)" },
  { pattern: /\bvoisin(?:e|s|age)?\b/i, label: "« voisin / voisinage » (mot proscrit)" },
  { pattern: /votre région/i, label: "« votre région » (proximité régionale interdite)" },
  { pattern: /\b9\s*€\s*\/\s*mois\b/i, label: "ancien tarif 9 €/mois (utiliser 6,99 €/mois)" },
  { pattern: /\bGratuit\b/, label: "« Gratuit » avec capitale (préférer « 0 € » en SEO)" },
];

function assertNoForbiddenVocabulary(truth) {
  const violations = [];
  const fields = {
    title: truth.title,
    "metaDescription (siteRoutes.ts route /)": truth.description,
  };
  for (const [field, value] of Object.entries(fields)) {
    for (const rule of FORBIDDEN_RULES) {
      if (rule.pattern.test(value)) {
        violations.push(`   ❌ Champ « ${field} » contient ${rule.label}`);
        violations.push(`      → "${value}"`);
      }
    }
  }
  if (violations.length > 0) {
    console.error("❌ GARDE-FOU SEO : vocabulaire proscrit détecté dans siteRoutes.ts.");
    console.error("   Le sync vers index.html est BLOQUÉ pour éviter d'écraser les");
    console.error("   balises conformes par du contenu interdit.\n");
    console.error(violations.join("\n"));
    console.error("\n   Corrigez src/data/siteRoutes.ts (route '/') puis relancez le build.");
    process.exit(3);
  }
}


// ──────────────────────────────────────────────────────────────
// 1. Extraire la vérité depuis siteRoutes.ts
// ──────────────────────────────────────────────────────────────

function extractStringLiteral(source, key) {
  const re = new RegExp(`${key}\\s*:\\s*(["'\`])((?:\\\\.|(?!\\1).)*)\\1`);
  const m = source.match(re);
  if (!m) return null;
  return m[2].replace(/\\'/g, "'").replace(/\\"/g, '"').replace(/\\`/g, "`");
}

function loadHomeTruth() {
  const src = readFileSync(ROUTES_PATH, "utf8");

  const siteUrlMatch = src.match(/export\s+const\s+SITE_URL\s*=\s*["']([^"']+)["']/);
  if (!siteUrlMatch) throw new Error("SITE_URL introuvable dans siteRoutes.ts");
  const siteUrl = siteUrlMatch[1];

  const defaultImgMatch = src.match(/DEFAULT_OG_IMAGE\s*=\s*`([^`]+)`/);
  const defaultImage = defaultImgMatch
    ? defaultImgMatch[1].replace(/\$\{SITE_URL\}/g, siteUrl)
    : null;

  const homeBlockMatch = src.match(/\{\s*path:\s*["']\/["'],[\s\S]*?\}/);
  if (!homeBlockMatch) throw new Error("Route '/' introuvable dans siteRoutes.ts");
  const block = homeBlockMatch[0];

  const title = extractStringLiteral(block, "title");
  const description = extractStringLiteral(block, "metaDescription");
  let image = extractStringLiteral(block, "ogImage");
  if (!image || image === "DEFAULT_OG_IMAGE") image = defaultImage;

  if (!title || !description || !image) {
    throw new Error(
      `Extraction incomplète : title=${title} desc=${description} image=${image}`,
    );
  }
  return { siteUrl, title, description, image };
}

function decodeStringLiteral(quote, raw) {
  if (quote === "`") return raw;
  return JSON.parse(`${quote}${raw}${quote}`);
}

function loadSiteDescriptionLong() {
  const src = readFileSync(ROUTES_PATH, "utf8");
  const m = src.match(/export\s+const\s+SITE_DESCRIPTION_LONG\s*=\s*(["'`])([\s\S]*?)\1;/);
  if (!m) throw new Error("SITE_DESCRIPTION_LONG introuvable dans siteRoutes.ts");
  return decodeStringLiteral(m[1], m[2]);
}

// ──────────────────────────────────────────────────────────────
// 2. Encodage HTML pour écriture sans casser le document
// ──────────────────────────────────────────────────────────────

function textEncode(s) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// ──────────────────────────────────────────────────────────────
// 3. Réécriture ciblée de src/app/head-inline.ts
// ──────────────────────────────────────────────────────────────

/** Lit `export const NOM = "…";` (chaîne JSON sur une ligne). */
function readConstant(source, name) {
  const m = source.match(new RegExp(`^export const ${name} = (".*");$`, "m"));
  return m ? JSON.parse(m[1]) : null;
}

/** Remplace la valeur d'une constante existante. On exige qu'elle existe déjà. */
function replaceConstant(source, name, value) {
  const re = new RegExp(`^(export const ${name} = )(".*")(;)$`, "m");
  if (!re.test(source)) return { html: source, replaced: false };
  return { html: source.replace(re, (_m, a, _b, c) => `${a}${JSON.stringify(value)}${c}`), replaced: true };
}

function replaceNoscriptHero(html, { title, description }) {
  // Titre en <p><strong>, jamais en <h1> (lot NOS1) : ce bloc est servi sur toutes
  // les pages, un <h1> y ferait un second titre partout.
  // Cible : (<p><strong>)titre(</strong></p> <p>)description(</p>)
  const re = /^(\s*<p><strong>)([\s\S]*?)(<\/strong><\/p>\s*<p>)([\s\S]*?)(<\/p>)/i;
  if (!re.test(html)) return { html, replaced: false };
  return {
    html: html.replace(re, `$1${textEncode(title)}$3${textEncode(description)}$5`),
    replaced: true,
  };
}

function replaceNoscriptDescription(html, descriptionLong) {
  const re = /(<\/nav>\s*<p>)([\s\S]*?)(<\/p>\s*)$/i;
  if (!re.test(html)) return { html, replaced: false };
  return {
    html: html.replace(re, `$1${textEncode(descriptionLong)}$3`),
    replaced: true,
  };
}

function replaceNoscript(source, truth) {
  const current = readConstant(source, "NOSCRIPT_HTML");
  if (current === null) return { html: source, replaced: false };
  const hero = replaceNoscriptHero(current, truth);
  const long = replaceNoscriptDescription(hero.html, truth.descriptionLong);
  if (!hero.replaced || !long.replaced) return { html: source, replaced: false };
  return replaceConstant(source, "NOSCRIPT_HTML", long.html);
}

// ──────────────────────────────────────────────────────────────
// 4. Orchestration
// ──────────────────────────────────────────────────────────────

function syncIndexHtml(html, truth) {
  // Les balises og:title, og:description, twitter:* de __root.tsx lisent ces mêmes constantes.
  const patches = [
    { kind: "SITE_TITLE", apply: (h) => replaceConstant(h, "SITE_TITLE", truth.title) },
    { kind: "SITE_DESCRIPTION", apply: (h) => replaceConstant(h, "SITE_DESCRIPTION", truth.description) },
    { kind: "OG_IMAGE", apply: (h) => replaceConstant(h, "OG_IMAGE", truth.image) },
    { kind: "noscript", apply: (h) => replaceNoscript(h, truth) },
  ];

  let current = html;
  const unreplaced = [];
  for (const p of patches) {
    const { html: next, replaced } = p.apply(current);
    if (!replaced) unreplaced.push(p.kind);
    current = next;
  }
  return { html: current, unreplaced };
}

function main() {
  const truth = { ...loadHomeTruth(), descriptionLong: loadSiteDescriptionLong() };
  assertNoForbiddenVocabulary(truth);
  const original = readFileSync(INDEX_PATH, "utf8");
  const { html: updated, unreplaced } = syncIndexHtml(original, truth);

  if (unreplaced.length > 0) {
    console.error("❌ Constantes introuvables dans src/app/head-inline.ts :", unreplaced.join(", "));
    console.error("   Impossible de synchroniser sans casser la tête du document.");
    process.exit(2);
  }

  const changed = updated !== original;

  if (CHECK_ONLY) {
    if (changed) {
      console.error("❌ src/app/head-inline.ts diverge de siteRoutes.ts (route /).");
      console.error('   Lancez `node scripts/sync-index-html.mjs` pour corriger.');
      process.exit(1);
    }
    console.log("✅ Tête du document synchronisée avec siteRoutes.ts.");
    return;
  }

  if (!changed) {
    console.log("✅ Tête du document déjà à jour, aucun changement.");
    return;
  }

  writeFileSync(INDEX_PATH, updated, "utf8");
  console.log("✅ Tête du document synchronisée depuis siteRoutes.ts :");
  console.log(`   • titre : ${truth.title}`);
  console.log(`   • description : ${truth.description}`);
  console.log(`   • image : ${truth.image}`);
  console.log(`   • noscript description : ${truth.descriptionLong}`);
}

main();
