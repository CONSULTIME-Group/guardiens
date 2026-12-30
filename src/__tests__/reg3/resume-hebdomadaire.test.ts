import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import ts from "typescript";
import * as rules from "../../../supabase/functions/_shared/weekly-digest-rules";
import { readAllRows } from "../../../supabase/functions/_shared/read-all-rows";
import { OUTBOUND_RUN_BUDGET_MS, sendWithinRateLimit } from "../../../supabase/functions/_shared/outbound-rate-limit";

// Lot REG3 (30/12/2026) : « une fois par semaine » envoie un résumé des gardes,
// à ceux qui l'ont choisi et à eux seuls. La fonction est exécutée, base simulée.
const db = ({ tables: {} as Record<string, any[]>, fail: new Set<string>(), finish: vi.fn(), failRun: vi.fn() });
let handler: (req: Request) => Promise<Response>;

// La fonction importe par « npm: », que Vitest ne résout pas : le fichier réel
// est transpilé, ses imports lui sont donnés (règles, lecture par pages et
// limite d'envoi réelles ; base, journal et réservation simulés).
const createClient = () => ({
  from: (table: string) => {
    const f: Array<(r: any) => boolean> = [];
    const res = () => (db.fail.has(table) ? { data: null, error: { message: "refus" } } : { data: (db.tables[table] ?? []).filter((r) => f.every((g) => g(r))), error: null });
    const q: any = {
      select: () => q, order: () => q, limit: () => q, range: () => q,
      eq: (c: string, v: any) => { f.push((r) => r[c] === v); return q; },
      ilike: (c: string, v: string) => { f.push((r) => String(r[c]).toLowerCase() === v.toLowerCase()); return q; },
      in: (c: string, v: any[]) => { f.push((r) => v.includes(r[c])); return q; },
      maybeSingle: async () => { const r = res(); return { ...r, data: r.data?.[0] ?? null }; },
      then: (ok: any, ko: any) => Promise.resolve(res()).then(ok, ko),
    };
    return q;
  },
});
const deps: Record<string, unknown> = {
  ...rules, readAllRows, sendWithinRateLimit, OUTBOUND_RUN_BUDGET_MS, createClient,
  startCronRun: async () => ({ finish: db.finish, fail: db.failRun }),
  requireAdminOrServiceRole: async () => null,
  parisWindowVerdict: () => ({ run: true }),
  claimSitNotification: async () => ({ granted: true }),
  releaseSitNotification: vi.fn(),
  recordDeliveryFailure: vi.fn(),
};
const source = readFileSync("supabase/functions/send-weekly-nearby-digest/index.ts", "utf8")
  .replace(/^import[\s\S]*?from\s+"[^"]+";\n/gm, "");
const code = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText;

const member = (id: string, freq: string, alerts = true) => {
  db.tables.email_preferences.push({ user_id: id, sit_alert_frequency: freq, mutual_aid_frequency: "weekly", alert_emails: alerts, nearby_daily_radius_km: 30 });
  db.tables.profiles.push({ id, first_name: id, email: `${id}@exemple.fr`, latitude: 45.9, longitude: 6.12, account_status: "active" });
};
const sit = (id: string, over = {}) => ({ id, user_id: "proprio", title: id, city: "Annecy", status: "published", start_date: "2099-01-01", end_date: "2099-01-08", profiles: { latitude: 45.92, longitude: 6.13 }, ...over });
const run = async () => (await handler(new Request("https://x", { method: "POST", body: JSON.stringify({ manual: true }) }))).json();
let sent: any[] = [];

beforeEach(() => {
  db.tables = { email_preferences: [], profiles: [], sits: [], suppressed_emails: [], sit_notification_log: [] };
  db.fail.clear(); db.finish.mockClear(); db.failRun.mockClear(); sent = [];
  vi.stubGlobal("Deno", { env: { get: () => "https://base.test" }, serve: (h: any) => { handler = h; } });
  vi.stubGlobal("fetch", vi.fn(async (_u: string, init: any) => { sent.push(JSON.parse(init.body)); return new Response("{}", { status: 200 }); }));
  new Function(...Object.keys(deps), code)(...Object.values(deps));
});

describe("REG3, résumé du mercredi", () => {
  it("part aux seuls membres qui ont choisi ce rythme, avec les gardes seules", async () => {
    member("hebdo", "weekly"); member("immediat", "immediate"); member("jamais", "none"); member("coupe", "weekly", false);
    db.tables.sits = [sit("ouverte"), sit("passee", { end_date: "2020-01-01" }), sit("fermee", { accepting_applications: false }), sit("la-mienne", { user_id: "hebdo" })];
    const out = await run();
    expect(sent.map((m) => m.recipientEmail)).toEqual(["hebdo@exemple.fr"]);
    expect(sent[0].templateData.sits.map((s: any) => s.id)).toEqual(["ouverte"]);
    expect(out).toMatchObject({ ok: true, recipients_considered: 1, users_sent: 1 });
    expect(db.finish).toHaveBeenCalledWith("success", expect.anything());
  });

  it("aucune garde nouvelle : aucun email, passage terminé", async () => {
    member("hebdo", "weekly");
    db.tables.sits = [sit("vue")];
    db.tables.sit_notification_log = [{ user_id: "hebdo", sit_ids: ["vue"], status: "sent" }];
    expect(await run()).toMatchObject({ users_sent: 0, users_empty: 1 });
    expect(sent).toHaveLength(0);
  });

  it("une lecture refusée des gardes est une panne, dite comme telle", async () => {
    member("hebdo", "weekly"); db.fail.add("sits");
    await run();
    expect(db.failRun).toHaveBeenCalled();
    expect(sent).toHaveLength(0);
  });

  it("le résumé quotidien des gardiens laisse la place aux autres rythmes", () => {
    const daily = readFileSync("supabase/functions/send-sitter-daily-digest/index.ts", "utf8");
    expect(daily).toContain("'new_sit_digest, sit_alert_frequency'");
    expect(daily).toMatch(/sit_alert_frequency \?\? 'immediate'\) !== 'immediate'/);
  });

  it("l'email n'annonce plus être le seul de la semaine", () => {
    expect(readFileSync("supabase/functions/_shared/transactional-email-templates/weekly-nearby-digest.tsx", "utf8")).not.toContain("Rien d'autre ne part");
  });
});
