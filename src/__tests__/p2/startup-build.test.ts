/**
 * Lot P2 « Démarrage rapide » : verrous sur le build de production.
 *
 * Lot SSR (20/12/2026) : le build produit `.output` (serveur + fichiers navigateur), sans
 * index.html. Ce que chaque page fait charger au navigateur est écrit dans le manifeste du
 * serveur (`_tanstack-start-manifest*.mjs`, liste `preloads` de la racine). Le test lit ce
 * manifeste : P2_BUILD_DIR pointe sur `.output`, sinon le build est lancé sur place.
 *
 * Plafonds : ce sont les valeurs constatées le 20/12/2026 sur la branche, avec une petite marge.
 * Elles sont plus lourdes que l'ancien build (entrée sous 300 Ko, 14 préchargements) : le test
 * empêche d'alourdir encore, il ne dit pas que ce poids est bon. À resserrer lot par lot.
 */
import { describe, it, expect, beforeAll } from "vitest";
import { execSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { MISSIONS_CITIES } from "@/data/missionsCityContent";
import { MISSIONS_CITY_INDEX } from "@/data/missionsCityIndex";
import * as siteRoutes from "@/data/siteRoutes";
import * as siteConstants from "@/data/siteConstants";

const ROOT_PRELOAD_MAX_FILES = 32;
const ROOT_PRELOAD_MAX_BYTES = 880 * 1024;
const ENTRY_MAX_BYTES = 390 * 1024;

// Le build peut se trouver dans .output (build local, publicDir `public`) ou dans dist (build de
// publication de Lovable, LOVABLE_SANDBOX : `dist/server` et `dist/client`). Constat du 20/12/2026 :
// la garde cherchait seulement .output, relançait un build dans l'environnement de Lovable et
// bloquait la publication.
let dir = "";
let clientDir = "";
let rootPreloads: string[] = [];
let rootCode = "";
let allCode = "";

const manifestFile = (d: string) =>
  existsSync(join(d, "server")) ? readdirSync(join(d, "server")).find((n) => n.startsWith("_tanstack-start-manifest")) : undefined;
const clientOf = (d: string) => ["public", "client"].map((n) => join(d, n)).find((c) => existsSync(join(c, "assets")));
const findBuild = () =>
  [process.env.P2_BUILD_DIR, "dist", ".output"]
    .filter((d): d is string => Boolean(d))
    .map((d) => resolve(d))
    .find((d) => manifestFile(d) && clientOf(d));
// Chemin d'un fichier du manifeste dans le dossier navigateur, quel que soit le préfixe d'adresse.
const fileOf = (p: string) => {
  const direct = join(clientDir, p);
  return existsSync(direct) ? direct : join(clientDir, "assets", basename(p));
};
const size = (p: string) => statSync(fileOf(p)).size;
let entryFile = "";

beforeAll(() => {
  let found = findBuild();
  if (!found) {
    execSync("npx vite build --logLevel error", {
      stdio: "ignore",
      timeout: 290_000,
      // Vitest pose NODE_ENV=test : sans cette ligne, vite build garde le code de
      // développement (outils de diagnostic, entrée gonflée) et le test mesure un faux build.
      env: { ...process.env, NODE_ENV: "production" },
    });
    found = findBuild();
  }
  if (!found) throw new Error("Build introuvable : ni dist ni .output ne contiennent server/_tanstack-start-manifest et des fichiers navigateur.");
  dir = found;
  clientDir = clientOf(dir)!;
  const manifest = readFileSync(join(dir, "server", manifestFile(dir)!), "utf8");
  // Première liste `preloads` du manifeste : celle de la racine, chargée par toutes les pages.
  // Le manifeste est écrit en clair (build local) ou minifié (publication Lovable,
  // LOVABLE_SERVER_MINIFY : liste en une chaîne entre accents graves). On lit donc les chemins
  // .js entre « preloads: » et la fin du bloc de la racine, quelle que soit la ponctuation.
  const rootBlock = manifest.slice(manifest.indexOf("__root__"));
  const afterPreloads = rootBlock.slice(rootBlock.indexOf("preloads:") + "preloads:".length);
  const ends = [afterPreloads.indexOf("scripts:"), afterPreloads.indexOf("}")].filter((i) => i >= 0);
  const list = afterPreloads.slice(0, ends.length ? Math.min(...ends) : 0);
  rootPreloads = [...list.matchAll(/\/[^\s"'`,[\]]+?\.js/g)].map((m) => m[0]);
  // L'entrée est le script module de la racine (son nom varie selon l'environnement de build).
  entryFile =
    rootBlock.match(/scripts:\s*\[[^\]]*?src:\s*["'`]([^"'`]+\.js)/)?.[1] ??
    rootPreloads.find((p) => /\/index-[^/]+\.js$/.test(p)) ??
    "";
  rootCode = rootPreloads.map((p) => readFileSync(fileOf(p), "utf8")).join("\n");
  const assets = join(clientDir, "assets");
  allCode = readdirSync(assets).filter((f) => f.endsWith(".js")).map((f) => readFileSync(join(assets, f), "utf8")).join("\n");
}, 300_000);

describe("P2, build de production", () => {
  it("la racine déclare ses fichiers de démarrage", () => {
    expect(rootPreloads.length).toBeGreaterThan(0);
    expect(entryFile, "script module de la racine introuvable dans le manifeste").not.toBe("");
  });

  it("fichier d'entrée sous le plafond constaté", () => {
    const entry = entryFile;
    expect(size(entry), `entrée ${entry} à ${size(entry)} octets`).toBeLessThanOrEqual(ENTRY_MAX_BYTES);
  });

  it("démarrage : nombre et poids des fichiers chargés par toutes les pages", () => {
    const total = rootPreloads.reduce((a, p) => a + size(p), 0);
    expect(rootPreloads.length).toBeLessThanOrEqual(ROOT_PRELOAD_MAX_FILES);
    expect(total, `démarrage à ${total} octets`).toBeLessThanOrEqual(ROOT_PRELOAD_MAX_BYTES);
  });

  it("aucun module admin, éditeur, graphique ou carte au démarrage", () => {
    for (const marker of ["recharts", "leaflet", "Admin", "ArticleEditor", "lottie", "tiptap", "Chart", "heic2any", "html2canvas"]) {
      expect(rootPreloads.filter((p) => p.includes(marker)), marker).toEqual([]);
    }
    for (const marker of ["recharts-wrapper", "leaflet-container", "maplibregl", "lottie-web"]) {
      expect(rootCode.includes(marker), marker).toBe(false);
    }
    // Le contenu des villes n'est pas dans les fichiers de démarrage.
    expect(rootCode.includes("Pourquoi cela compte à Lyon")).toBe(false);
  });

  it("lot perf 8 : le dictionnaire complet n'est pas chargé au démarrage", () => {
    expect(rootPreloads.filter((p) => /\/common-[^/]+\.js$/.test(p))).toEqual([]);
  });

  it("bandeau de diagnostic et outil de débogage OAuth absents", () => {
    expect(allCode.includes("Restart preview")).toBe(false);
    expect(allCode.includes("preview-restart-button")).toBe(false);
    expect(allCode.includes("__oauthLog")).toBe(false);
  });
});

describe("P2, index léger des villes entraide", () => {
  it("identique au contenu complet (slugs, ordre, noms)", () => {
    expect(MISSIONS_CITY_INDEX.map((c) => [c.slug, c.cityName])).toEqual(
      Object.values(MISSIONS_CITIES).map((c) => [c.slug, c.cityName]),
    );
  });
});

describe("P2, constantes du site", () => {
  it("siteConstants identique à siteRoutes", () => {
    expect(siteConstants.SITE_URL).toBe(siteRoutes.SITE_URL);
    expect(siteConstants.DEFAULT_OG_IMAGE).toBe(siteRoutes.DEFAULT_OG_IMAGE);
  });
});
