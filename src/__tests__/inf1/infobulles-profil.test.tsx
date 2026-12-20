/**
 * Verrou du lot INF1 (20/12/2026) : infobulles du profil public.
 * Fiche : claude/lots/inf1-infobulles-profil-public-20-decembre-2026.md.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import ProfileHero, { type ProfileHeroProps } from "@/components/profile/ProfileHero";
import FranceStampsMap, { mapHitRadius, mapPointText } from "@/components/keys/FranceStampsMap";
import { GradeBadgeOnPhoto, gradeBadgeLabel, gradeInfoText } from "@/components/keys/GradeInfo";
import { SitterDailyCard } from "@/components/profile/sitter/SitterV2Sections";
import { cardConditionSentence, cardInfoText, cardTriggerLabel, withCardConditions } from "@/lib/keysCardInfo";
import { ANIMAL_SPOT_GROUPS, animalSpotGroups, groupSitterSkills } from "@/lib/sitterSkillGroups";
import { HERO_BANK } from "@/lib/heroBank";
import { getMobileByIndex } from "@/lib/heroBankMobile";

vi.mock("@/components/profile/ResponsivenessBadge", () => ({ default: () => null }));
vi.mock("@/components/shared/FavoriteButton", () => ({ default: () => null }));
afterEach(cleanup);

const read = (p: string) => readFileSync(resolve(__dirname, "../../..", p), "utf8");

const heroProps: ProfileHeroProps = {
  facet: "sitter", id: "inf1", firstName: "jeremie", city: "Lyon",
  avatarUrl: null, heroDesktop: HERO_BANK[56], heroMobile: getMobileByIndex(56) ?? HERO_BANK[56],
  heroAnchor: "center", isOwnProfile: false, onOpenHeroPicker: vi.fn(),
  onOpenAvatarLightbox: vi.fn(), hasAvatarLightbox: true, isAvailable: true,
  avgRating: 5, reviewCount: 1, statutGardien: null, identityVerified: true,
  hasActiveSubscription: false, emergencyActive: false, cta: { kind: "unauthenticated", signupHref: "/auth" },
  grade: { level: 6, commune: "Lyon" },
  cards: [
    { code: "longues_vacances", titre: "Les longues vacances", condition: "Une garde de plus de 2 semaines" },
    { code: "lettre_de_reponse", titre: "La lettre de réponse", condition: "Chaque candidat d'une annonce a sa réponse sous 72 h" },
    { code: "quatre_saisons", titre: "Les quatre saisons", condition: null },
  ],
};

describe("textes des cartes", () => {
  it("la condition devient une phrase, apostrophe comprise", () => {
    expect(cardConditionSentence("Une garde de plus de 2 semaines")).toBe("Une garde de plus de 2 semaines.");
    expect(cardConditionSentence("première garde réalisée")).toBe("Première garde réalisée.");
    expect(cardConditionSentence("Chaque candidat d'une annonce a sa réponse sous 72 h")).toBe("Chaque candidat d'une annonce a sa réponse sous 72 h.");
    expect(cardConditionSentence("Déjà une phrase.")).toBe("Déjà une phrase.");
    expect(cardConditionSentence("  ")).toBeNull();
    expect(cardConditionSentence(null)).toBeNull();
  });

  it("la bulle nomme le membre et dit son choix", () => {
    const info = cardInfoText({ code: "x", titre: "La nappe", condition: "Premier repas partagé" }, "jeremie");
    expect(info).toEqual({
      title: "La nappe",
      condition: "Premier repas partagé.",
      line: "Les cartes racontent ce que Jeremie a déjà fait sur Guardiens. Jeremie a choisi de montrer celle-ci.",
    });
    expect(cardInfoText({ code: "x", titre: "La nappe" }, "").line).toMatch(/^Les cartes racontent ce que Ce membre/);
    expect(cardTriggerLabel({ code: "x", titre: "La nappe" })).toBe("Carte « La nappe », voir comment elle se gagne");
  });

  it("le catalogue complète les cartes, une carte inconnue reste sans condition", () => {
    expect(withCardConditions([{ code: "a", titre: "A" }, { code: "b", titre: "B" }], { a: "Cond A" })).toEqual([
      { code: "a", titre: "A", condition: "Cond A" },
      { code: "b", titre: "B", condition: null },
    ]);
    expect(withCardConditions([{ code: "a", titre: "A" }], null)[0].condition).toBeNull();
  });
});

describe("pastille du grade sur la photo", () => {
  it("devient un bouton nommé qui ouvre la bulle du grade", () => {
    render(<MemoryRouter><GradeBadgeOnPhoto level={6} city="Lyon" firstName="Jeremie" /></MemoryRouter>);
    const btn = screen.getByRole("button", { name: gradeBadgeLabel(6, "Lyon") });
    expect(btn.getAttribute("aria-label")).toBe("Grade : Maire de cœur de Lyon, voir ce qu'il montre");
    fireEvent.click(btn);
    const bubble = screen.getByTestId("grade-photo-bubble");
    expect(bubble.textContent).toContain(gradeInfoText(6, "Jeremie"));
    expect(screen.getByRole("link", { name: "Les grades Guardiens" })).toHaveAttribute("href", "/grades");
  });

  it("ne laisse plus passer les clics à la photo, rien sous le grade public", () => {
    const src = read("src/components/keys/GradeInfo.tsx");
    expect(src).not.toMatch(/pointer-events-none absolute -bottom-1/);
    const { container } = render(<MemoryRouter><GradeBadgeOnPhoto level={1} city="Lyon" /></MemoryRouter>);
    expect(container.innerHTML).toBe("");
  });
});

describe("profil public", () => {
  it("chaque carte ouvre sa condition, la photo s'agrandit toujours", () => {
    const openPhoto = vi.fn();
    render(<MemoryRouter><ProfileHero {...heroProps} onOpenAvatarLightbox={openPhoto} /></MemoryRouter>);
    fireEvent.click(screen.getByRole("button", { name: /Carte « Les longues vacances »/ }));
    const bubble = screen.getByTestId("hero-card-bubble-longues_vacances");
    expect(bubble.textContent).toContain("Une garde de plus de 2 semaines.");
    expect(bubble.textContent).toContain("Jeremie a choisi de montrer celle-ci.");
    fireEvent.click(screen.getByRole("button", { name: /Agrandir la photo/ }));
    expect(openPhoto).toHaveBeenCalledTimes(1);
  });

  it("une carte sans condition lue garde sa phrase, une seule bulle à la fois", () => {
    render(<MemoryRouter><ProfileHero {...heroProps} /></MemoryRouter>);
    fireEvent.click(screen.getByRole("button", { name: /Carte « Les quatre saisons »/ }));
    expect(screen.getByTestId("hero-card-bubble-quatre_saisons").textContent).toContain("Les cartes racontent");
    fireEvent.click(screen.getByRole("button", { name: /^Grade : Maire de cœur/ }));
    expect(screen.queryByTestId("hero-card-bubble-quatre_saisons")).toBeNull();
    expect(screen.getByTestId("grade-photo-bubble")).toBeTruthy();
  });

  it("la pastille reçoit le prénom du membre", () => {
    expect(read("src/components/profile/ProfileHero.tsx")).toMatch(/<GradeBadgeOnPhoto level=\{p\.grade\?\.level\} city=\{p\.grade\?\.commune\} firstName=\{p\.firstName\} \/>/);
    expect(read("src/hooks/useKeysRewards.ts")).toMatch(/from\("keys_cards"\)\.select\("code, condition_text"\)/);
  });
});

describe("carte de France", () => {
  const stamps = [
    { commune: "Montpellier", region: "occitanie", lat: 43.61, lng: 3.88 },
    { commune: "Quimper", region: "bretagne", lat: 48, lng: -4.1 },
  ];

  it("zone de toucher de 44 px quelle que soit la largeur", () => {
    expect(mapHitRadius(260)).toBe(89);
    expect(mapHitRadius(340)).toBe(68);
    expect(mapPointText("Nantes", "pays_de_la_loire")).toEqual({ title: "Pays de la Loire", line: "Nantes", label: "Nantes, Pays de la Loire" });
    expect(mapPointText("Papeete", null)).toEqual({ title: null, line: "Papeete", label: "Papeete" });
  });

  it("chaque point se nomme et s'ouvre au clavier", () => {
    render(<FranceStampsMap stamps={stamps} size={260} />);
    const points = screen.getAllByRole("button");
    expect(points.map((p) => p.getAttribute("aria-label"))).toEqual(["Montpellier, Occitanie", "Quimper, Bretagne"]);
    fireEvent.keyDown(points[1], { key: "Enter" });
    expect(screen.getByTestId("map-point-bubble").textContent).toContain("Quimper");
  });
});

describe("Animaux gardés", () => {
  it("seules les gouaches d'animaux, chacune nommée", () => {
    expect([...ANIMAL_SPOT_GROUPS].sort()).toEqual(["chats", "chiens", "ferme"]);
    render(
      <MemoryRouter>
        <SitterDailyCard
          firstName="Jeremie"
          presence=""
          rows={[{ label: "Animaux gardés", text: "Tous les animaux", spots: [{ src: "/a.webp", label: "Chiens", detail: "Promenades, éducation canine" }] }]}
        />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Chiens" }));
    expect(screen.getByTestId("daily-spot-bubble").textContent).toBe("ChiensPromenades, éducation canine.");
    expect(read("src/pages/PublicSitterProfile.tsx")).toMatch(/animalSpotGroups\(skillGroups, animalTypes\)/);
  });

  it("jardin, maison et soins restent hors des animaux ; « Tous » montre les trois", () => {
    const { groups } = groupSitterSkills({ animalTypes: ["Chiens"], competences: ["Arrosage plantes", "Bricolage", "Promenade chiens"] });
    expect(animalSpotGroups(groups, ["Chiens"]).map((g) => [g.key, g.detail])).toEqual([["chiens", "Promenades"]]);
    const tous = groupSitterSkills({ animalTypes: ["tous"], competences: ["Soins chats", "Tonte et entretien jardin"] });
    expect(animalSpotGroups(tous.groups, ["tous"]).map((g) => [g.key, g.detail])).toEqual([
      ["chats", "Soins des chats"], ["chiens", ""], ["ferme", ""],
    ]);
  });
});

describe("textes du lot", () => {
  it("aucun tiret cadratin ni demi-cadratin", () => {
    for (const f of ["src/lib/keysCardInfo.ts", "src/components/keys/InfoBubble.tsx", "src/components/keys/FranceStampsMap.tsx"]) {
      expect(read(f)).not.toMatch(/[\u2013\u2014]/);
    }
  });
});
