/** Lot OUT2 : contrôles des membres, signalement sur un écran, chaque décision prévient la personne. */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";

const { rpc, insert, invoke } = vi.hoisted(() => ({ rpc: vi.fn(), insert: vi.fn(), invoke: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {
  rpc: (...a: unknown[]) => rpc(...a), functions: { invoke: (...a: unknown[]) => invoke(...a) },
  auth: { getUser: () => Promise.resolve({ data: { user: { id: "admin" } } }) },
  from: (t: string) => ({ insert: (row: unknown) => { insert(t, row); return Promise.resolve({ error: null }); } }),
} }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "a" } }) }));

import AdminMemberChecks from "@/pages/admin/AdminMemberChecks";
import { OpenReportCard } from "@/pages/admin/AdminReports";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { checksHeadline, doneLines, nearSkills, normalizeMemberChecks, reportChoices, reportContext, reportEmails, reportReasonLabel, type OpenReport } from "@/lib/admin/memberChecks";
import { reportOutcome } from "../../../supabase/functions/_shared/report-resolved-copy";
import { buildMemberCheckCopy, type MemberCheckKind } from "../../../supabase/functions/_shared/member-check-copy";
import { buildModerationDecisionCopy } from "../../../supabase/functions/_shared/moderation-decision-copy";
import { runModerationMutations } from "../../../supabase/functions/admin-moderate-report/moderation";

const RAW = {
  waiting: { skills: 2 }, skills: [{ label: "Assurer les repas des animaux", members: ["Shayna"], count: 1 }, { label: "Veiller à leur calme", members: ["Shayna"], count: 1 }],
  library: ["Promenade chiens", "Repas chiens", "Soins animaux de ferme"], library_unused: 20, verified: 161, verified_last: "2026-12-21T12:35:00Z", refused: ["Aleksei", "Zabou"],
  reports_done: 3, reports_last: "2026-12-08T07:33:00Z", reviews: 11, reviews_low: 0, disputes_done: 0, experiences: 26, experience_members: 17, deletions: 46, deletions_self: 45, deletions_30: 14, deletions_prev: 17,
};
const outing: OpenReport = {
  id: "r1", type: "outing", target_id: "o1", reason: "commercial", details: null, status: "new", note: null, created_at: "2026-12-22T17:12:00Z", reporter_id: "c", reporter: "Claire", exists: true,
  title: "Marche au lac", content: "25 € par personne", city: "Annecy", day: "2027-01-14T09:00:00Z", people: 4, hidden: false, conversation_id: null, owner_id: "p", owner: "Paul", owner_status: "active",
};
const show = (node: React.ReactNode, at = "/admin/controles") => render(
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter initialEntries={[at]}>{node}</MemoryRouter></QueryClientProvider>,
);
beforeEach(() => { rpc.mockReset(); insert.mockReset(); invoke.mockReset(); });

describe("règles de la page", () => {
  const x = normalizeMemberChecks(RAW);
  it("ce qui attend, puis le reste", () => {
    expect(checksHeadline(x)).toEqual({ lead: "2 compétences à relire.", detail: "Le reste est à jour." });
    expect(checksHeadline(normalizeMemberChecks({ waiting: { reports: 1, verifications: 2 } })).lead).toBe("1 signalement à traiter et 2 pièces d'identité à relire.");
    expect(checksHeadline(normalizeMemberChecks(null)).lead).toBe("Tout est à jour.");
  });
  it("historique accordé et daté", () => {
    const t = Object.fromEntries(doneLines(x).map((l) => [l.label, l]));
    expect(t["Pièces d'identité"].text).toBe("161 validées, la dernière le 21 décembre");
    expect(t["Pièces d'identité"].more).toBe("Nouvelle photo attendue : Aleksei et Zabou");
    expect(t["Avis"].text).toBe("11 avis publiés, tous à 5 étoiles");
    expect(t["Comptes supprimés"].text).toBe("14 en 30 jours, contre 17 les 30 jours d'avant");
  });
  it("compétence proche : un mot plein, jamais « animaux »", () => {
    expect(nearSkills("Assurer les repas des animaux", x.library)).toEqual(["Repas chiens"]);
    expect(nearSkills("Veiller à leur calme", x.library)).toEqual([]);
  });
});

describe("page", () => {
  it("accepter, remplacer, refuser", async () => {
    rpc.mockImplementation((n: string) => Promise.resolve({ data: n === "admin_member_checks" ? RAW : 1, error: null }));
    show(<AdminMemberChecks />);
    const row = (await screen.findByText("Assurer les repas des animaux")).closest("li")!;
    expect(row.textContent).toContain("Dans la liste : «\u00a0Repas chiens\u00a0».");
    fireEvent.click(within(row).getByRole("button", { name: "Accepter" }));
    await waitFor(() => expect(insert).toHaveBeenCalledWith("competences_validees", { label: "Assurer les repas des animaux", categorie: "competences_savoirs" }));
    await waitFor(() => expect(within(row).getByRole("button", { name: "Remplacer" })).not.toBeDisabled());
    fireEvent.click(within(row).getByRole("button", { name: "Remplacer" }));
    const choices = within(await screen.findByRole("list", { name: "Compétences de la liste" })).getAllByRole("button");
    expect(choices[0].textContent).toBe("Repas chiens");
    fireEvent.click(choices[0]);
    await waitFor(() => expect(rpc).toHaveBeenCalledWith("admin_replace_competence_label", { p_from: "Assurer les repas des animaux", p_to: "Repas chiens" }));
  });
  it("les historiques ramènent aux contrôles", () => {
    show(<AdminPageHeader title="Signalements" />, "/admin/reports");
    expect(screen.getByRole("link", { name: "Contrôles des membres" }).getAttribute("href")).toBe("/admin/controles");
  });
});

describe("signalement", () => {
  it("motifs en français, texte libre conservé", () => {
    for (const k of ["scam", "misleading", "child_care", "fake", "defamation"]) expect(reportReasonLabel(k)).not.toBe(k);
    expect(reportReasonLabel("Il insiste")).toBe("Il insiste");
    expect(reportReasonLabel("constructor")).toBe("constructor");
  });
  it("effet de chaque choix", () => {
    expect(reportContext(outing)).toBe("Sortie de Paul, le 14 janvier, Annecy. 4 inscrits.");
    expect(reportChoices(outing).map((c) => c.key)).toEqual(["none", "warn", "hide", "suspend"]);
    expect(reportChoices(outing)[2].effect).toBe("Elle quitte le site. Les 4 inscrits sont prévenus.");
    expect(reportChoices({ ...outing, hidden: true })[0].effect).toContain("revient en ligne");
    expect(reportChoices({ ...outing, type: "profile" }).map((c) => c.key)).toEqual(["none", "warn", "suspend"]);
    expect(reportChoices({ ...outing, exists: false })).toHaveLength(1);
  });
  it("l'aperçu reprend le texte envoyé, jamais la note interne", () => {
    const m = reportEmails(outing, "hide", "Article 10 des CGU.", "25 € demandés.", "");
    expect(m.map((x) => x.to)).toEqual(["Paul", "Claire"]);
    expect(m[0].lines).toContain(buildModerationDecisionCopy({ action: "hide", targetType: "outing" }).sections[0].lines[0]);
    expect(m[1].lines).toContain(reportOutcome("hide", "outing"));
    expect(reportEmails(outing, "none", null, "", "")).toHaveLength(1);
    expect(reportOutcome("none", "outing")).toBe("Après lecture, la sortie respecte nos règles et reste en place.");
  });
  it("règle et faits demandés avant d'agir", async () => {
    invoke.mockResolvedValue({ data: { success: true }, error: null });
    const done = vi.fn();
    show(<OpenReportCard report={outing} onDone={done} />);
    fireEvent.click(screen.getByLabelText(/Masquer la sortie/));
    const go = () => screen.getAllByRole("button", { name: "Masquer et prévenir" })[0];
    expect(go()).toBeDisabled();
    fireEvent.change(screen.getByLabelText("Règle appliquée"), { target: { value: "cgu-10-commercial" } });
    fireEvent.change(screen.getByLabelText("Ce qui s'est passé, en une phrase"), { target: { value: "25 € demandés." } });
    fireEvent.click(go());
    await waitFor(() => expect(done).toHaveBeenCalled());
    expect(invoke.mock.calls[0][1].body).toMatchObject({ report_id: "r1", action: "hide", rule_id: "cgu-10-commercial", facts: "25 € demandés." });
  });
  it("un échec laisse le signalement ouvert", async () => {
    const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
    invoke.mockResolvedValue({ data: { error: "boom" }, error: null });
    const done = vi.fn();
    show(<OpenReportCard report={outing} onDone={done} />);
    fireEvent.click(screen.getByLabelText(/Rien à reprocher/));
    fireEvent.click(screen.getAllByRole("button", { name: "Clore et répondre" })[0]);
    await waitFor(() => expect(invoke).toHaveBeenCalled());
    await waitFor(() => expect(screen.getAllByRole("button", { name: "Clore et répondre" })[0]).not.toBeDisabled());
    expect(done).not.toHaveBeenCalled();
    quiet.mockRestore();
  });
});

describe("serveur", () => {
  const run = async (action: any) => {
    const calls: any[] = [];
    const chain: any = { update: (v: any) => { calls.push(["update", v]); return chain; }, eq: () => Promise.resolve({ error: null }) };
    const res = await runModerationMutations({ rpc: (n: string, a: any) => { calls.push([n, a]); return Promise.resolve({ error: null }); }, from: () => chain }, {
      action, targetType: "outing", targetId: "o1", adminId: "a", now: "t", ownerUserId: "p", adminNote: null, memberMessage: null, reportReason: null, opMeta: {},
    });
    return { res, calls };
  };
  it("sortie : masquée ou remise en ligne par la base, suspension comprise", async () => {
    expect((await run("hide")).calls).toEqual([["moderate_outing", { p_outing: "o1", p_hidden: true }]]);
    for (const a of ["none", "warn"]) expect((await run(a)).calls).toEqual([["moderate_outing", { p_outing: "o1", p_hidden: false }]]);
    const s = await run("suspend");
    expect(s.res).toBeNull();
    expect(s.calls.map((c) => c[0])).toEqual(["moderate_outing", "update"]);
  });
  it("chaque décision part par email", () => {
    const src = (f: string) => readFileSync(f, "utf8");
    const reviews = src("src/pages/admin/AdminReviews.tsx");
    expect(reviews).toContain('await tellAuthor(review, "hide")');
    expect(reviews).toContain('await tellAuthor(review, "delete")');
    expect(src("src/pages/admin/AdminReviewDisputes.tsx")).toContain("dispute-review-hidden-");
    expect(src("src/pages/admin/AdminExperienceVerification.tsx")).toContain('templateName: "member-check-update"');
    const id = src("supabase/functions/admin-manage-identity-verification/index.ts");
    for (const k of ["identity_resend", "identity_removed", "identity_missing"]) expect(id).toContain(`"${k}"`);
    expect(id).not.toMatch(/identity-remind-(complete|review)"/);
    expect(id.match(/\.\.\.byTeam/g)).toHaveLength(3);
    expect(src("supabase/functions/verify-identity/index.ts")).toContain('channel: "auto"');
    for (const f of ["email-categories", "email-cap", "transactional-email-templates/registry"]) expect(src(`supabase/functions/_shared/${f}.ts`)).toContain("'member-check-update'");
  });
  it("textes sans tiret long, une action par email", () => {
    for (const kind of ["experience_refused", "experience_complement", "identity_missing", "identity_resend", "identity_removed"] as MemberCheckKind[]) {
      const c = buildMemberCheckCopy({ kind });
      expect(JSON.stringify(c)).not.toMatch(/[\u2013\u2014]/);
      expect(c.link).toMatch(/^https:\/\/guardiens\.fr\//);
      expect(c.subject.length).toBeLessThanOrEqual(60);
    }
  });
});
