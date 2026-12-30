/**
 * Lot VIT14 (30/12/2026) : ce qui change à chaque version reste dans le fichier d'entrée. Rangé
 * dans un fichier partagé, il renommait 215 fichiers, à retélécharger après chaque publication.
 */
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { preloadList } from "@/lib/bootSchedule";
import { getBuildId, getBuildTime } from "@/lib/buildInfo";

const importers = (what: string) =>
  execSync(`grep -rlF '${what}"' src --include=*.ts --include=*.tsx || true`)
    .toString().split("\n").filter((f) => f && !f.includes("__tests__"));

describe("VIT14, fichiers stables d'une version à l'autre", () => {
  afterEach(() => document.head.querySelector('meta[name="guardiens-version"]')?.remove());
  it("le numéro de version et les listes de préchargement ne sont cités que par l'entrée", () => {
    expect(importers("app/buildStamp")).toEqual(["src/routes/__root.tsx"]);
    expect(importers("app/preloadLists")).toEqual(["src/app/client-boot.ts"]);
    expect(importers("app/client-boot")).toEqual(["src/routes/__root.tsx"]);
  });
  it("la forme courte des listes de préchargement", () => {
    expect(preloadList("f:Dashboard-x1 a.b-y2")).toEqual(["assets/Dashboard-x1.js", "assets/a.b-y2.js"]);
    expect(preloadList("f:")).toEqual([]);
  });
  it("la version affichée se lit dans la page", () => {
    expect([getBuildId(), getBuildTime()]).toEqual(["dev", null]);
    const m = document.createElement("meta");
    m.name = "guardiens-version";
    m.content = "abc|2026-12-30T14:00:00.000Z";
    document.head.append(m);
    expect(getBuildId()).toBe("abc");
    expect(getBuildTime()?.toISOString()).toBe("2026-12-30T14:00:00.000Z");
  });
  it("le retrait urgent est lisible et vide en temps normal", () => {
    expect(JSON.parse(readFileSync("scripts/retrait-copies.json", "utf8"))).toEqual({ avant: null });
  });
});
