import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";

vi.mock("@/integrations/supabase/client", () => {
  const invoke = vi.fn(async () => ({ data: { condition: "clear" } }));
  const maybeSingle = vi.fn(async () => ({ data: { id: "u1", alma_hidden: true }, error: null }));
  const chain: any = { select: () => chain, eq: () => chain, maybeSingle };
  return { supabase: { functions: { invoke }, from: vi.fn(() => chain) } };
});

import { getDailyWeather } from "@/lib/alma/weatherCache";
import { fetchMyProfile, patchMyProfileCache } from "@/lib/myProfile";
import { registerAppQueryClient } from "@/lib/appQueryClient";
import { QueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const DOCK = readFileSync("src/components/ai/alma/AlmaDock.tsx", "utf8");

describe("Alma discrète, téléphone et ordinateur (P1, puis ALM14)", () => {
  it("repliée par défaut (ALM16) : aucun minuteur, aucune bulle, un point sur le portrait", () => {
    for (const gone of ["open_spontaneous", "decideWhisperArrival", "alma-whisper-peek", "peekId"]) expect(DOCK).not.toContain(gone);
    expect(DOCK).toContain("setAlmaHasWord(hasWord)");
    expect(DOCK).toContain('"alma_whisper_peek_shown"');
  });
  it("conteneur en pointer-events-none", () => {
    expect(DOCK).toContain('"fixed z-40 pointer-events-none flex flex-col items-end"');
  });
});

describe("P1, météo une fois par jour", () => {
  beforeEach(() => localStorage.clear());
  it("second appel du jour sans appel serveur", async () => {
    const inv = (supabase.functions.invoke as any);
    inv.mockClear();
    expect(await getDailyWeather("u1", { defer: false })).toBe("clear");
    expect(await getDailyWeather("u1", { defer: false })).toBe("clear");
    expect(inv).toHaveBeenCalledTimes(1);
  });
});

describe("P1, profil lu une fois", () => {
  it("lectures multiples, une seule requête ; écriture mise en cache", async () => {
    registerAppQueryClient(new QueryClient());
    const from = supabase.from as any;
    from.mockClear();
    await Promise.all([fetchMyProfile("u1"), fetchMyProfile("u1"), fetchMyProfile("u1")]);
    await fetchMyProfile("u1");
    expect(from).toHaveBeenCalledTimes(1);
    patchMyProfileCache("u1", { alma_hidden: false });
    expect((await fetchMyProfile("u1")).data?.alma_hidden).toBe(false);
  });
});
