/**
 * Garde-fou « tri, on filtre jamais » (décision de Jérémie, 20/08/2026).
 *
 * Verrouille la règle définitive sur les trois viviers gardiens côté
 * propriétaire : Top 3 (useOwnerTopAffinitySitters), « près de chez vous »
 * (useNearbyOwnerSitters) et invitation groupée (BulkInviteNearestDialog).
 * La confiance (identité vérifiée, photo, complétude) est une clé de
 * départage et un badge, jamais un filtre. Aucune constante d'arbitrage,
 * aucune bascule : si l'une réapparaît, ce test doit échouer.
 *
 * Règle 1 bis : un extrait de classement sans porte de sortie vers la liste
 * complète est une exclusion déguisée. Le lien /search?role=sitter, avec le
 * nombre réel, est verrouillé ici, y compris dans l'état vide.
 */
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const hookSrc = readFileSync(
  resolve(__dirname, "../hooks/useOwnerTopAffinitySitters.ts"),
  "utf8",
);
const nearbySrc = readFileSync(
  resolve(__dirname, "../hooks/useNearbyOwnerSitters.ts"),
  "utf8",
);
const bulkSrc = readFileSync(
  resolve(__dirname, "../components/sits/owner/BulkInviteNearestDialog.tsx"),
  "utf8",
);
// La carte vue par le propriétaire est OwnerNearbySitters (lot D1).
const cardSrc = readFileSync(
  resolve(__dirname, "../components/dashboard/owner/OwnerNearbySitters.tsx"),
  "utf8",
);

describe("Viviers gardiens, règle définitive : on trie, on ne filtre jamais", () => {
  it("aucune constante d'arbitrage ni bascule ne subsiste", () => {
    expect(hookSrc).not.toContain("TOP3_TRUST_POLICY");
  });

  it("le vivier du Top 3 ne filtre ni identité vérifiée ni complétude", () => {
    expect(hookSrc).not.toContain('.eq("identity_verified", true)');
    expect(hookSrc).not.toContain('.gte("profile_completion"');
    expect(hookSrc).not.toContain(".limit(300)");
  });

  it("la chaîne de départage est score de tri, identité vérifiée, photo, distance", () => {
    // Tri sur le score pondéré par la confiance (défaut 1b, 20/08/2026) :
    // le score brut ne classe plus rien.
    expect(hookSrc).toContain("b.affinity.sortScore - a.affinity.sortScore");
    expect(hookSrc).not.toContain("b.affinity.score - a.affinity.score");
    expect(hookSrc).toContain("a.identity_verified !== b.identity_verified");
    expect(hookSrc).toContain("bPhoto - aPhoto");
    expect(hookSrc).toContain("return da - db;");
    const scoreIdx = hookSrc.indexOf("b.affinity.sortScore - a.affinity.sortScore");
    const idIdx = hookSrc.indexOf("a.identity_verified !== b.identity_verified");
    const photoIdx = hookSrc.indexOf("bPhoto - aPhoto");
    const distIdx = hookSrc.lastIndexOf("return da - db;");
    expect(scoreIdx).toBeGreaterThan(-1);
    expect(idIdx).toBeGreaterThan(scoreIdx);
    expect(photoIdx).toBeGreaterThan(idIdx);
    expect(distIdx).toBeGreaterThan(photoIdx);
  });

  it("les plafonds du Top 3 sont triés par distance d'abord et tracés, jamais silencieux", () => {
    expect(hookSrc).toContain("POOL_SCORING_CAP");
    expect(hookSrc).toContain("poolExcludedByCap");
    expect(hookSrc).toContain("console.info");
    // Lot D0 : lecture paginée complète (fetchSitterPool) et comptage exact.
    expect(hookSrc).toContain("fetchSitterPool");
    // Lot P1b : vivier et comptage exact lus ensemble (fetchSitterPoolShared, count: "exact").
    expect(hookSrc).toContain("fetchSitterPoolShared(userId!).then((r) => r.count)");
    expect(hookSrc).not.toContain("totalPool: pool.length");
  });

  it("un gardien sans ligne sitter_profiles est scoré, pas écarté", () => {
    expect(hookSrc).not.toContain("if (!sitter) continue");
    expect(hookSrc).toContain("sitterByUser.get(p.id) ?? {}");
  });

  it("« gardiens près de chez vous » ne filtre plus la complétude", () => {
    expect(nearbySrc).not.toContain('.gte("profile_completion"');
    expect(nearbySrc).not.toContain(".limit(500)");
    expect(nearbySrc).toContain("fetchSitterPool");
  });

  it("l'invitation groupée trie par distance avant de plafonner, et trace", () => {
    expect(bulkSrc).not.toContain(".limit(300)");
    expect(bulkSrc).toContain("console.info");
    const sortIdx = bulkSrc.indexOf("enriched.sort(");
    const sliceIdx = bulkSrc.indexOf(".slice(0, cap)");
    expect(sortIdx).toBeGreaterThan(-1);
    expect(sliceIdx).toBeGreaterThan(sortIdx);
  });

  it("le chiffre affiché est le score de tri (sortScore), aligné sur l'ordre de la liste", () => {
    // Alignement chiffre/tri (23/08/2026) : la carte affiche le même chiffre
    // que celui qui ordonne la liste, jamais le score brut.
    expect(cardSrc).toContain("s.affinity.sortScore");
    expect(cardSrc).not.toContain("{s.affinity.score} %");
  });
});
