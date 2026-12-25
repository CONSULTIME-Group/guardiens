import { describe, expect, it } from "vitest";
import {
  cleanPrepCity, isEntraideNext, prepDestination, prepText, prepWhat, prepWhen, readPrepAnswers, readPreparedTarget,
  readSitPrep, togglePrepWhat, writePrepAnswers, type PrepAnswers, type PrepKind,
} from "@/lib/visitorPrep";
import { sanitizeRedirect } from "@/lib/safeRedirect";
import { readFormPrefill } from "@/lib/formPrefill";
import { readOutingPrefill } from "@/lib/outingPrefill";
import { detectSignupIntent } from "@/lib/signupIntent";
import { isStartedRequest } from "@/lib/arrivalDoors";
import { hasMoneyMention, selfOfferSitterSignals } from "@/lib/missionContentGuards";
import { NEED_DESC_MIN } from "@/lib/depEntraide";
import { homeCtaTarget } from "@/components/landing/homeCta";
import { HOME_VARIANT_SCRIPT } from "@/lib/homeVariant";

const KINDS: PrepKind[] = ["maison", "aide", "sortie"];
const all = (): Array<[PrepKind, PrepAnswers]> => KINDS.flatMap((k) =>
  [[], ...prepWhat(k).map((o) => [o.key])].flatMap((what) =>
    [null, ...prepWhen(k, "2026-12-25").map((o) => o.key)].flatMap((when) =>
      ["", "Le Puy-en-Velay", "Saint-Jean-d'Angély"].map((city) => [k, { what, when, city }] as [PrepKind, PrepAnswers]))));
const qs = (url: string) => new URLSearchParams(url.split("?")[1]);

describe("ALM11 : ce qu'Alma prépare avant l'inscription", () => {
  it("le texte montré est celui que le formulaire reçoit, y compris après l'inscription", () => {
    for (const [kind, a] of all()) {
      const shown = prepText(kind, a);
      const dest = prepDestination(kind, a);
      const back = sanitizeRedirect(qs(homeCtaTarget(dest, false)).get("redirect"));
      expect(back, dest).toBeTruthy();
      const p = qs(back!);
      if (kind === "maison") {
        const t = readSitPrep(p)!;
        expect(t.title).toBe(shown.title);
        expect(`${t.absenceReason} ${t.sitterExpectations}`).toBe(shown.text);
      } else {
        // Lu par les vrais lecteurs des deux formulaires, avec leurs plafonds.
        const form = kind === "aide" ? readFormPrefill(p, { titleMax: 80, descriptionMax: 1000 }) : readOutingPrefill(p);
        expect(form.title).toBe(shown.title);
        expect(form.description).toBe(shown.text);
        if (kind === "sortie") expect((form as { category?: string }).category).toBeTruthy();
      }
      expect(readPreparedTarget(back)).toEqual({ kind, title: shown.title });
      expect(back!.split("?")[0]).toBe(dest.split("?")[0]);
    }
  });

  it("aucun texte ne porte un mot écarté, un tiret long ou une promesse de prix", () => {
    for (const [kind, a] of all()) {
      const { title, text } = prepText(kind, a);
      expect(`${title} ${text}`).not.toMatch(/[\u2013\u2014]|voisin|offert|gratuit|undefined|null|\s\s|\.\.|[?&%#+]/i);
      expect(text.length).toBeGreaterThanOrEqual(50);
      expect(title.length).toBeLessThanOrEqual(80);
    }
  });

  it("une demande préparée passe les minimums et les garde-fous du formulaire", () => {
    for (const [kind, a] of all()) if (kind === "aide") {
      const { title, text } = prepText(kind, a);
      expect(isStartedRequest(qs(prepDestination(kind, a)), title, text, { title: 10, description: NEED_DESC_MIN }), title).toBe(true);
      expect(hasMoneyMention(title, text, null), title).toBe(false);
      expect(selfOfferSitterSignals(title, text), title).toBeNull();
    }
  });

  it("les réponses reviennent telles quelles depuis l'adresse, l'inconnu est ignoré", () => {
    for (const [kind, a] of all()) expect(readPrepAnswers(kind, writePrepAnswers(new URLSearchParams(), a))).toEqual(a);
    expect(readPrepAnswers("aide", new URLSearchParams("quoi=enfants&quand=hier&ville=%3Cb%3E69%26"))).toEqual({ what: [], when: null, city: "B" });
  });

  it("commune : ni symbole ni chiffre, longueur bornée", () => {
    expect(cleanPrepCity("  L'Isle-d'Abeau (38) & % # ")).toBe("L'Isle-d'Abeau");
    expect(cleanPrepCity("a".repeat(90)).length).toBeLessThanOrEqual(50);
    expect(cleanPrepCity(null)).toBe("");
  });

  it("une saison passée disparaît, une seule réponse hors maison", () => {
    expect(prepWhen("maison", "2026-12-25").length).toBe(4);
    expect(prepWhen("maison", "2099-01-01").map((o) => o.key)).toEqual(["plus_tard"]);
    expect(togglePrepWhat("maison", ["chien"], "jardin")).toEqual(["jardin", "chien"]);
    expect(togglePrepWhat("maison", ["chien"], "chien")).toEqual([]);
    expect(togglePrepWhat("aide", ["courses"], "trajet")).toEqual(["trajet"]);
  });

  it("une autre page ne passe jamais pour une préparation", () => {
    expect(readPreparedTarget("/sits/create?express=1")).toBeNull();
    expect(readPreparedTarget("/annonces?prep=maison")).toBeNull();
    expect(readPreparedTarget("/petites-missions/creer?prep=aide")).toBeNull();
    expect(isEntraideNext("/petites-missions/creer?titre=x")).toBe(true);
    expect(isEntraideNext("/sorties/proposer")).toBe(true);
    expect(isEntraideNext("/petites-missions")).toBe(false);
    expect(isEntraideNext("/sits/create")).toBe(false);
  });

  it("inscription : une demande ou une sortie préparée est reconnue comme entraide", () => {
    const a = { what: [], when: null, city: "Lyon" };
    expect(detectSignupIntent(prepDestination("aide", a))).toBe("entraide");
    expect(detectSignupIntent(prepDestination("sortie", a))).toBe("entraide");
    expect(detectSignupIntent(prepDestination("maison", a))).toBe("owner");
  });
});

describe("ALM11 : version du bouton de l'accueil", () => {
  const run = (o: { search?: string; ua?: string; stored?: string; random?: number }) => {
    const store: Record<string, string> = o.stored ? { guardiens_home_variant: o.stored } : {};
    let attr = "";
    new Function("location", "navigator", "localStorage", "Math", "document", HOME_VARIANT_SCRIPT)(
      { search: o.search ?? "" }, { userAgent: o.ua ?? "Mozilla/5.0 iPhone" },
      { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => { store[k] = v; } },
      { random: () => o.random ?? 0 }, { documentElement: { setAttribute: (_: string, v: string) => { attr = v; } } });
    return { attr, stored: store.guardiens_home_variant };
  };
  it("moitié-moitié, puis toujours la même sur l'appareil", () => {
    expect(run({ random: 0.49 })).toEqual({ attr: "b", stored: "b" });
    expect(run({ random: 0.5 })).toEqual({ attr: "a", stored: "a" });
    expect(run({ stored: "a", random: 0 }).attr).toBe("a");
    expect(run({ stored: "b", random: 0.9 }).attr).toBe("b");
  });
  it("un robot garde le bouton d'origine, ?alma=1 montre Alma sans fausser le tirage", () => {
    expect(run({ ua: "Googlebot/2.1" })).toEqual({ attr: "a", stored: undefined });
    expect(run({ search: "?alma=1" })).toEqual({ attr: "b", stored: undefined });
  });
});
