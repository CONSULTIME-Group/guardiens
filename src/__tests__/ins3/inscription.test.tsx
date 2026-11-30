import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { webcrypto, createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { render, screen, fireEvent, cleanup, waitFor, act } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { isBreachedPassword, PASSWORD_RULE, BREACHED_PASSWORD_MESSAGE } from "@/components/auth/breachedPassword";
import "@/i18n";

const mocks = vi.hoisted(() => ({ register: vi.fn(async () => ({ user: null, session: null })), track: vi.fn() }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: null, register: mocks.register }) }));
vi.mock("@/hooks/useFeatureFlag", () => ({ useFeatureFlag: () => ({ enabled: true, loading: false, appliesSince: "2026-10-01T00:00:00Z" }) }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: vi.fn(async () => ({ data: null })) } }));
vi.mock("@/integrations/lovable", () => ({ lovable: { auth: { signInWithOAuth: vi.fn() } } }));
vi.mock("@/lib/analytics", () => ({ trackEvent: mocks.track, trackEventWithUserId: vi.fn(), mapSignupError: vi.fn() }));
vi.mock("@/components/auth/AuthIllustrationPanel", () => ({ AuthIllustrationPanel: () => null }));

const password = "Champs!Livre4927";
const hash = createHash("sha1").update(password).digest("hex").toUpperCase();
const response = (text: string) => ({ ok: true, text: async () => text });

beforeEach(() => {
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  vi.stubGlobal("crypto", webcrypto);
  vi.stubGlobal("fetch", vi.fn(async () => response("ABCDEF:0")));
  mocks.register.mockClear(); mocks.track.mockClear();
  localStorage.clear(); sessionStorage.clear();
  Element.prototype.scrollIntoView = vi.fn();
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); });

describe("INS3, contrôle des fuites", () => {
  it("bloque un suffixe trouvé, seul le préfixe SHA-1 part avec Add-Padding", async () => {
    const fetchMock = vi.fn(async () => response(`${hash.slice(5)}:12\r\nPAD:0`));
    vi.stubGlobal("fetch", fetchMock);
    expect(await isBreachedPassword(password)).toBe(true);
    expect(fetchMock).toHaveBeenCalledWith(`https://api.pwnedpasswords.com/range/${hash.slice(0, 5)}`, expect.objectContaining({ headers: { "Add-Padding": "true" }, credentials: "omit", referrerPolicy: "no-referrer" }));
    expect(JSON.stringify(fetchMock.mock.calls)).not.toContain(password);
    expect(JSON.stringify(fetchMock.mock.calls)).not.toContain(hash.slice(5));
  });
  it("laisse passer si le réseau échoue", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("offline"); }));
    expect(await isBreachedPassword(password)).toBe(false);
  });
  it("ignore les suffixes de padding avec zéro occurrence", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => response(`${hash.slice(5)}:0`)));
    expect(await isBreachedPassword(password)).toBe(false);
  });
  it("laisse passer exactement après le délai de 3 secondes", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("fetch", vi.fn(() => new Promise(() => {})));
    const check = isBreachedPassword(password);
    await vi.advanceTimersByTimeAsync(3000);
    expect(await check).toBe(false);
  });
});

async function form() {
  const { default: Register } = await import("@/pages/Register");
  render(<MemoryRouter initialEntries={["/inscription?role=owner"]}><Register /></MemoryRouter>);
  const field = await screen.findByLabelText("Mot de passe");
  fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: "ins3@example.invalid" } });
  fireEvent.change(field, { target: { value: password } });
  fireEvent.click(screen.getByRole("checkbox"));
  return field;
}

describe("INS3, formulaire", () => {
  it("affiche la règle avant toute saisie", async () => {
    const { default: Register } = await import("@/pages/Register");
    render(<MemoryRouter initialEntries={["/inscription?role=owner"]}><Register /></MemoryRouter>);
    expect(await screen.findByText(PASSWORD_RULE)).toBeTruthy();
  });
  it("bloque au blur puis à l'envoi sans créer de compte, événement limité à step", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => response(`${hash.slice(5)}:1`)));
    const field = await form();
    fireEvent.blur(field);
    await screen.findByText(BREACHED_PASSWORD_MESSAGE);
    const parent = field.closest("form");
    if (!parent) throw new Error("form missing");
    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("offline after positive result"); }));
    fireEvent.submit(parent);
    await waitFor(() => expect(mocks.track.mock.calls.filter(([name]) => name === "signup_password_breached_blocked")).toHaveLength(2));
    expect(mocks.register).not.toHaveBeenCalled();
    expect(mocks.track).toHaveBeenCalledWith("signup_password_breached_blocked", { source: "/inscription", metadata: { step: 2 } });
  });
  it("envoie lorsque le service est indisponible", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("offline"); }));
    const field = await form();
    const parent = field.closest("form");
    if (!parent) throw new Error("form missing");
    fireEvent.submit(parent);
    await waitFor(() => expect(mocks.register).toHaveBeenCalledTimes(1));
  });
  it("ignore le résultat d'un mot de passe remplacé pendant la vérification", async () => {
    let finish: ((value: ReturnType<typeof response>) => void) | undefined;
    vi.stubGlobal("fetch", vi.fn(() => new Promise((resolve) => { finish = resolve; })));
    const field = await form();
    fireEvent.blur(field);
    await waitFor(() => expect(finish).toBeTypeOf("function"));
    fireEvent.change(field, { target: { value: "Autre!Livre7392" } });
    await act(async () => { finish?.(response(`${hash.slice(5)}:1`)); });
    await waitFor(() => expect(screen.queryByText(BREACHED_PASSWORD_MESSAGE)).toBeNull());
    expect(mocks.register).not.toHaveBeenCalled();
  });
  it("la marge du formulaire suit la hauteur réelle du bandeau au téléphone seulement", () => {
    const css = readFileSync("src/components/auth/registration.css", "utf8");
    expect(css).toContain("@media (max-width: 767px)");
    expect(css).toContain("margin-bottom: var(--cookie-banner-h, 0px)");
    expect(css).toContain("body:has([data-registration])");
  });
});