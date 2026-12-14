/**
 * Lot VIA1 (14/12/2026) : l'origine de publication (?via=) d'un visiteur qui
 * s'inscrit depuis « Publier ma garde » arrive jusqu'à /sits/create.
 * Mesure J+28 des pages villes : 0 publication sur 24 ne portait d'origine,
 * P2 (« Quand partez-vous ? ») construisait son lien sans elle.
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { arrivalCreateUrl, publishViaFromNext } from "@/lib/arrival";
import { readPublishVia } from "@/lib/formPrefill";
import { ownerPublishHref } from "@/lib/almaVisitorSearch";
import { resolvePostAuthTarget } from "@/lib/postAuthTarget";

describe("origine de publication dans le parcours d'arrivée", () => {
  it("lit via dans la redirection d'origine", () => {
    expect(publishViaFromNext("/sits/create?via=ville")).toBe("ville");
    expect(publishViaFromNext("/sits/create?source=signup&via=guide#x")).toBe("guide");
    expect(publishViaFromNext("/sits/create?via=autre")).toBeNull();
    expect(publishViaFromNext("/sits/create")).toBeNull();
    expect(publishViaFromNext(null)).toBeNull();
  });

  it("P2 ajoute via au lien de l'annonce express, sans rien changer sinon", () => {
    expect(arrivalCreateUrl("plus_tard", "ville")).toBe("/sits/create?express=1&periode=plus_tard&source=signup&via=ville");
    expect(arrivalCreateUrl(null, "annonces")).toBe("/sits/create?express=1&source=signup&via=annonces");
    expect(arrivalCreateUrl(null)).toBe("/sits/create?express=1&source=signup");
  });

  it("de la page ville à /sits/create, via survit à l'inscription, à C4, P1 et P2", () => {
    const signup = new URL(ownerPublishHref(true, "ville"), "https://guardiens.fr");
    const redirect = signup.searchParams.get("redirect");
    expect(redirect).toBe("/sits/create?via=ville");
    // Après confirmation : /bienvenue?next=…, puis C4 et P1 recopient next jusqu'à P2.
    const welcome = new URL(resolvePostAuthTarget("owner", redirect, true), "https://guardiens.fr");
    const next = welcome.searchParams.get("next");
    const create = new URL(arrivalCreateUrl(null, publishViaFromNext(next)), "https://guardiens.fr");
    expect(readPublishVia(create.searchParams)).toBe("ville");
  });

  it("l'écran P2 passe l'origine au lien de création", () => {
    const src = readFileSync("src/pages/arrival/ArriveeDepart.tsx", "utf8");
    expect(src).toMatch(/arrivalCreateUrl\([^;]*publishViaFromNext\(next\)\)/);
  });
});
