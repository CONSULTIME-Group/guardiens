/**
 * Verrou du lot RGPD2, étape 1 (08/12/2026) : un visiteur lit les annonces
 * dans la vue public_open_sits, qui rend une période à la place des dates
 * exactes. Audit : claude/lots/rgpd2-audit-lectures-visiteur-08-decembre-2026.md.
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { visitorPeriodFromDates } from "@/lib/sitPeriod";
import { applyOpenPublicSitFilter, PERIOD_AS_DATES, PUBLIC_OPEN_SITS, publicSitPeriod, VISITOR_OPEN_SIT_COLUMNS } from "@/lib/publicOpenSits";

const read = (p: string) => readFileSync(p, "utf8");
const SQL = read("drizzle/migrations/0211_rgpd2_lecture_publique_annonces.sql");

/** Même calcul que la vue : dernier jour de la tranche du début, durée réelle conservée. */
function periodOf(start: string, end: string): [string, string] {
  const [y, m, d] = start.split("-").map(Number);
  const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const bucket = d <= 10 ? 10 : d <= 20 ? 20 : lastDay;
  const ps = Date.UTC(y, m - 1, bucket);
  const days = (Date.parse(`${end}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / 86400000;
  const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
  return [iso(ps), iso(ps + days * 86400000)];
}

describe("RGPD2, la période remplace les dates sans changer le libellé", () => {
  const cases: [string, string][] = [
    ["2026-12-05", "2026-12-18"], ["2026-12-12", "2027-01-09"], ["2026-12-17", "2026-12-27"],
    ["2026-12-20", "2027-01-02"], ["2026-12-22", "2026-12-27"], ["2027-02-28", "2027-03-14"], ["2026-11-01", "2027-07-31"],
  ];
  it.each(cases)("%s au %s : même libellé visiteur", (start, end) => {
    const [ps, pe] = periodOf(start, end);
    expect(publicSitPeriod(ps, pe)).toBe(visitorPeriodFromDates(start, end));
    expect(ps >= start).toBe(true);
  });
});

describe("RGPD2, vue public_open_sits (migration 0211)", () => {
  it("aucune date exacte, fin lue sur la vraie date au jour de Paris", () => {
    const select = SQL.slice(SQL.indexOf("CREATE OR REPLACE VIEW"), SQL.indexOf("FROM public.sits s"));
    expect(select).not.toMatch(/\bs\.start_date,|\bs\.end_date,|\bs\.start_date AS|\bs\.end_date AS/);
    expect(select).toContain("AS period_end");
    expect(select).toContain("(s.end_date IS NOT NULL AND s.end_date < (now() AT TIME ZONE 'Europe/Paris')::date) AS has_ended");
    expect(SQL).toContain("WHERE s.status = 'published'::sit_status\n  AND s.moderation_hidden_at IS NULL;");
  });

  it("lecture seule pour anon et authenticated", () => {
    expect(SQL).toContain("REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.public_open_sits FROM anon, authenticated;");
    expect(SQL).toContain("GRANT SELECT ON public.public_open_sits TO anon, authenticated;");
  });

  it("étape 1 : rien n'est retiré à anon dans ce fichier", () => {
    expect(SQL).not.toMatch(/REVOKE[^;]*ON (TABLE )?public\.sits\b/i);
  });
});

describe("RGPD2, lectures visiteur", () => {
  it("colonnes partagées entre la recherche et le préchargement HTML", () => {
    expect(VISITOR_OPEN_SIT_COLUMNS).toContain(PERIOD_AS_DATES);
    expect(VISITOR_OPEN_SIT_COLUMNS).not.toMatch(/start_date,|end_date,/);
    expect(read("scripts/vite-plugin-listings-prefetch.mjs")).toContain('table: "public_open_sits"');
  });

  it("la recherche lit la vue pour un visiteur, la table pour un membre", () => {
    const src = read("src/components/search/SearchSitter.tsx");
    expect(src).toContain("const visitorRead = !user;");
    expect(src).toContain('if (startDate) v = v.gte("period_end", startDate);');
  });

  it("vitrine, annonces proches, compteurs, étranger et annonces passées lisent la vue", () => {
    for (const f of [
      "src/hooks/useRecentPublishedSits.ts",
      "src/components/sits/NearbySitsModule.tsx",
      "src/hooks/useInternationalSitsCount.ts",
      "src/lib/intlSitSearch.ts",
      "src/pages/PublicListings.tsx",
    ]) {
      const src = read(f);
      expect(src, f).toContain("PUBLIC_OPEN_SITS");
    }
    expect(read("src/components/landing/HomeFamilies.tsx")).toContain('db.from("public_open_sits")');
    expect(read("src/components/listings/PastListingsSection.tsx")).toContain('.from("public_open_sits" as any)');
  });

  it("une date lue dans la vue s'affiche en période", () => {
    expect(read("src/components/landing/LiveListingsStrip.tsx")).toContain('listing.kind === "garde" ? publicSitPeriod(listing.date, listing.endDate)');
    expect(read("src/components/listings/PastListingsSection.tsx")).toContain("publicSitPeriod(sit.start_date, sit.end_date)");
    expect(read("src/pages/InternationalListings.tsx")).toContain("publicSitPeriod(s, e)");
    expect(read("src/pages/GardiennageQuebec.tsx")).toContain("publicSitPeriod(s.start_date, s.end_date)");
  });

  it("annonce ouverte : candidatures acceptées et fin à venir", () => {
    const calls: unknown[][] = [];
    const q: any = { not: (...a: unknown[]) => (calls.push(["not", ...a]), q), eq: (...a: unknown[]) => (calls.push(["eq", ...a]), q) };
    applyOpenPublicSitFilter(q);
    expect(calls).toEqual([["not", "accepting_applications", "is", false], ["eq", "has_ended", false]]);
    expect(PUBLIC_OPEN_SITS).toBe("public_open_sits");
  });
});
