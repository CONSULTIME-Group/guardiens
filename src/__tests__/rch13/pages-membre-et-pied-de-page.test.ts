/**
 * Lot RCH13 (13/12/2026) : identité stable du profil de session, lectures
 * parallèles de la fiche d'annonce membre, pied de page sous la ligne de
 * flottaison des pages publiques.
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { sameProfile, stableProfile } from "@/lib/profileIdentity";
import { legacyAppSource } from "@/test/legacyAppSource";

const read = (f: string) => readFileSync(f, "utf8");

describe("RCH13 profil de session", () => {
  it("un profil relu à l'identique garde le même objet", () => {
    const prev = { id: "u1", firstName: "Elisa", role: "both" };
    const next = { id: "u1", firstName: "Elisa", role: "both" };
    expect(stableProfile(prev, next)).toBe(prev);
  });
  it("un profil modifié remplace l'ancien", () => {
    const prev = { id: "u1", firstName: "Elisa" };
    const next = { id: "u1", firstName: "Elisa M." };
    expect(stableProfile(prev, next)).toBe(next);
    expect(stableProfile(null, next)).toBe(next);
    expect(sameProfile(prev, null)).toBe(false);
  });
  it("AuthContext passe par stableProfile avant setUser", () => {
    const src = read("src/contexts/AuthContext.tsx");
    expect(src).toContain("const profile = stableProfile(userRef.current, mapProfile(data, supabaseUser.email));");
  });
});

describe("RCH13 fiche d'annonce membre", () => {
  const src = read("src/pages/SitDetail.tsx");
  it("deux vagues de lectures parallèles après l'annonce", () => {
    const waves = src.match(/await Promise\.all\(\[/g) ?? [];
    expect(waves.length).toBeGreaterThanOrEqual(2);
    expect(src).toContain('supabase.rpc("get_sit_application_counts", { p_sit_id: sitId })');
    expect(src).not.toMatch(/const \{ data: countRows \} = await supabase\.rpc/);
    expect(src).not.toMatch(/const \{ data: fullPets \} = await supabase/);
  });
});

describe("RCH13 pied de page des pages publiques", () => {
  it("le contenu occupe au moins la hauteur de l'écran", () => {
    expect(legacyAppSource()).toContain('<main id="main-content" className="flex-1 min-w-0 min-h-[100dvh]">{children}</main>');
    expect(read("src/pages/PublicListings.tsx")).toContain('className="flex-1 min-w-0 min-h-[100dvh]" role="main"');
  });
});
