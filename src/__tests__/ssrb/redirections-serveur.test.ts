/** Lot SSR (20/12/2026) : redirections rendues par le serveur, coquilles hors index. */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { sameSiteTarget } from "@/server";

const base = new URL("https://guardiens.lovable.app/gardes");

describe("redirection du meme site", () => {
  it("chemin relatif ou absolu du site, parametres gardes", () => {
    expect(sameSiteTarget("/annonces", base)).toBe("/annonces");
    expect(sameSiteTarget("/?utm_source=instagram&utm_medium=social", base)).toBe("/?utm_source=instagram&utm_medium=social");
    expect(sameSiteTarget("https://guardiens.lovable.app/guides#haut", base)).toBe("/guides#haut");
  });
  it("jamais une autre origine, jamais une boucle", () => {
    expect(sameSiteTarget("https://exemple.com/x", base)).toBeNull();
    expect(sameSiteTarget("//exemple.com/x", base)).toBeNull();
    expect(sameSiteTarget("/gardes", base)).toBeNull();
  });
});

describe("branchements", () => {
  const server = readFileSync("src/server.ts", "utf8");
  const compat = readFileSync("src/lib/router-compat.tsx", "utf8");
  it("Navigate signale sa cible au serveur, la derniere passe seule compte", () => {
    expect(compat).toContain('if (typeof window === "undefined") reportSsrRedirect(to);');
    expect(server).toContain("store.redirect = undefined;");
    expect(server).toContain("status: 302");
  });
  it("une page sans balises declarees part hors index", () => {
    expect(server).toContain('if (!meta) headers.set("x-robots-tag", "noindex");');
  });
});
