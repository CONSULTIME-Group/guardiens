import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

// Verrou SEC3 du 30/11/2026 : quatre fonctions SECURITY DEFINER sans usage
// visiteur fermées à anon et PUBLIC, ouvertes à authenticated et service_role.
const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const MIGRATION = "drizzle/migrations/0194_sec3_fonctions_visiteurs.sql";

const FONCTIONS = [
  "count_mission_notification_audience(double precision, double precision, integer, text)",
  "search_alma_knowledge(text, integer)",
  "get_sitter_country_map()",
  "mutual_aid_radius_km(uuid, numeric, numeric)",
];

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function filesUnder(dir: string): string[] {
  return readdirSync(join(process.cwd(), dir), { withFileTypes: true }).flatMap((e) => {
    const path = `${dir}/${e.name}`;
    if (e.isDirectory()) return e.name === "__tests__" ? [] : filesUnder(path);
    return /\.(ts|tsx|js|mjs)$/.test(e.name) ? [path] : [];
  });
}

describe("lot SEC3, fonctions fermées aux visiteurs", () => {
  const sql = read(MIGRATION);

  it("porte son repère", () => {
    expect(sql).toContain("sec3_fonctions_visiteurs");
  });

  it.each(FONCTIONS)("%s : retirée à PUBLIC et anon, rendue à authenticated et service_role", (fn) => {
    const sig = escape(`public.${fn}`);
    expect(sql).toMatch(new RegExp(`REVOKE EXECUTE ON FUNCTION ${sig} FROM PUBLIC, anon;`));
    expect(sql).toMatch(new RegExp(`GRANT EXECUTE ON FUNCTION ${sig} TO authenticated, service_role;`));
  });

  it("ne touche à aucune autre fonction ni table", () => {
    const statements = sql.split("\n").filter((l) => /^\s*(REVOKE|GRANT|ALTER|CREATE|DROP)\b/i.test(l));
    expect(statements).toHaveLength(FONCTIONS.length * 2);
  });

  it("aucun appel navigateur des quatre fonctions", () => {
    const names = FONCTIONS.map((f) => f.slice(0, f.indexOf("(")));
    const hits = filesUnder("src")
      .filter((p) => !p.endsWith("integrations/supabase/types.ts"))
      .filter((p) => names.some((n) => new RegExp(`rpc\\(\\s*["'\`]${n}["'\`]`).test(read(p))));
    expect(hits).toEqual([]);
  });

  it("alma-chat appelle search_alma_knowledge avec le client de service", () => {
    const source = read("supabase/functions/alma-chat/index.ts");
    expect(source).toMatch(/adminClient\.rpc\("search_alma_knowledge"/);
    expect(source).toMatch(/const adminClient = createClient\([\s\S]{0,200}SERVICE_ROLE/);
  });
});
