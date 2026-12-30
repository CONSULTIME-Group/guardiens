/** Lot PER4 : à définir puis définie, entrée directe, phrases des emails du groupe. */
import { readFileSync, existsSync } from "node:fs";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Room } from "@/lib/perronRoom";

const { rpc } = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc, from: vi.fn() } }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "me" }, isAuthenticated: true }) }));
vi.mock("@/hooks/usePerronsEnabled", () => ({ usePerronsEnabled: () => ({ enabled: true, loading: false, preview: false }) }));
vi.mock("@/components/PageMeta", () => ({ default: () => null }));

import PerronInvite from "@/components/perrons/PerronInvite";
import WishPanel from "@/components/perrons/WishPanel";
import FixPanel from "@/components/perrons/room/FixPanel";
import Stage from "@/components/perrons/room/Stage";
import SortiesAlertes from "@/pages/SortiesAlertes";
import { hasAnswered, peopleLine, waitingFor, whoGoes } from "@/lib/perronRoom";
import { PERRON_FAMILIES, activityVerb, familyOf, type NamedActivity } from "@/lib/perrons";
import { EMAIL_CATEGORY_MAP } from "../../../supabase/functions/_shared/email-categories";
import { decideDeferral } from "../../../supabase/functions/_shared/email-cap";
import { GROUP_VERBS, groupArt, groupCopy, groupStopUrl, type GroupKind, type GroupMail } from "../../../supabase/functions/_shared/group-email-copy";
import { newsOf, withGroups } from "../../../supabase/functions/_shared/weekly-groups";

const read = (p: string) => readFileSync(p, "utf8");
const p = (id: string, first_name: string) => ({ id, first_name, avatar_url: null, verified: true, seats: 1, with_dog: false, me: id === "me" });
const room = (x: Partial<Room> = {}): Room => ({
  ok: true, inside: true, id: "g", slug: "rando", title: "Une randonnée près de Lyon en février 2027", activity: "randonnee", month: "2027-02-01", scope: "near", place_label: "Lyon",
  capacity: 6, taken: 3, status: "open", closes_on: "2027-02-28", today: "2026-12-30", people: [p("me", "Ana"), p("a", "Claire"), p("b", "Loïc")], captain: null, can_postpone: true, captain_offered_to_me: false,
  captain_vote: "voting", my_captain_vote: null, days: [{ day: "2027-02-20", ok: ["me", "a"] }], best_days: ["2027-02-20"], vote_ends_at: null, answered: ["me", "a", "b"], going: null, outing: null, blocked: [], ...x,
});
const outing = { id: "o", slug: "rando-1a2b3c4d", title: "Une randonnée près de Lyon", starts_at: "2099-02-20T08:30:00Z", place: "Gare", status: "open", past: false, lat: null, lng: null, exact: false, going: true, left: 4 };
const show = (ui: React.ReactElement, at = "/") => render(<MemoryRouter initialEntries={[at]}><QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{ui}</QueryClientProvider></MemoryRouter>);
const nop = () => {};
let answers: Record<string, unknown> = {};
beforeEach(() => { rpc.mockReset(); answers = {}; rpc.mockImplementation((n: string) => Promise.resolve({ data: answers[n] ?? { ok: true }, error: null })); });
const calls = (n: string) => rpc.mock.calls.filter((c) => c[0] === n).map((c) => c[1]);

describe("PER4, à définir ou définie", () => {
  it("une arrivée ne redemande rien à qui a déjà donné ses jours", () => {
    expect(hasAnswered(room())).toBe(true);
    expect(hasAnswered(room({ answered: ["a"] }))).toBe(false);
  });
  it("tout le monde a répondu sans jour commun : aucun délai annoncé", () => {
    expect(waitingFor(room({ vote_ends_at: "2027-01-01T10:00:00Z" }))).toContain("ne se croisent pas");
    expect(waitingFor(room({ answered: ["me", "a"] }))).toContain("Dès que tout le monde a répondu");
  });
  it("définie : la taille compte les inscrits, les autres suivent la conversation", () => {
    const r = room({ status: "dated", captain: "a", taken: 2, going: ["a", "me"], outing });
    expect(peopleLine(r)).toBe("Capitaine : Claire. Deux personnes y vont. Quatre places à prendre.");
    expect(whoGoes(r).others.map((x) => x.id)).toEqual(["b"]);
  });
  it("fixer l'heure et le lieu vaut accord : un seul envoi", async () => {
    const done = vi.fn();
    show(<FixPanel room={room({ captain_offered_to_me: true })} onDone={done} onRefused={nop} />);
    expect(screen.getByText(/publiée à votre nom/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Je passe mon tour" })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/quelle heure/), { target: { value: "09:30" } });
    fireEvent.change(screen.getByLabelText(/se retrouve où/), { target: { value: "Gare" } });
    fireEvent.click(screen.getByRole("button", { name: "Fixer la sortie" }));
    await waitFor(() => expect(done).toHaveBeenCalled());
    expect(calls("perron_fix")).toHaveLength(1);
    expect(calls("perron_captain")).toHaveLength(0);
  });
  it("à deux, libérer sa place dit ce qui se passe pour l'autre", async () => {
    show(<Stage room={room({ status: "dated", captain: "a", taken: 2, going: ["a", "me"], outing })} onChanged={nop} onAnswer={nop} onFix={nop} onInvite={nop} />);
    fireEvent.click(screen.getByRole("button", { name: "Ça ne me convient pas" }));
    expect(await screen.findByText(/L'autre personne est prévenue tout de suite/)).toBeInTheDocument();
  });
});

describe("PER4, entrer", () => {
  const idea = { state: "outing", activity: "randonnee", category: "balades", month: "2027-02-01", city: "Lyon", others: 3, perron: null, people: 0,
    outing: { id: "o", slug: "rando-1a2b3c4d", title: "Une randonnée près de Lyon", starts_at: "2027-02-20T08:30:00Z", meeting: "Gare", people: 3, left: 7 } };
  it("l'accueil propose la sortie déjà définie, ou un autre jour", async () => {
    answers.perron_idea = idea;
    show(<PerronInvite space="sitter" />);
    expect(await screen.findByText(/Trois personnes y vont, sept places à prendre/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Je viens" })).toHaveAttribute("href", "/sorties/rando-1a2b3c4d");
    fireEvent.click(screen.getByRole("button", { name: "Un autre jour" }));
    await waitFor(() => expect(calls("perron_other_day")).toHaveLength(1));
  });
  it("« Ça me dit » sur une sortie déjà prévue : la date d'abord, puis un autre jour", async () => {
    answers.perron_say_yes = { ok: true, state: "dated", outing_slug: "rando-1a2b3c4d", starts_at: "2027-02-20T08:30:00Z", meeting: "Gare", left: 2 };
    answers.perron_other_day = { ok: true, state: "waiting", slug: "x" };
    show(<WishPanel today="2026-12-30" path="/sorties" activity="randonnee" me={{ city: "Lyon", near: true }} />);
    fireEvent.click(screen.getByRole("button", { name: "Ça me dit" }));
    expect(await screen.findByText("Une sortie est déjà prévue.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Je préfère un autre jour" }));
    expect(await screen.findByText("C'est noté.")).toBeInTheDocument();
  });
  it("arrêter les rappels depuis l'email : un geste, et seulement les groupes", async () => {
    show(<SortiesAlertes />, `/sorties/alertes?groupes=1&token=${"a".repeat(40)}`);
    expect(rpc).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Arrêter les rappels" }));
    expect(await screen.findByText("C'est arrêté")).toBeInTheDocument();
    expect(calls("group_news_set_by_token")[0]).toMatchObject({ p_enabled: false });
    expect(calls("outing_alerts_set_by_token")).toHaveLength(0);
  });
});

describe("PER4, les emails", () => {
  const base: GroupMail = { firstName: "Inès", link: "https://guardiens.fr/perron/x", activity: "randonnee", title: "Une randonnée près de Lyon en février 2027", month: "2027-02", place: "près de Lyon", people: [{ firstName: "Nadia", captain: true }],
    outing: { date: "2027-02-20", hour: "9 h 30", place: "Gare", left: 1 }, days: [{ day: "2027-02-13", names: ["Loïc"] }], headline: "Nadia a un empêchement", closes: "2027-02-28", canPostpone: true, count: 4, authors: ["Loïc", "Nadia"], voted: true, why: "un contenu déplacé", excerpt: "x" };
  const kinds: GroupKind[] = ["formed", "no_day", "offer", "dated", "relay", "alone", "hidden", "remind", "messages", "closing"];
  it("chaque email dit une chose, mène au site, et respecte la charte", () => {
    for (const kind of kinds) for (const d of [{ ...base, kind }, { kind }]) {
      const c = groupCopy(d);
      const all = [c.subject, c.preview, c.heading, ...c.lines, c.note ?? "", c.cta.label].join(" ");
      expect(c.subject.length, kind).toBeGreaterThan(5);
      expect(all, kind).not.toMatch(/undefined|NaN|[\u2013\u2014!']|perron/);
      expect(c.cta.href, kind).toMatch(/^https:\/\/guardiens\.fr\//);
    }
  });
  it("les phrases s'accordent", () => {
    expect(groupCopy({ ...base, kind: "formed" }).subject).toBe("Nadia aussi veut partir en randonnée en février");
    expect(groupCopy({ ...base, kind: "dated" }).subject).toBe("C’est fixé : samedi 20 février, 9 h 30");
    expect(groupCopy({ ...base, kind: "dated", going: false }).lines[0]).toContain("Il reste une place");
    expect(groupCopy({ ...base, kind: "remind" }).lines[0]).toContain("Loïc a donné les siens");
    expect(groupCopy({ ...base, kind: "closing" }).heading).toBe("On garde l’idée pour mars ?");
    expect(groupCopy({ ...base, kind: "closing", month: "2027-12" }).heading).toBe("On garde l’idée pour janvier ?");
  });
  it("mêmes activités et mêmes familles que le site, une aquarelle pour chacune", () => {
    const named = PERRON_FAMILIES.flatMap((f) => f.activities) as NamedActivity[];
    expect(Object.keys(GROUP_VERBS).sort()).toEqual([...named].sort());
    for (const a of named) { expect(GROUP_VERBS[a]).toBe(activityVerb(a)[0].toLowerCase() + activityVerb(a).slice(1)); expect(groupArt(a)).toBe(familyOf(a).key); }
    for (const f of PERRON_FAMILIES) expect(existsSync(`public/email/art/sortie-${f.key}.png`)).toBe(true);
  });
  it("les rappels ont leur arrêt, les autres partent toujours", () => {
    expect([EMAIL_CATEGORY_MAP["group-update"], EMAIL_CATEGORY_MAP["group-news"]]).toEqual(["transactional", "alert"]);
    expect(groupStopUrl("https://guardiens.fr/unsubscribe?token=abc")).toBe("https://guardiens.fr/sorties/alertes?groupes=1&token=abc");
    expect(read("supabase/functions/send-transactional-email/index.ts")).toContain("templateName === GROUP_NEWS_TEMPLATE ? '&scope=group'");
    const stop = read("supabase/functions/handle-email-unsubscribe/index.ts");
    expect(stop.indexOf("if (scope === 'group')")).toBeLessThan(stop.indexOf("scope !== 'outing'"));
    const at = (iso: string) => decideDeferral({ now: new Date(iso), templateName: "group-news", category: "alert", hourSentAt: [], daySentAt: [], alertDaySentAt: ["2026-12-30T08:00:00Z"], alertWeekSentAt: ["2026-12-30T08:00:00Z"] }).action;
    expect([at("2026-12-30T12:00:00Z"), at("2026-12-30T23:00:00Z")]).toEqual(["send", "defer"]);
  });
  it("le mardi : les groupes rejoignent l'email existant, un seul envoi par personne", () => {
    const row = (id: string, n: number) => ({ user_id: id, email: `${id}@x.fr`, first_name: id, city: "Lyon", radius_km: 30, nb_nouvelles: n, missions: [{ id: "m" }] });
    const g = (id: string, fresh: number) => ({ user_id: id, email: `${id}@x.fr`, first_name: id, city: "Lyon", fresh, groups: [{ title: "x" }] });
    const plan = withGroups([row("a", 0), row("b", 1)], [g("a", 1), g("c", 0)]);
    expect(plan.map((r) => [r.user_id, newsOf(r)])).toEqual([["a", 1], ["b", 1], ["c", 0]]);
    expect(withGroups([row("a", 0)], [])).toEqual([row("a", 0)]);
  });
});

it("les deux copies de la migration sont identiques, sans tâche planifiée", () => {
  const sql = read("scripts/db/a-appliquer/per4.sql");
  expect(read("drizzle/migrations/0296_per4_groupe_emails.sql")).toBe(sql);
  expect(sql).not.toMatch(/cron\./);
});
