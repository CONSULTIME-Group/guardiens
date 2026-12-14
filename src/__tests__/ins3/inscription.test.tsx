import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { webcrypto, createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { render, screen, fireEvent, cleanup, waitFor, act } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { PASSWORD_RULE } from "@/components/auth/breachedPassword";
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
    expect((await screen.findAllByText(PASSWORD_RULE)).length).toBeGreaterThan(0);
  });
  it("crée le compte avec un mot de passe courant, sans appel au service de fuites", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const field = await form();
    fireEvent.change(field, { target: { value: "azerty123" } });
    fireEvent.blur(field);
    const parent = field.closest("form");
    if (!parent) throw new Error("form missing");
    fireEvent.submit(parent);
    await waitFor(() => expect(mocks.register).toHaveBeenCalledTimes(1));
    expect(JSON.stringify(fetchMock.mock.calls)).not.toContain("pwnedpasswords");
    expect(PASSWORD_RULE).toBe("8 caractères au moins.");
  });
  it("le champ exige 8 caractères au moins", async () => {
    const field = await form();
    expect(field.getAttribute("minLength") ?? field.getAttribute("minlength")).toBe("8");
  });
  it("la marge du formulaire suit la hauteur réelle du bandeau au téléphone seulement", () => {
    const css = readFileSync("src/components/auth/registration.css", "utf8");
    expect(css).toContain("@media (max-width: 767px)");
    expect(css).toContain("margin-bottom: var(--cookie-banner-h, 0px)");
    expect(css).toContain("body:has([data-registration])");
  });
});