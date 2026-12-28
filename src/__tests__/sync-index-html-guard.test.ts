import { afterAll, describe, it, expect } from "vitest";
import { execSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

/**
 * Garde-fou anti-régression : vérifie que le sync index.html est bloqué
 * dès qu'un vocabulaire proscrit (AURA, voisin, votre région, 9 €/mois)
 * est introduit dans la source de vérité (src/data/siteRoutes.ts route /).
 *
 * La régression est simulée sur une copie : patcher le vrai fichier le vidait un
 * instant sous les yeux de llms-txt-coverage, lancé en parallèle (garde du build rouge le 24/12/2026).
 */
describe("sync-index-html — garde-fou SEO", () => {
  const ROOT = mkdtempSync(join(tmpdir(), "sync-index-"));
  for (const f of ["src/data/siteRoutes.ts", "src/app/head-inline.ts"]) {
    mkdirSync(resolve(ROOT, f, ".."), { recursive: true });
    cpSync(resolve(process.cwd(), f), resolve(ROOT, f));
  }
  afterAll(() => rmSync(ROOT, { recursive: true, force: true }));
  const env = { ...process.env, SYNC_INDEX_ROOT: ROOT };
  const ROUTES_PATH = resolve(ROOT, "src/data/siteRoutes.ts");
  const INDEX_PATH = resolve(ROOT, "src/app/head-inline.ts");
  const SCRIPT = resolve(process.cwd(), "scripts/sync-index-html.mjs");

  it("passe en --check quand siteRoutes.ts est conforme", () => {
    const out = execSync(`node ${SCRIPT} --check`, { encoding: "utf8", env });
    expect(out).toMatch(/synchronisée/);
  });

  it("contrôle la description principale de la tête du document", () => {
    const original = readFileSync(INDEX_PATH, "utf8");
    // Lot SSR (20/12/2026) : la tête par défaut vit dans src/app/head-inline.ts.
    const patched = original.replace(/^(export const SITE_DESCRIPTION = ").*(";)$/m, "$1Description incohérente$2");
    expect(patched).not.toBe(original);

    let exitCode = 0;
    try {
      writeFileSync(INDEX_PATH, patched, "utf8");
      execSync(`node ${SCRIPT} --check`, { encoding: "utf8", stdio: "pipe", env });
    } catch (err: any) {
      exitCode = err.status ?? 0;
    } finally {
      writeFileSync(INDEX_PATH, original, "utf8");
    }

    expect(exitCode, `Le contrôle aurait dû détecter la divergence, reçu ${exitCode}`).toBe(1);
  }, 30000);

  it("bloque (exit 3) si vocabulaire proscrit injecté dans la route /", () => {
    const original = readFileSync(ROUTES_PATH, "utf8");
    // Injecte « votre région » dans la metaDescription de la route "/".
    const patched = original.replace(
      /(\{\s*path:\s*["']\/["'],[\s\S]*?metaDescription:\s*")([^"]+)(")/,
      (_m, before, _desc, after) => `${before}Test régression votre région AURA${after}`,
    );
    expect(patched).not.toBe(original); // sanity : la regex a matché

    let exitCode = 0;
    let stderr = "";
    try {
      writeFileSync(ROUTES_PATH, patched, "utf8");
      execSync(`node ${SCRIPT} --check`, { encoding: "utf8", stdio: "pipe", env });
    } catch (err: any) {
      exitCode = err.status ?? 0;
      stderr = (err.stderr?.toString() || "") + (err.stdout?.toString() || "");
    } finally {
      writeFileSync(ROUTES_PATH, original, "utf8");
    }

    expect(exitCode, `Le garde-fou aurait dû bloquer (exit 3), reçu ${exitCode}`).toBe(3);
    expect(stderr).toMatch(/GARDE-FOU SEO/);
    expect(stderr).toMatch(/votre région|AURA/);
  }, 30000);
});
