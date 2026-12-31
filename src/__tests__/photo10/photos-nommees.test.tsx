/** Lot PHOTO10 (31/12/2026) : les photos du foyer arrivent nommées, le choix du membre l'emporte. */
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { isHomePhoto, photoChoices, photoName } from "@/lib/homePhotoNames";
import { albumSlides } from "@/lib/fiche/regles";
import { PHOTO_ROOMS, ROOM_PROMPT, roomOf } from "../../../supabase/functions/_shared/home-photo-rooms.ts";

const h = vi.hoisted(() => ({ rows: [] as any[], updates: [] as any[], failRead: false, failWrite: false, room: "cuisine" as string | null, inserts: [] as any[] }));
vi.mock("@/integrations/supabase/client", () => {
  const from = (table: string) => {
    let op = "select"; let body: any = null; const filters: Record<string, any> = {};
    const q: any = {
      select: () => q, order: () => q, limit: () => q, is: () => q, or: () => q,
      eq: (k: string, v: any) => { filters[k] = v; return q; },
      update: (b: any) => { op = "update"; body = b; return q; },
      insert: (b: any) => { op = "insert"; body = b; return q; },
      delete: () => { op = "delete"; return q; },
      single: async () => { const row = { id: `n${h.inserts.length + 1}`, created_at: "2026-12-31", ...body }; h.inserts.push(body); return { data: row, error: null }; },
      then: (ok: any) => {
        if (table === "owner_gallery" && op === "update") { h.updates.push({ id: filters.id, ...body }); return ok({ data: null, error: h.failWrite ? { message: "non" } : null }); }
        if (table === "owner_gallery" && op === "select") return ok({ data: h.failRead ? null : h.rows, error: h.failRead ? { message: "non" } : null });
        return ok({ data: [], error: null });
      },
    };
    return q;
  };
  return { supabase: { from, rpc: async () => ({ data: false, error: null }), storage: { from: () => ({ upload: async () => ({ error: null }), getPublicUrl: (p: string) => ({ data: { publicUrl: `https://x/property-photos/${p}` } }) }) } } };
});
vi.mock("@/contexts/AuthContext", () => { const v = { user: { id: "moi" } }; return { useAuth: () => v }; });
vi.mock("@/lib/backfillGalleryDimensions", () => ({ backfillOwnerGalleryDimensions: async () => 0 }));
vi.mock("@/lib/compressImage", () => ({ compressImageFile: async (f: File) => f }));
vi.mock("@/lib/imageDimensions", () => ({ getImageDimensions: async () => ({ width: 10, height: 10 }) }));
vi.mock("@/lib/homePhotos", () => ({ analyzeHomePhoto: async () => (h.room ? { insight: {}, tip: null, room: h.room } : null) }));

const row = (id: string, shows: string | null, caption = "", position = 0) => ({ id, user_id: "moi", photo_url: `https://x/${id}.jpg`, caption, shows, position, created_at: "2026-12-01" });
const open = async () => {
  const { default: OwnerGallery } = await import("@/components/owner-profile/OwnerGallery");
  return render(<MemoryRouter><OwnerGallery petNames={["Rio"]} /></MemoryRouter>);
};

describe("PHOTO10, le nom d'une photo", () => {
  it("les mots du membre, puis l'analyse, sinon rien", () => {
    expect(photoName({ caption: " Le coin lecture ", shows: "salon" })).toBe("Le coin lecture");
    expect(photoName({ caption: "", shows: "salle_a_manger" })).toBe("Salle à manger");
    for (const shows of ["personne", "animal", "autre", null]) expect(photoName({ caption: "", shows })).toBe("");
  });

  it("un portrait, un animal, un ticket ou un paysage ne passe jamais pour la maison", () => {
    for (const shows of ["personne", "animal", "autre", "alentours"]) expect(isHomePhoto({ caption: "Moi", shows })).toBe(false);
    expect(isHomePhoto({ caption: "", shows: "chambre" })).toBe(true);
    expect([isHomePhoto({ caption: "Le salon", shows: null }), isHomePhoto({ caption: "", shows: null })]).toEqual([true, false]);
  });

  it("un chat sur un lit reste un chat ; une réponse inconnue ne nomme rien", () => {
    expect(roomOf({ room: "chambre", subject: "animal" })).toBe("animal");
    expect(roomOf({ room: "cuisine", subject: "interieur" })).toBe("cuisine");
    expect(roomOf({ room: "grenier", subject: "interieur" })).toBeNull();
  });

  it("la consigne, la base et les choix parlent des mêmes noms", () => {
    const sql = readFileSync("drizzle/migrations/0309_photo10_noms.sql", "utf8");
    for (const r of PHOTO_ROOMS) { expect(ROOM_PROMPT).toContain(r); expect(sql).toContain(`'${r}'`); }
    const labels = photoChoices(["Rio", "Rio", " "]).flatMap((g) => g.choices.map((c) => c.label));
    expect(labels.filter((l) => l === "Rio")).toHaveLength(1);
    expect(labels).toContain("Chambre du gardien");
  });

  it("sur la fiche publique : la maison d'abord, nommée, puis le reste sous « Ses photos »", () => {
    const slides = albumSlides({
      firstName: "Lou", avatarUrl: null, pets: [], sitterPhotos: [], lockedPhotos: 0,
      homePhotos: [row("a", "personne", "Moi"), row("b", "cuisine"), row("c", null)],
    });
    expect(slides.map((x) => [x.id, x.group, x.title])).toEqual([["maison-b", "maison", "Cuisine"], ["maison-a", "photos", "Lou"], ["maison-c", "photos", ""]]);
  });
});

describe("PHOTO10, l'écran des photos", () => {
  beforeEach(() => { Object.assign(h, { rows: [row("a", "salon"), row("b", "personne", "", 1)], updates: [], inserts: [], failRead: false, failWrite: false, room: "cuisine" }); });

  it("chaque photo porte son nom, celle qui n'en a pas le demande", async () => {
    await open();
    expect(await screen.findByRole("button", { name: "Salon, changer le nom" })).toBeTruthy();
    expect(screen.getByText("À nommer")).toBeTruthy();
    expect(screen.getByText(/Une photo attend son nom/)).toBeTruthy();
    expect(screen.getByText("Chambre du gardien")).toBeTruthy();
  });

  it("un geste enregistre le nom et le met à l'abri de l'analyse", async () => {
    await open();
    fireEvent.click(await screen.findByRole("button", { name: "Photo 2, à nommer" }));
    fireEvent.click(within(await screen.findByRole("dialog", { name: /Que montre cette photo/ })).getByRole("button", { name: "Rio" }));
    await waitFor(() => expect(h.updates).toHaveLength(1));
    expect(h.updates[0]).toMatchObject({ id: "b", caption: "Rio", shows: "animal", seen_at: expect.any(String) });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("button", { name: "Rio, changer le nom" })).toBeTruthy();
  });

  it("une écriture refusée rend l'ancien nom", async () => {
    h.failWrite = true;
    await open();
    fireEvent.click(await screen.findByRole("button", { name: "Salon, changer le nom" }));
    fireEvent.click(await screen.findByRole("button", { name: "Bureau" }));
    await waitFor(() => expect(h.updates).toHaveLength(1));
    expect(await screen.findByRole("button", { name: "Salon, changer le nom" })).toBeTruthy();
  });

  it("une photo ajoutée prend le nom reconnu ; par une place vide, elle prend celui de la place", async () => {
    const { container } = await open();
    await screen.findByText("À nommer");
    const input = container.querySelector("input[type=file]") as HTMLInputElement;
    fireEvent.change(input, { target: { files: [new File(["x"], "a.jpg", { type: "image/jpeg" })] } });
    expect(await screen.findByRole("button", { name: "Cuisine, changer le nom" })).toBeTruthy();
    expect(h.inserts[0].shows).toBeUndefined();
    fireEvent.click(screen.getByText("Chambre du gardien"));
    fireEvent.change(input, { target: { files: [new File(["x"], "b.jpg", { type: "image/jpeg" })] } });
    expect(await screen.findByRole("button", { name: "Chambre du gardien, changer le nom" })).toBeTruthy();
    expect(h.inserts[1]).toMatchObject({ shows: "chambre", caption: "Chambre du gardien", seen_at: expect.any(String) });
  });

  it("« Mettre en premier » range sans la souris", async () => {
    await open();
    fireEvent.click(await screen.findByRole("button", { name: "Photo 2, à nommer" }));
    fireEvent.click(await screen.findByRole("button", { name: "Mettre en premier" }));
    await waitFor(() => expect(h.updates).toEqual([{ id: "b", position: 0 }, { id: "a", position: 1 }]));
  });

  it("une lecture en panne se dit, elle ne montre pas un album vide", async () => {
    h.failRead = true;
    await open();
    expect((await screen.findByRole("alert")).textContent).toContain("Elles sont toujours là");
    expect(screen.queryByText("Ajouter des photos")).toBeNull();
  });
});

describe("PHOTO10, la fonction d'analyse", () => {
  const fn = readFileSync("supabase/functions/analyze-photo-quality/index.ts", "utf8");
  it("ne renomme jamais une photo déjà regardée, et le passage en lot exige la clé de service", () => {
    expect(fn).toContain('.is("seen_at", null);');
    expect(fn).toMatch(/body\?\.mode === "covers" \|\| body\?\.mode === "names"\) \{\s*if \(!isServiceRoleCall\(req\)\)/);
    expect(fn).not.toContain("caption:");
  });
});

describe("PHOTO10, la politique de confidentialité", () => {
  it("la version 16 dit que l'analyse nomme les photos, la version 15 garde son texte", async () => {
    vi.useFakeTimers({ now: new Date("2027-01-04T10:00:00Z"), toFake: ["Date"] });
    try {
      const { default: Privacy } = await import("@/pages/Privacy");
      const text = (url: string) => { const r = render(<MemoryRouter initialEntries={[url]}><Privacy /></MemoryRouter>); const t = r.container.textContent ?? ""; r.unmount(); return t; };
      expect(text("/confidentialite")).toContain("analyse des photos (qualité et nom de ce qu'elles montrent)");
      expect(text("/confidentialite?version=15")).toContain("analyse de la qualité des photos");
    } finally { vi.useRealTimers(); }
  });
});
