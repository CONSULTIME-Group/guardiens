/**
 * Garde-fou anti-divergence — interdit toute redéclaration locale des
 * propriétés de fondu des illustrations EmptyState. La SOURCE UNIQUE est
 * `.illustration-blend` (et son wrapper `.illustration-wrapper`) dans
 * `src/styles.css`. Si un futur composant tente de réimplémenter
 * `mask-image`, `mix-blend-mode`, ou un fondu basé sur `hsl(var(--background))`,
 * ce test échoue avec un message qui pointe le fichier fautif.
 *
 * Pourquoi c'est important : la classe `.illustration-blend` est
 * AGNOSTIQUE au token de fond (`--background`, `--card`, `--popover`,
 * `--muted`). Toute redéclaration locale risque de coder en dur un
 * token qui ne correspondra pas au conteneur réel, ce qui fait
 * réapparaître le halo crème — exactement le bug qu'on a passé du
 * temps à éliminer.
 */
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

// process.cwd() = racine projet sous Vitest.
const ROOT = process.cwd();
const SRC = join(ROOT, "src");

/** Fichiers EXEMPTÉS — ce sont les SEULS endroits autorisés à parler
 *  de mask-image / mix-blend-mode / .illustration-blend pour les
 *  illustrations EmptyState. */
const ALLOWED = new Set([
  "src/styles.css",
  "src/components/shared/EmptyState.tsx",
  "src/components/shared/empty-state-fallbacks.tsx",
  "src/pages/TestEmptyStates.tsx",
  // Tests autorisés à mentionner ces noms à des fins de vérification.
  "src/components/shared/__tests__/empty-state-style-isolation.test.ts",
  "tests/visual/empty-state-halo.spec.ts",
  // Usages volontaires hors EmptyState (illustrations dédiées, fondus locaux).
  "src/components/onboarding/OnboardingModal.tsx",
  "src/components/auth/AuthIllustrationPanel.tsx",
  "src/pages/Sits.tsx",
  // Usages volontaires hors EmptyState, validés le 17/08/2026 :
  // MissionCard.tsx : mix-blend-multiply teinte le dégradé des photos de mission.
  "src/components/missions/connected/MissionCard.tsx",
  // SearchOwner.tsx / SearchSitter.tsx : sm:[mask-image:none] DÉSACTIVE sur
  // desktop le fondu de scroll des pilules (le masque vit dans index.css).
  "src/components/search/SearchOwner.tsx",
  "src/components/search/SearchSitter.tsx",
  // Illustrations éditoriales de la landing, fondu local volontaire sur
  // l'image elle-même (pas un EmptyState, aucun token de fond codé en dur).
  "src/components/landing/FinalCtaSection.tsx",
  "src/components/landing/PretexteSection.tsx",
  // Lot HOME11 (13/12/2026) : lavis d'aquarelle entre les scènes du hero de
  // l'accueil (masque sur la photo elle-même, aucun token de fond).
  "src/components/landing/HeroScenes.tsx",
  // Lettrage décoratif de marge : fondu vertical local sur le texte lui-même,
  // aucun token de fond codé en dur, hors périmètre EmptyState.

]);

function walk(dir: string, acc: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    if (entry === "node_modules" || entry.startsWith(".")) continue;
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) walk(full, acc);
    else if (/\.(tsx?|css)$/.test(entry)) acc.push(full);
  }
  return acc;
}

const FORBIDDEN_PATTERNS: { pattern: RegExp; message: string }[] = [
  {
    pattern: /illustration-blend\s*\{/,
    message:
      "Redéfinition locale de `.illustration-blend`. Source unique : src/index.css.",
  },
  {
    pattern: /(mix-blend-(mode|multiply|screen|overlay))/,
    message:
      "`mix-blend-mode` détecté hors fichier autorisé. Si c'est pour une illustration EmptyState, utilisez la classe `.illustration-blend`.",
  },
  {
    pattern: /(WebkitMaskImage|webkitMaskImage|-webkit-mask-image|mask-image)\s*[:=]/,
    message:
      "`mask-image` détecté hors fichier autorisé. Si c'est pour une illustration EmptyState, utilisez la classe `.illustration-blend`.",
  },
  {
    pattern: /radial-gradient\([^)]*var\(--background\)/,
    message:
      "Fondu radial codant `hsl(var(--background))` en dur. Les illustrations EmptyState DOIVENT rester agnostiques au token de fond — utilisez `.illustration-blend` qui repose sur un masque transparent.",
  },
];

describe("EmptyState style isolation", () => {
  const files = walk(SRC);

  /**
   * Contenus lus UNE fois ici (phase de collecte, hors testTimeout).
   * Avant, chaque `it` de pattern relisait tout `src/` (~1500 fichiers
   * par pattern, ×4 patterns + 2 lectures d'index.css) : sous la charge
   * I/O du run complet, un test dépassait le délai de 5 s et mourrait
   * sur « Test timed out in 5000ms » (constaté le 17/08/2026).
   */
  const CONTENTS = new Map(files.map((f) => [f, readFileSync(f, "utf8")] as const));


  for (const { pattern, message } of FORBIDDEN_PATTERNS) {
    it(`no forbidden pattern: ${pattern}`, () => {
      const violations: string[] = [];
      for (const file of files) {
        const rel = relative(ROOT, file).replace(/\\/g, "/");
        if (ALLOWED.has(rel)) continue;
        const content = CONTENTS.get(file)!;
        if (pattern.test(content)) {
          // Récupère la 1re ligne fautive pour le message d'erreur.
          const line = content
            .split("\n")
            .findIndex((l) => pattern.test(l));
          violations.push(`${rel}:${line + 1}`);
        }
      }
      expect(
        violations,
        `${message}\nFichiers fautifs :\n${violations.join("\n")}`,
      ).toEqual([]);
    });
  }

  it(".illustration-blend exists exactly once in index.css (base rule)", () => {
    const css = CONTENTS.get(join(SRC, "styles.css"))!;
    // Compte UNIQUEMENT la règle de base : début de ligne + indentation +
    // .illustration-blend non précédée d'un autre sélecteur (ex: .dark).
    const matches = css.match(/^\s*\.illustration-blend\s*\{/gm) ?? [];
    expect(matches.length, "Une seule définition de base attendue").toBe(1);
  });

  it(".illustration-wrapper exists in index.css (defensive bg-transparent)", () => {
    const css = CONTENTS.get(join(SRC, "styles.css"))!;
    expect(css).toMatch(/\.illustration-wrapper\s*\{/);
    expect(css).toMatch(/\.illustration-wrapper[\s\S]{0,200}background:\s*transparent/);
  });
});
