// Contenu réel de l'email de relance, rendu hors réseau : cas complet,
// incomplet, liste inconnue, lien vers le bon champ, lecture sur téléphone,
// désinscription et signaux anti-spam.
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { runInNewContext } from "node:vm";
import ts from "typescript";
import * as React from "react";
import * as ReactEmail from "@react-email/components";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { draftReminderUrl, firstDraftAsk, missingDraftItems } from "../../../supabase/functions/_shared/sit-draft-missing";
import { getEmailCategory } from "../../../supabase/functions/_shared/email-categories";

const cache = new Map<string, Record<string, unknown>>();
function loadTsx(file: string): Record<string, any> {
  const abs = resolve(file);
  if (cache.has(abs)) return cache.get(abs)!;
  const exports: Record<string, unknown> = {};
  cache.set(abs, exports);
  const { outputText } = ts.transpileModule(readFileSync(abs, "utf8"), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.React },
  });
  runInNewContext(outputText, {
    exports, console, URL,
    require: (spec: string) => {
      if (spec.startsWith("npm:react@")) return React;
      if (spec.startsWith("npm:@react-email/components")) return ReactEmail;
      if (spec.startsWith(".")) return loadTsx(resolve(dirname(abs), spec));
      throw new Error(`Unexpected import ${spec}`);
    },
  });
  return exports;
}

const { template } = loadTsx("supabase/functions/_shared/transactional-email-templates/sit-draft-reminder.tsx");
const render = (props: Record<string, unknown>) => renderToStaticMarkup(React.createElement(template.component, props));
const TODAY = "2026-12-22";
const SIT = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";

describe("email de relance de brouillon", () => {
  it("brouillon incomplet : une seule demande, la photo avant les textes, et le bouton y mène", () => {
    const missing = missingDraftItems({ title: "Garde à Lyon", start_date: "2099-01-01", end_date: "2099-01-10", city: "Lyon", hasProperty: true, hasPhoto: false, absence_reason: "", sitter_expectations: "" }, "2026-11-07");
    expect(missing.map(m => m.id)).toEqual(expect.arrayContaining(["desc-reason", "desc-expectations", "photo"]));
    const url = draftReminderUrl(SIT, [firstDraftAsk(missing)!]);
    const html = render({ firstName: "Camille", title: "Garde à Lyon", city: "Lyon", missingItems: missing, resumeUrl: url, today: TODAY });
    expect(html).toContain("Commençons par une photo");
    expect(html).toContain("Votre photo ici");
    expect(html).not.toContain("prête");
    expect(html).not.toContain("<ul");
    const href = new URL(html.match(/href="([^"]+sits\/create[^"]+)"/)![1].replace(/&amp;/g, "&"));
    expect(href.origin + href.pathname).toBe("https://guardiens.fr/sits/create");
    expect(href.searchParams.get("resume")).toBe(SIT);
    expect(href.searchParams.get("focus")).toBe("photo");
    expect(template.subject({ city: "Lyon", missingItems: missing, today: TODAY })).toBe("Il manque une photo à votre annonce de Lyon");
  });
  it("un seul rappel, avec ses réponses en un geste : les dates seulement quand elles manquent (ALP1)", () => {
    const props = { firstName: "Camille", title: "Garde", city: "Lyon", missingItems: [{ id: "photo", label: "Une photo" }], reminderStage: 1, replyUrl: "https://guardiens.fr/brouillon/reponse?t=abc", resumeUrl: draftReminderUrl(SIT, []), today: TODAY };
    const photo = render(props);
    expect(photo).toContain("t=abc&amp;r=solution");
    expect(photo).not.toContain("r=dates");
    expect(photo).toContain("notre seul message");
    const dates = render({ ...props, missingItems: [{ id: "dates", label: "Vos dates" }, ...props.missingItems], reminderStage: 3 });
    for (const w of ["Vos dates sont-elles fixées", "vous nous aviez demandé de revenir vers vous", "il manque vos dates et une photo", "t=abc&amp;r=dates", "Vos dates ici"]) expect(dates).toContain(w);
    expect(template.subject({ ...props, missingItems: [{ id: "dates", label: "d" }], reminderStage: 3 })).toBe("Vos dates sont-elles fixées ?");
  });
  it("brouillon complet : rien à compléter, seulement relire et publier", () => {
    const html = render({ firstName: "Camille", title: "Garde à Lyon", missingItems: [], resumeUrl: draftReminderUrl(SIT, []), today: TODAY });
    expect(html).toContain("Votre annonce est prête");
    expect(html).toContain("Relire et publier");
    expect(html).not.toContain("<ul");
    expect(html).not.toContain("focus=");
    expect(template.subject({ missingItems: [] })).toBe("Votre annonce est prête : il reste à la publier");
  });
  it("liste inconnue : jamais présenté comme complet", () => {
    const html = render({ firstName: "", title: "" });
    expect(html).not.toContain("annonce est prête");
    expect(html).toContain("Bonjour,");
    expect(template.subject({})).not.toContain("prête");
  });
  it("chaque champ visé par le lien existe dans le formulaire de création", () => {
    const createSit = readFileSync(resolve("src/pages/CreateSit.tsx"), "utf8");
    expect(createSit).toContain('searchParams.get("focus")');
    const rules = readFileSync(resolve("supabase/functions/_shared/sit-publish-rules.ts"), "utf8");
    for (const id of ["title", "dates", "desc-reason", "desc-expectations", "photo", "city"]) expect(rules, id).toContain(`id: "${id}"`);
  });
  it("lisible sur téléphone : largeur bornée, bouton en bloc, texte de 16 px au moins", () => {
    const html = render({ firstName: "Camille", missingItems: [{ id: "photo", label: "Une photo" }], resumeUrl: draftReminderUrl(SIT, [{ id: "photo", label: "x" }]), today: TODAY });
    expect(html).toMatch(/max-width:\s*560px/);
    expect(html).toMatch(/display:\s*block;max-width:\s*340px/);
    // Lot REL2 : le corps passe à 17 px, les lignes secondaires à 16 px ; seules les mentions légales sont plus petites.
    expect(html.match(/font-size:\s*17px/g)?.length ?? 0).toBeGreaterThanOrEqual(1);
    expect(html.match(/font-size:\s*16px/g)?.length ?? 0).toBeGreaterThanOrEqual(3);
    expect(html).not.toMatch(/font-size:\s*14px[^"]*color:#453F38/);
    expect(html).not.toMatch(/width="[6-9]\d\d"/);
  });
  it("désinscription et anti-spam : catégorie produit (lien et en-tête de désinscription ajoutés à l'envoi), aucun script, objet sobre", () => {
    expect(getEmailCategory("sit-draft-reminder")).toBe("product");
    const sender = readFileSync(resolve("supabase/functions/send-transactional-email/index.ts"), "utf8");
    expect(sender).toMatch(/const headers: Record<string, string> = \{\}\s*if \(category !== 'transactional'\) \{[\s\S]{0,500}headers\['List-Unsubscribe-Post'\] = 'List-Unsubscribe=One-Click'/);
    const html = render({ firstName: "Camille", missingItems: [], resumeUrl: draftReminderUrl(SIT, []) });
    expect(html).not.toMatch(/<script|javascript:/i);
    expect(html).not.toContain("\u2014");
    const subjects = [
      template.subject({ missingItems: [] }), template.subject({}),
      template.subject({ missingItems: [{ id: "photo", label: "Une photo" }], nearbySittersCount: 1842, today: TODAY }),
      template.subject({ missingItems: [{ id: "photo", label: "Une photo" }], nearbySittersCount: 1, today: TODAY }),
      ...[0, 1, 7].map(d => template.subject({ missingItems: [{ id: "photo", label: "Une photo" }], nearbySittersCount: 40, startDate: `2026-12-${22 + d}`, today: TODAY })),
    ];
    for (const s of subjects) {
      expect(s.length).toBeLessThanOrEqual(60);
      expect(s).not.toMatch(/!|€|\u2014/);
      expect(s).not.toMatch(/gratuit|urgent/i);
      expect(s).not.toMatch(/[A-Z]{4,}/);
    }
  });
});
