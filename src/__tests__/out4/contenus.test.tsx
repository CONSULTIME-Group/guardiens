/** Lot OUT4 : page Contenus, liste commune, versions gardées, rappel relu. */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";

const { rpc, invoke, update, insert, tables } = vi.hoisted(() => ({ rpc: vi.fn(), invoke: vi.fn(), update: vi.fn(), insert: vi.fn(), tables: {} as Record<string, unknown[]> }));
vi.mock("@/integrations/supabase/client", () => {
  const from = (t: string) => {
    const q: any = {};
    for (const m of ["select", "eq", "in", "order", "range"]) q[m] = () => q;
    q.update = (v: unknown) => { update(t, v); return q; };
    q.insert = (v: unknown) => { insert(t, v); return q; };
    q.then = (ok: any, ko: any) => Promise.resolve({ data: tables[t] ?? [{ id: "x" }], error: null }).then(ok, ko);
    return q;
  };
  return { supabase: { from, rpc: (...a: unknown[]) => rpc(...a), functions: { invoke: (...a: unknown[]) => invoke(...a) }, auth: { getUser: () => Promise.resolve({ data: { user: { id: "admin" } } }) } } };
});

import AdminContents from "@/pages/admin/AdminContents";
import AdminCityPages from "@/pages/admin/AdminCityPages";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ReminderDialog, type ReminderRow } from "@/pages/admin/_components/associations/ReminderDialog";
import { noteAfterRequest } from "@/pages/admin/AdminAssociations";
import { articleIssues } from "@/lib/admin/articleChecks";
import { boardHeadline, contentFilters, excerptText, guideTitle, KINDS, listHeadline, normalizeBoard, normalizeRows, RULE_LABELS, searchRows, versionText } from "@/lib/admin/contents";
import { buildBreedEditorialHref } from "../../../supabase/functions/_shared/breeds/breedEditorialHref";
import { buildAssociationReminderText, reminderRefusal } from "../../../supabase/functions/_shared/association-consent-email";

const read = (p: string) => readFileSync(p, "utf8");
const BOARD = {
  kinds: [{ kind: "cities", online: 165, visits: 254, google: 68, ai: 47 }, { kind: "articles", online: 104, visits: 564, google: 192, ai: 32 }, { kind: "associations", online: 33, visits: 156, google: 49, ai: 1 }],
  guides: [{ id: "g1", city: "Essaouira", country: "MA", sits: 1, creating: false }],
  consents: { waiting: 26, first: "2026-12-07T10:00:00Z", last: "2026-12-09T10:00:00Z" },
  alerts: [{ id: 7, table: "articles", row_id: "a1", slug: "abandon-animaux", rule: "ponctuation_interdite", excerpt: "p. 22 à 23" }],
  checked_at: "2026-12-21T05:00:00Z",
};
const ROWS = [
  { kind: "cities", id: "c1", path: "/house-sitting/lyon", label: "Lyon", detail: "Rhône", state: "online", extra: 63, visits: 12, google: 5, ai: 1 },
  { kind: "cities", id: "c2", path: "/house-sitting/biarritz", label: "Biarritz", detail: "Pyrénées-Atlantiques", state: "noindex", extra: 0, visits: 0, google: 0, ai: 0 },
  { kind: "cities", id: "c3", path: "/house-sitting/essai", label: "essai", detail: "", state: "hidden", extra: 0, visits: 0, google: 0, ai: 0 },
];
const show = (node: React.ReactNode, at = "/admin/contenus") => render(
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter initialEntries={[at]}>{node}</MemoryRouter></QueryClientProvider>,
);
const openMenu = (name: string) => { const b = screen.getByRole("button", { name }); b.focus(); fireEvent.keyDown(b, { key: "Enter" }); };
beforeEach(() => {
  for (const f of [rpc, invoke, update, insert]) f.mockReset();
  for (const k of Object.keys(tables)) delete tables[k];
  rpc.mockImplementation((fn: string) => Promise.resolve({ data: fn === "admin_contents_board" ? BOARD : fn === "admin_content_list" ? ROWS : [], error: null }));
});

describe("règles", () => {
  it("phrase du haut, guide demandé, accord", () => {
    const b = normalizeBoard(BOARD);
    expect(boardHeadline(b, 2)).toEqual({ lead: "2 décisions vous attendent.", detail: "Une page d'association amène trois fois plus de visites qu'une page ville." });
    expect(boardHeadline(normalizeBoard(null), 0)).toEqual({ lead: "Aucune décision en attente.", detail: "" });
    expect(guideTitle(b.guides[0])).toBe("Guide demandé : Essaouira, Maroc");
    expect(b.kinds[0].kind).toBe("articles");
  });
  it("filtres accordés, un filtre vide se tait", () => {
    const rows = normalizeRows(ROWS);
    expect(contentFilters("cities", rows).map((f) => [f.label, f.count])).toEqual([["Les plus vues", 2], ["Sans visite", 1], ["Hors de Google", 1], ["Masquées", 1]]);
    expect(contentFilters("articles", [])[0].label).toBe("Les plus vus");
    expect(listHeadline("cities", rows)).toEqual({ lead: "2 pages en ligne, 12 visites en 28 jours.", detail: "1 page est sans visite sur la période." });
    expect(rows[2].label).toBe("Essai");
  });
  it("recherche sans accents ni tirets", () => {
    expect(searchRows(normalizeRows(ROWS), "pyrenees atlantiques").map((r) => r.id)).toEqual(["c2"]);
  });
  it("chaque règle du contrôle a son nom en clair", () => {
    const sql = read("supabase/migrations/20260914153417_f150032d-7d0a-48d2-9828-4664a1d65d28.sql");
    const codes = [...sql.slice(0, sql.indexOf("INSERT INTO")).matchAll(/SELECT '([a-z_]+)',/g)].map((m) => m[1]);
    expect(codes.length).toBeGreaterThan(12);
    for (const c of codes) expect(RULE_LABELS[c], c).toBeTruthy();
    expect(excerptText("Voir [la page](https://x.fr) **ici**")).toBe("Voir la page ici");
  });
  it("article : ce qui manque se dit en clair", () => {
    const ok = { title: "T", content: "a".repeat(3200), meta_title: "Titre", meta_description: "d".repeat(140), hero_image_alt: "Un chat", internal_links: [1, 2] };
    expect(articleIssues(ok)).toEqual([]);
    expect(articleIssues({ ...ok, internal_links: [], content: `${ok.content} le voisin` })).toEqual(["moins de deux liens vers d'autres articles", "le mot « voisin »"]);
  });
  it("adresse des fiches de race : la base et le site écrivent la même", () => {
    const sqlSlug = (s: string) => s.toLowerCase().replace(/[àâäáãéèêëîïíôöóùûüúçñÿ]/g, (c) => "aaaaaeeeeiiiooouuuucny"["àâäáãéèêëîïíôöóùûüúçñÿ".indexOf(c)]).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    for (const b of ["malamute d'alaska", "écaille de tortue", "berger de l'atlas", "âne du cotentin", "samoyède", "bouledogue français"]) expect(`/races/dog-${sqlSlug(b)}`).toBe(buildBreedEditorialHref("dog", b));
  });
  it("une version se relit", () => {
    expect(versionText({ id: "1", savedAt: "", by: null, snapshot: { h1_title: "Lyon", content: "Texte" } })).toBe("Lyon\n\nTexte");
  });
});

describe("page Contenus", () => {
  it("décisions, visites par contenu, textes à relire", async () => {
    tables.pets = []; tables.sits = []; tables.breed_profiles = [];
    tables.guide_requests = [{ id: "g1", postal_code: "44000", latitude: 31.51, longitude: -9.77 }];
    show(<AdminContents />);
    expect(await screen.findByText("2 décisions vous attendent.")).toBeTruthy();
    expect(screen.getByText("26 associations sans réponse notée")).toBeTruthy();
    expect(screen.getAllByTestId("content-kind")).toHaveLength(3);
    expect(screen.getByRole("link", { name: "Corriger abandon-animaux" }).getAttribute("href")).toBe("/admin/articles/a1");
    fireEvent.click(screen.getByRole("button", { name: "C'est juste" }));
    fireEvent.click(await screen.findByRole("button", { name: "Garder" }));
    await waitFor(() => expect(rpc).toHaveBeenCalledWith("admin_accept_content_alert", { p_id: 7 }));
    invoke.mockResolvedValue({ data: { city: "Essaouira" }, error: null });
    const create = await screen.findByRole("button", { name: "Créer le guide" });
    await waitFor(() => expect((create as HTMLButtonElement).disabled).toBe(false));
    fireEvent.click(create);
    await waitFor(() => expect(invoke).toHaveBeenCalledWith("generate-city-guide", { body: { city: "Essaouira", postal_code: "44000", country: "MA", latitude: 31.51, longitude: -9.77 } }));
  });
  it("recherche commune à tous les contenus", async () => {
    show(<AdminContents />);
    fireEvent.change(screen.getByLabelText("Trouver une page"), { target: { value: "lyon" } });
    expect((await screen.findByRole("link", { name: "Lyon" })).getAttribute("href")).toBe("/house-sitting/lyon");
    expect(rpc).toHaveBeenCalledWith("admin_content_list", { p_kind: null });
  });
  it("lecture en échec : dite, aucun zéro inventé", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    rpc.mockResolvedValue({ data: null, error: { message: "boom" } });
    show(<AdminContents />);
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.queryByText("Aucun texte à corriger")).toBeNull();
  });
});

describe("liste commune", () => {
  it("masquer se confirme, s'inscrit au journal et se remet", async () => {
    show(<AdminCityPages />, "/admin/city-pages");
    expect(await screen.findByText("2 pages en ligne, 12 visites en 28 jours.")).toBeTruthy();
    openMenu("Gestes pour Lyon");
    fireEvent.click(await screen.findByText("Masquer du site"));
    expect(update).not.toHaveBeenCalled();
    expect(await screen.findByText(/Elle a reçu 12 visites en 28 jours/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Masquer" }));
    await waitFor(() => expect(update).toHaveBeenCalledWith("seo_city_pages", { published: false }));
    await waitFor(() => expect(insert).toHaveBeenCalledWith("admin_action_logs", expect.objectContaining({ action: "content_unpublish", target_id: "c1" })));
    fireEvent.click(screen.getByRole("button", { name: "Masquées, 1" }));
    openMenu("Gestes pour Essai");
    fireEvent.click(await screen.findByText("Remettre en ligne"));
    await waitFor(() => expect(update).toHaveBeenCalledWith("seo_city_pages", { published: true }));
  });
  it("versions précédentes : relire puis remettre", async () => {
    rpc.mockImplementation((fn: string) => Promise.resolve({ data: fn === "admin_content_list" ? ROWS : fn === "admin_content_versions" ? [{ id: "v1", saved_at: "2026-12-24T09:05:00Z", by: "Elisa", snapshot: { content: "Ancien texte" } }] : null, error: null }));
    show(<AdminCityPages />, "/admin/city-pages");
    await screen.findByText("Lyon");
    openMenu("Gestes pour Lyon");
    fireEvent.click(await screen.findByText("Versions précédentes"));
    expect(await screen.findByText("par Elisa")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Relire" }));
    expect(screen.getByText("Ancien texte")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Remettre" }));
    const box = await screen.findByRole("alertdialog");
    fireEvent.click(within(box).getByRole("button", { name: "Remettre" }));
    await waitFor(() => expect(rpc).toHaveBeenCalledWith("admin_restore_content_version", { p_version: "v1" }));
  });
  it("ville déjà connue : pas de seconde page", async () => {
    show(<AdminCityPages />, "/admin/city-pages");
    await screen.findByText("Lyon");
    fireEvent.click(screen.getByRole("button", { name: "Ajouter une ville" }));
    fireEvent.change(screen.getByLabelText("Ville"), { target: { value: " LYON " } });
    expect(screen.getByText("Lyon a déjà sa page.")).toBeTruthy();
    expect((screen.getByRole("button", { name: "Créer la page" }) as HTMLButtonElement).disabled).toBe(true);
  });
  it("aucune suppression, réécriture forcée ni création par lot dans les pages de contenus", () => {
    for (const p of ["src/pages/AdminArticles.tsx", ...["CityPages", "Departments", "Guides", "Breeds", "FAQ", "Associations", "Contents"].map((n) => `src/pages/admin/Admin${n}.tsx`), "src/components/admin/contents/ContentTable.tsx", "src/hooks/useContents.ts"]) {
      const s = read(p);
      expect(s, p).not.toMatch(/\.delete\(\)|force:|TOP_CITIES|TOP_DOG|auto-internal-links/);
      expect(s, p).not.toMatch(/[\u2013\u2014]/);
    }
  });
  it("fil d'Ariane : Contenus ramène à la page, éditeur compris", () => {
    show(<AdminPageHeader title="Articles" />, "/admin/articles/abc");
    expect(screen.getByRole("link", { name: "Contenus" }).getAttribute("href")).toBe("/admin/contenus");
    expect(Object.values(KINDS)).toHaveLength(7);
  });
});

describe("rappel aux associations", () => {
  const row = (o: Partial<ReminderRow>): ReminderRow => ({ id: "1", slug: "le-repere", name: "Le Repère", status: "published", contact_email: "a@x.fr", consent_status: "requested", consent_requested_at: "2026-12-07T10:00:00Z", consent_reminded_at: null, consent_note: "07/12/2026 : demande envoyée", ...o });
  const at = Date.parse("2026-12-24T10:00:00Z");
  it("un seul rappel, après 14 jours, jamais à une fiche hors du site", () => {
    expect(reminderRefusal(row({}), at)).toBeNull();
    expect(reminderRefusal(row({ consent_reminded_at: "2026-12-22T10:00:00Z" }), at)).toBe("rappel déjà envoyé");
    expect(reminderRefusal(row({ consent_requested_at: "2026-12-15T10:00:00Z" }), at)).toBe("demande de moins de 14 jours");
    expect(reminderRefusal(row({ status: "draft" }), at)).toBe("fiche hors du site");
    expect(reminderRefusal(row({ consent_status: "granted" }), at)).toBe("aucune demande en attente");
    const t = buildAssociationReminderText({ name: "Le Repère", ficheUrl: "https://guardiens.fr/associations/le-repere", requestedAt: "2026-12-07T10:00:00Z" });
    expect(t).toContain("Je vous ai écrit le 7 décembre"); expect(t).not.toMatch(/[\u2013\u2014]/);
  });
  it("une association qui a déjà écrit n'est pas cochée ; rien ne part sans confirmation", async () => {
    vi.useFakeTimers({ now: at, toFake: ["Date"] });
    invoke.mockResolvedValue({ data: {}, error: null });
    const note = "07/12/2026 : demande envoyée\n08/12/2026 : demande un échange";
    show(<ReminderDialog rows={[row({}), row({ id: "2", slug: "cen", name: "CEN Isère", consent_note: note })]} onClose={() => {}} onSent={() => {}} />);
    vi.useRealTimers();
    expect(noteAfterRequest(note)).toBe("08/12/2026 : demande un échange");
    expect(screen.getAllByRole("checkbox").map((c) => c.getAttribute("aria-checked"))).toEqual(["true", "false"]);
    fireEvent.click(screen.getByRole("button", { name: "Envoyer le rappel" }));
    expect(invoke).not.toHaveBeenCalled();
    fireEvent.click(await screen.findByRole("button", { name: "Envoyer" }));
    await waitFor(() => expect(invoke).toHaveBeenCalledTimes(1));
    expect(invoke).toHaveBeenCalledWith("send-association-consent-email", { body: { slug: "le-repere", mode: "remind" } });
  });
});
