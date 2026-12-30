/** Lot RCT1 : une seule carte d'information à la fois, la saison choisie ouvre le bon mois, la formule refusée ne revient pas. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import { execSync } from "node:child_process";
import { HomeCards, TURN_WAIT, useCardTurn } from "@/components/dashboard/shared/HomeCards";
import { homeCardClosed, homeCardShown, nextTurn, type HomeCard, type HomeCardWish } from "@/lib/homeCardTurn";
import { openingMonth } from "@/lib/almaPublish";
import { isAlmaBubbleHiddenOn } from "@/lib/alma/bubbleVisibility";

const Card = ({ name, wish }: { name: HomeCard; wish: HomeCardWish }) => (useCardTurn(name, wish) ? <p>{name}</p> : null);
const all = (w: Partial<Record<HomeCard, HomeCardWish>>) => (
  <HomeCards>{(Object.keys(w) as HomeCard[]).map((k) => <Card key={k} name={k} wish={w[k]!} />)}</HomeCards>
);
const seen = () => screen.getByTestId("home-cards").textContent;
beforeEach(() => { sessionStorage.clear(); vi.useFakeTimers(); });
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe("une carte à la fois", () => {
  it("la visibilité du profil passe avant les notifications et l'application", () => {
    render(all({ application: true, notifications: true, visibilite: true, conditions: false }));
    expect(seen()).toBe("visibilite");
    expect(homeCardShown()).toBe(true);
  });
  it("attend la réponse d'une carte plus importante, puis passe à la suivante si elle tarde", () => {
    render(all({ application: true, notifications: false, visibilite: null, conditions: false }));
    expect(seen()).toBe("");
    act(() => { vi.advanceTimersByTime(TURN_WAIT); });
    expect(seen()).toBe("application");
  });
  it("carte fermée : aucune autre pendant la visite, même après un retour sur l'accueil", () => {
    const v = render(all({ application: true, notifications: false, visibilite: true, conditions: false }));
    v.rerender(all({ application: true, notifications: false, visibilite: false, conditions: false }));
    expect(seen()).toBe(""); expect(homeCardClosed()).toBe(true);
    v.unmount(); render(all({ application: true, notifications: false, visibilite: false, conditions: false }));
    expect(seen()).toBe("");
  });
  it("l'adresse email qui ne répond plus passe devant, même tard", () => {
    expect(nextTurn({ turn: "application", closed: false }, { application: true, email: true }, true).turn).toBe("email");
    expect(nextTurn({ turn: null, closed: true }, { email: true }, true).turn).toBe("email");
  });
  it("hors de la place unique, une carte s'affiche seule", () => {
    render(<Card name="visibilite" wish />);
    expect(screen.getByText("visibilite")).toBeInTheDocument();
  });
});

describe("la saison choisie ouvre le calendrier", () => {
  it.each([
    ["hiver", "2026-12-30", 2027, 2], ["hiver", "2027-01-10", 2027, 2], ["hiver", "2027-03-02", 2027, 3], ["hiver", "2027-04-02", 2028, 2],
    ["printemps", "2026-12-30", 2027, 4], ["printemps", "2027-05-20", 2027, 5], ["ete", "2026-12-30", 2027, 7], ["ete", "2027-08-03", 2027, 8],
    ["plus_tard", "2026-12-30", 2026, 12],
  ] as const)("%s, le %s", (period, today, y, m) => expect(openingMonth(period, today)).toEqual({ y, m }));
});

it("la pastille d'Alma laisse voir les choix de « Publier »", () => expect(isAlmaBubbleHiddenOn("/publier")).toBe(true));

it("« s'installe chez vous » ne s'écrit plus sur le site (Jérémie, 27 et 29/12/2026)", () => {
  const hits = execSync(`grep -rnE "install(e|ent|er) chez (vous|moi)" src --include=*.ts --include=*.tsx --include=*.json --exclude-dir=__tests__ || true`, { encoding: "utf8" })
    .split("\n").filter((l) => l && !/^\S+:\d+:\s*(\*|\/\*|\/\/)/.test(l));
  expect(hits).toEqual([]);
});
