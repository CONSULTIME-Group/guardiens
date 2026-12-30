import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { hasInAppHistory } from "@/lib/backNavigation";

const read = (p: string) => readFileSync(p, "utf8");

describe("MSG4, écrire un message à toutes les largeurs", () => {
  const page = read("src/pages/Messages.tsx");
  it("sous 1 200 px, la liste ou la conversation, jamais les deux", () => {
    expect(page).toContain("const onePane = useIsBelow(1200);");
    expect(page).toContain("const showList = !activeConv || !onePane;");
    expect(page).toContain("isMobile: onePane,");
    expect(page).toContain('${onePane ? "w-full" : "flex-1"} min-w-0');
  });
  it("MSG5, la flèche de retour reste dans Guardiens", () => {
    expect(page).toContain("if (hasInAppHistory()) navigate(-1);");
    expect(page).not.toContain('location.key !== "default"');
    expect(hasInAppHistory({ __TSR_index: 0 })).toBe(false);
    expect(hasInAppHistory({ __TSR_index: 2 })).toBe(true);
    expect(hasInAppHistory(null)).toBe(false);
  });
});
