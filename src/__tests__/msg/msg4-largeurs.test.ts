import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (p: string) => readFileSync(p, "utf8");

describe("MSG4, écrire un message à toutes les largeurs", () => {
  const page = read("src/pages/Messages.tsx");
  const dock = read("src/components/ai/alma/AlmaDock.tsx");
  it("sous 1 200 px, la liste ou la conversation, jamais les deux", () => {
    expect(page).toContain("const onePane = useIsBelow(1200);");
    expect(page).toContain("const showList = !activeConv || !onePane;");
    expect(page).toContain("isMobile: onePane,");
    expect(page).toContain('${onePane ? "w-full" : "flex-1"} min-w-0');
  });
  it("la barre d'écriture publie sa hauteur, Alma se pose au-dessus", () => {
    expect(read("src/components/messages/MessageComposer.tsx")).toContain('setProperty("--composer-h"');
    expect(dock).toContain("max(5.5rem,var(--composer-h,0px)+0.75rem)");
    expect(dock).toContain("max(1.5rem,var(--composer-h,0px)+0.75rem)");
    expect(page).toContain("var(--alma-thread-gap,0px)");
  });
  it("la pastille s'efface quand Alma propose déjà quelque chose dans le fil", () => {
    expect(read("src/styles.css")).toContain('body:has([data-alma-inline]) [data-alma-dock="replie"]');
    expect(read("src/components/ai/alma/AlmaMessageOpener.tsx")).toContain("data-alma-inline");
  });
});
