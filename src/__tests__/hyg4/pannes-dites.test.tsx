/**
 * Lot HYG4 : une panne se dit. Ni réussite annoncée, ni liste vide, ni formulaire vide
 * par-dessus des données existantes.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { findUncheckedCalls } from "../../../scripts/check-unchecked-calls.mjs";

const { reportError, toastError } = vi.hoisted(() => ({ reportError: vi.fn(), toastError: vi.fn() }));
vi.mock("@/lib/errorLogger", () => ({ reportError }));
vi.mock("sonner", () => ({ toast: { error: toastError } }));

import { saveOrWarn, saveQuietly, SAVE_FAILED } from "@/lib/checkedWrite";
import LoadFailed from "@/components/shared/LoadFailed";

const read = (p: string) => readFileSync(p, "utf8");

describe("écritures vérifiées", () => {
  beforeEach(() => { reportError.mockClear(); toastError.mockClear(); });

  it("réussite : vrai, aucun message", async () => {
    expect(await saveOrWarn(Promise.resolve({ error: null }), "x")).toBe(true);
    expect(toastError).not.toHaveBeenCalled();
  });
  it("refus : faux, message et trace", async () => {
    expect(await saveOrWarn(Promise.resolve({ error: { message: "refusé", code: "42501" } }), "x")).toBe(false);
    expect(toastError).toHaveBeenCalledWith(SAVE_FAILED, { id: "save-x" });
    expect(reportError).toHaveBeenCalledTimes(1);
  });
  it("exception réseau : faux, jamais levée", async () => {
    expect(await saveOrWarn(Promise.reject(new Error("réseau")), "x")).toBe(false);
  });
  it("écriture d'accompagnement : trace sans message", async () => {
    expect(await saveQuietly(Promise.resolve({ error: { message: "refusé" } }), "x")).toBe(false);
    expect(toastError).not.toHaveBeenCalled();
    expect(reportError).toHaveBeenCalledTimes(1);
  });
});

describe("LoadFailed", () => {
  it("dit la panne et relance", () => {
    const retry = vi.fn();
    render(<LoadFailed what="Vos avis n'ont pas pu s'afficher." onRetry={retry} />);
    expect(screen.getByRole("alert").textContent).toContain("n'ont pas pu s'afficher");
    fireEvent.click(screen.getByRole("button", { name: "Réessayer" }));
    expect(retry).toHaveBeenCalledTimes(1);
  });
});

describe("contrôle des appels", () => {
  const kinds = (code: string) => findUncheckedCalls("x.ts", `async function f(){ ${code} }`).map((f: { kind: string }) => f.kind);
  it("voit ce qui n'est pas lu", () => {
    expect(kinds('await supabase.from("a").update({}).eq("id", 1);')).toEqual(["write"]);
    expect(kinds('const { data } = await supabase.from("a").select("*");')).toEqual(["read"]);
    expect(kinds('const [r, { data }] = await Promise.all([supabase.from("a").select("*"), c ? supabase.from("b").select("*") : null]); use(r.data);')).toEqual(["read", "read"]);
  });
  it("accepte ce qui est lu", () => {
    expect(kinds('const { data, error } = await supabase.from("a").select("*");')).toEqual([]);
    expect(kinds('const r = await supabase.from("a").select("*"); if (r.error) return;')).toEqual([]);
    expect(kinds('await saveOrWarn(supabase.from("a").delete(), "x");')).toEqual([]);
  });
});

describe("verrous", () => {
  it("un guide non lu ne s'ouvre jamais vide", () => {
    expect(read("src/components/owner-profile/OwnerHouseGuideForm.tsx")).toContain("if (guideError) { setLoadFailed(true)");
    expect(read("src/pages/HouseGuide.tsx")).toContain("if (propertyError || guideError) { setLoadFailed(true)");
  });
  it("des réglages non lus ne se modifient pas", () => {
    expect(read("src/pages/Settings.tsx")).toContain('prefsFailed && (id === "notifications" || id === "privacy")');
  });
  it("une panne n'est ni une annonce retirée ni zéro candidat", () => {
    const sit = read("src/pages/SitDetail.tsx");
    expect(sit.indexOf("if (loadFailed)")).toBeLessThan(sit.indexOf("return <MissingSitRedirect />"));
    expect(read("src/components/sits/views/OwnerSitView.tsx")).toContain("if (openError) {");
  });
});
