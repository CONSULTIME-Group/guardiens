import { describe, expect, it } from "vitest";
import {
  cleanPrepCity, isEntraideNext, prepDestination, prepChoices, prepText, prepWhen, cleanPrepFree, prepSubject, readPrepAnswers, readPreparedTarget,
  readSitPrep, writePrepAnswers, type PrepAnswers, type PrepKind,
} from "@/lib/visitorPrep";
import { sanitizeRedirect } from "@/lib/safeRedirect";
import { readFormPrefill } from "@/lib/formPrefill";
import { readOutingPrefill } from "@/lib/outingPrefill";
import { detectSignupIntent } from "@/lib/signupIntent";
import { isStartedRequest } from "@/lib/arrivalDoors";
import { hasMoneyMention, selfOfferSitterSignals } from "@/lib/missionContentGuards";
import { NEED_DESC_MIN } from "@/lib/depEntraide";
import { homeCtaTarget } from "@/components/landing/homeCta";
import { HOME_VARIANT_KEY, HOME_VARIANT_SCRIPT, HOME_WORDING_KEY } from "@/lib/homeVariant";
import { homeInvite, sceneStart } from "@/lib/homeInvite";

const KINDS: PrepKind[] = ["maison", "aide", "sortie"];
const all = (): Array<[PrepKind, PrepAnswers]> => KINDS.flatMap((k) =>
  [[], ...[true, false].flatMap((w) => prepChoices(k, w)).map((o) => o.key.split("."))].flatMap((what) =>
    [null, ...prepWhen(k, "2026-12-25").map((o) => o.key)].flatMap((when) =>
      ["", "Le Puy-en-Velay", "Saint-Jean-d'Angély"].flatMap((city) => [[k, { what, when, city }], [k, { what: [], when, city, free: "Piano à accorder" }]] as Array<[PrepKind, PrepAnswers]>))));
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
    for (const [kind, a] of all()) {
      const back = readPrepAnswers(kind, writePrepAnswers(new URLSearchParams(), a));
      expect({ ...back, what: [...back.what].sort() }).toEqual({ ...a, what: [...a.what].sort() });
    }
    expect(readPrepAnswers("aide", new URLSearchParams("quoi=enfants&quand=hier&ville=%3Cb%3E69%26"))).toEqual({ what: [], when: null, city: "B" });
  });

  it("commune : ni symbole ni chiffre, longueur bornée", () => {
    expect(cleanPrepCity("  L'Isle-d'Abeau (38) & % # ")).toBe("L'Isle-d'Abeau");
    expect(cleanPrepCity("a".repeat(90)).length).toBeLessThanOrEqual(50);
    expect(cleanPrepCity(null)).toBe("");
  });

  it("une saison passée disparaît, l'hiver se déneige et l'été s'arrose", () => {
    expect(prepWhen("maison", "2026-12-25").length).toBe(4);
    expect(prepWhen("maison", "2099-01-01").map((o) => o.key)).toEqual(["plus_tard"]);
    expect(prepChoices("aide", true)[0].label).toBe("Allée à déneiger");
    expect(prepChoices("aide", false)[0].label).toBe("Potager à arroser");
  });

  it("le titre nomme la chose à faire, jamais une personne cherchée ni un moment qui passe", () => {
    expect(prepSubject("maison", { what: ["maison", "chien", "chat"], when: null, city: "" })).toBe("Maison, chien et chat à garder");
    expect(prepText("maison", { what: ["maison", "chat"], when: "hiver", city: "Le Havre" }).title).toBe("Maison et chat à garder au Havre");
    for (const [kind, a] of all()) {
      const { title, text } = prepText(kind, a);
      expect(`${title} ${text}`).not.toMatch(/cherche quelqu|compagnie|rencontre/i);
      expect(title).not.toMatch(/week-end|semaine|mois-ci|convenir/i);
    }
  });

  it("« Autre chose » : le texte de la personne, nettoyé, voyage jusqu'au formulaire", () => {
    expect(cleanPrepFree("  piano <b>à accorder ? & 100 % ")).toBe("Piano b à accorder 100");
    expect(cleanPrepFree("x".repeat(200)).length).toBe(60);
    const p = qs(prepDestination("sortie", { what: [], when: null, city: "Lyon", free: "Soirée tricot" }));
    expect(readOutingPrefill(p)).toMatchObject({ title: "Soirée tricot à Lyon", category: "autre" });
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

describe("ALM12 : l'entrée et le texte de l'accueil", () => {
  const run = (o: { search?: string; ua?: string; stored?: Record<string, string>; random?: number[] }) => {
    const store: Record<string, string> = { ...o.stored };
    const attrs: Record<string, string> = {};
    const draws = [...(o.random ?? [0, 0])];
    new Function("location", "navigator", "localStorage", "Math", "document", HOME_VARIANT_SCRIPT)(
      { search: o.search ?? "" }, { userAgent: o.ua ?? "Mozilla/5.0 iPhone" },
      { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => { store[k] = v; } },
      { random: () => draws.shift() ?? 0 }, { documentElement: { setAttribute: (k: string, v: string) => { attrs[k] = v; } } });
    return { v: attrs["data-home-variant"], w: attrs["data-home-texte"], store };
  };
  it("deux tirages croisés, gardés sur l'appareil", () => {
    expect(run({ random: [0.49, 0.49] })).toMatchObject({ v: "heros", w: "image", store: { [HOME_VARIANT_KEY]: "heros", [HOME_WORDING_KEY]: "image" } });
    expect(run({ random: [0.49, 0.5] })).toMatchObject({ v: "heros", w: "envie" });
    expect(run({ random: [0.5, 0.49] })).toMatchObject({ v: "pastille", w: "image" });
    expect(run({ random: [0, 0], stored: { [HOME_VARIANT_KEY]: "pastille", [HOME_WORDING_KEY]: "envie" } })).toMatchObject({ v: "pastille", w: "envie" });
  });
  it("un robot garde l'accueil ordinaire, l'adresse montre une version sans fausser le tirage", () => {
    expect(run({ ua: "Googlebot/2.1" })).toEqual({ v: "aucune", w: "image", store: {} });
    expect(run({ search: "?alma=1" })).toEqual({ v: "heros", w: "image", store: {} });
    expect(run({ search: "?alma=pastille&texte=envie" })).toEqual({ v: "pastille", w: "envie", store: {} });
  });
  it("huit invitations courtes, à la première personne, sans mot de rencontre", () => {
    const seen = new Set<string>();
    for (const scene of ["garde", "entraide", "sortie", "balade"] as const) for (const w of ["image", "envie"] as const) for (const winter of [true, false]) {
      const t = homeInvite(scene, w, winter);
      seen.add(t);
      expect(t).toMatch(/^J[e']/);
      expect(t.length).toBeLessThanOrEqual(29);
      expect(t).not.toMatch(/quelqu'un|compagnie|rencontr/i);
      expect(prepText(sceneStart(scene, winter).kind, sceneStart(scene, winter).answers).title.length).toBeGreaterThan(9);
    }
    expect(seen.size).toBe(9);
  });
});
