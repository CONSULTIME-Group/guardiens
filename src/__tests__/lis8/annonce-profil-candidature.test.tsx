import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { render, screen, fireEvent } from "@testing-library/react";
import LookFold from "@/components/look/LookFold";
import { SitterLookEssentials, lookSkillsMoreLabel, LOOK_SKILLS_FIRST } from "@/components/look/SitterLookEssentials";
import { applicationIdeas } from "@/lib/applicationIdeas";

const read = (p: string) => readFileSync(p, "utf8");

describe("LIS8 · repli commun", () => {
  it("une ligne qui dit son contenu, le contenu reste dans la page et s'ouvre au toucher", () => {
    render(<LookFold id="x" title="Où c'est" sub="Bègles"><p>Carte</p></LookFold>);
    const btn = screen.getByRole("button", { name: /Où c'est/ });
    expect(btn.getAttribute("aria-expanded")).toBe("false");
    expect(screen.getByText("Carte", { selector: "p" }).closest("[hidden]")).not.toBeNull();
    fireEvent.click(btn);
    expect(btn.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText("Carte").closest("[hidden]")).toBeNull();
  });
});

describe("LIS8 · fiche annonce au téléphone", () => {
  const src = read("src/components/sits/PublicSitView.tsx");
  it("un seul bouton : la carte d'action de la colonne s'efface quand la barre fixée existe", () => {
    expect(src).toContain("const lookStickyCta = lookPhone && accepting && !isClosed && !capReached");
    expect(src).toContain('className={lookStickyCta ? "hidden"');
    expect(src).toContain("{!isAuthenticated && !lookPhone && (");
  });
  it("en haut : lieu, période, mot du propriétaire, animaux en photos rondes, la maison", () => {
    expect(src).toContain('data-testid="sit-look-facts"');
    expect(src).toContain('data-testid="sit-look-owner"');
    expect(src).toContain('data-testid="sit-look-pets"');
    expect(src).toContain('data-testid="sit-look-house"');
  });
  it("le visiteur garde « Déjà membre ? Se connecter » sous le bouton peint", () => {
    expect(src).toContain('data-testid="sit-look-login"');
    expect(src).toContain('pinceauProps(t("sit_detail.cta_signup"))');
  });
  it("le détail se replie (maison, quotidien, cadre, avis, lieu)", () => {
    for (const id of ['fold("maison"', 'fold("quotidien"', 'fold("cadre"', 'fold("avis"', 'fold("lieu"']) expect(src).toContain(id);
  });
  it("vue gardien connecté : carte d'action simple retirée au téléphone, détail replié", () => {
    const sv = read("src/components/sits/views/SitterSitView.tsx");
    expect(sv).toContain("if (lookPhone && plainApply && !showIdentityInvite) return null;");
    expect(sv).toContain('lookFold("garde", "Tout sur la garde"');
    expect(sv).toContain("{!lookPhone && <SitFooterReassurance />}");
  });
});

describe("LIS8 · profil gardien au téléphone", () => {
  it("animaux gardés en une phrase, quatre savoir-faire, le reste au toucher", () => {
    render(<SitterLookEssentials animals="Chiens, chats" skills={["A", "B", "C", "D", "E", "F", "A"]} />);
    expect(screen.getByText("Chiens, chats")).toBeTruthy();
    expect(screen.getAllByRole("listitem").length).toBe(LOOK_SKILLS_FIRST);
    fireEvent.click(screen.getByRole("button", { name: "Voir ses 2 autres savoir-faire" }));
    expect(screen.getAllByRole("listitem").length).toBe(6);
    expect(lookSkillsMoreLabel(1)).toBe("Voir son autre savoir-faire");
  });
  it("quotidien, parcours, avis, entraide et photos repliés ; le grand appel vert reste pour l'ordinateur", () => {
    const src = read("src/pages/PublicSitterProfile.tsx");
    expect(src).toContain('<LookFold id="quotidien"');
    expect(src).toContain('<LookFold id="parcours"');
    expect(src).toContain('lookWrap("avis"');
    expect(src).toContain('lookWrap("entraide"');
    expect(src).toContain("lookWrapGallery(!hasSession ?");
    expect(src).toContain("{(!lookPhone || (isOwner && !isOwn)) && <div className=\"order-6");
  });
});

describe("LIS8 · candidature au téléphone", () => {
  it("des débuts de phrase que le gardien complète, les dates de l'annonce quand elles sont connues", () => {
    const ideas = applicationIdeas("22 juillet", "21 août");
    expect(ideas.map((i) => i.label)).toEqual(["Comment je viens", "Mes disponibilités", "Mon expérience"]);
    expect(ideas[1].text).toBe("Je suis disponible du 22 juillet au 21 août.");
    expect(applicationIdeas(null, null)[1].text).toBe("Je suis disponible ");
  });
  it("écran plein au prénom, Alma en lien, aperçu replié, un bouton peint, sans « Annuler »", () => {
    const src = read("src/components/sits/ApplicationModal.tsx");
    expect(src).toContain("Votre message à {ownerName}");
    expect(src).toContain('data-testid="application-look-alma"');
    expect(src).toContain('<LookFold id="apercu"');
    expect(src).toContain('pinceauProps("Envoyer ma candidature")');
    expect(src).toContain("{affinity && !lookPhone && (");
    expect(src).toContain("const draftWithAlma = async () =>");
  });
});
