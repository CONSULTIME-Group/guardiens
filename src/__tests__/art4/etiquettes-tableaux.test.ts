// Lot ART5 (26/12/2026) : l'étiquette d'une colonne se lit sans code sur téléphone.
import { describe, expect, it } from "vitest";
import { labelTableForCards } from "@/lib/articleTableCards";

const table = (titre: string) =>
  `<table><thead><tr><th>En bref</th><th>${titre}</th></tr></thead><tbody><tr><td>Chat</td><td>Oui</td></tr></tbody></table>`;

describe("ART5, étiquettes des tableaux", () => {
  it.each(["Quand l&#39;absence dure", "Quand l&apos;absence dure", "Quand l'absence dure", "Quand l’absence dure"])(
    "%s devient une apostrophe lisible",
    (titre) => {
      expect(labelTableForCards(table(titre)).html).toContain('data-label="Quand l’absence dure"');
    },
  );
});
