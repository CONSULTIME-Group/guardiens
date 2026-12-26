/** Lot ALM13c : un nouveau compte garde l'accueil vu et le service choisi, par email comme par Google. */
import { beforeEach, describe, expect, it, vi } from "vitest";
const events = vi.hoisted(() => [] as Array<[string, any]>);
vi.mock("@/lib/analytics", () => ({ trackEvent: (t: string, o: any) => { events.push([t, o]); return Promise.resolve(); } }));
import { __resetBubbleChoiceForTests, bubbleChoice, linkGoogleSignup, linkSignupVisit, rememberBubbleChoice } from "@/lib/homeSignup";
import { HOME_VARIANT_KEY } from "@/lib/homeVariant";
import { setStoredConsent } from "@/lib/cookieConsent";

const NOW = Date.parse("2026-12-26T10:00:00Z");
const google = (created_at: string, provider = "google") => ({ id: "u1", created_at, app_metadata: { provider } });
beforeEach(() => { localStorage.clear(); sessionStorage.clear(); events.length = 0; __resetBubbleChoiceForTests(); });

describe("ALM13c", () => {
  it("par email : version et service, sans identifiant de membre en colonne", () => {
    localStorage.setItem(HOME_VARIANT_KEY, "bulle");
    rememberBubbleChoice("aide");
    linkSignupVisit("u1", "email", "owner");
    expect(events).toEqual([["signup_visit_linked", { anonymous: true, metadata: { signup_user_id: "u1", method: "email", role: "owner", home_variant: "bulle", bubble_choice: "aide" } }]]);
  });
  it("par Google : une fois, et seulement un compte tout neuf", () => {
    localStorage.setItem(HOME_VARIANT_KEY, "avant");
    expect(linkGoogleSignup(google("2026-12-26T09:00:00Z"), NOW)).toBe(false);
    expect(linkGoogleSignup(google("2026-12-26T09:59:00Z", "email"), NOW)).toBe(false);
    expect(linkGoogleSignup(google("2026-12-26T09:59:00Z"), NOW)).toBe(true);
    expect(linkGoogleSignup(google("2026-12-26T09:59:00Z"), NOW)).toBe(false);
    expect(events).toHaveLength(1);
    expect(events[0][1].metadata).toEqual({ signup_user_id: "u1", method: "google", home_variant: "avant", bubble_choice: null });
  });
  it("le service survit au passage par Google seulement après l'accord cookies", () => {
    setStoredConsent("denied", "denied");
    rememberBubbleChoice("maison");
    expect(bubbleChoice()).toBe("maison");
    __resetBubbleChoiceForTests();
    expect(bubbleChoice()).toBeNull();
    setStoredConsent("granted", "denied");
    rememberBubbleChoice("chantier");
    __resetBubbleChoiceForTests();
    expect(bubbleChoice()).toBe("chantier");
  });
});
