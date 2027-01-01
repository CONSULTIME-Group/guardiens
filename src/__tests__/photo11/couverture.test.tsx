/** Lot PHOTO11 (31/12/2026) : une photo se refuse en couverture, une annonce jamais ; l'admin voit qui s'arrête. */
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { COVER_DRAWING_URL, almaSays, betterCover, coverProblem, coverStep, inListing, listingPhotos, type CoverPhoto } from "@/lib/cover";
import { draftPhotoVerdict } from "@/lib/admin/draftPhotos";
import { canPublishSit } from "@/lib/sitPublishRules";

const h = vi.hoisted(() => ({ gallery: [] as any[], notes: [] as any[], fail: false, room: "salon", score: 80, events: [] as any[], writes: [] as any[], looked: 0 }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: (table: string) => {
    let body: any = null;
    const q: any = { select: () => q, order: () => q, limit: () => q, eq: () => q, update: (b: any) => { body = b; return q; },
      then: (ok: any) => { if (body) { h.writes.push(body); return ok({ error: null }); } return ok(h.fail ? { data: null, error: { message: "non" } } : { data: table === "owner_gallery" ? h.gallery : h.notes, error: null }); } };
    return q;
  } },
}));
vi.mock("@/lib/homePhotos", () => ({ analyzeHomePhoto: async () => { h.looked += 1; return { insight: { score: h.score, issues: [] }, tip: null, room: h.room }; } }));
vi.mock("@/lib/uploadOwnerGalleryPhoto", () => ({ uploadOwnerGalleryPhoto: async () => "https://x/neuve.jpg", photoUploadErrorMessage: () => "raté" }));
vi.mock("@/lib/analytics", () => ({ trackEvent: async (e: string, o: any) => { h.events.push([e, o?.metadata]); } }));

const p = (id: string, shows: string | null, score: number | null, issues: string[] = []): CoverPhoto => ({ id, photo_url: `https://x/${id}.jpg`, caption: "", shows, score, issues });
const put = (...photos: CoverPhoto[]) => {
  h.gallery = photos.map(({ score: _s, issues: _i, ...g }) => g);
  h.notes = photos.filter((x) => x.score !== null).map((x) => ({ photo_url: x.photo_url, score: x.score, issues: x.issues }));
};
const url = (id: string) => `https://x/${id}.jpg`;

describe("PHOTO11, la règle", () => {
  it("refuse un portrait, un ticket et une photo sous 50 ; accepte la maison, l'animal et l'inconnu", () => {
    expect([coverProblem(p("a", "personne", 90)), coverProblem(p("a", "autre", 90)), coverProblem(p("a", "salon", 49))]).toEqual(["personne", "hors_sujet", "faible"]);
    for (const x of [p("a", "salon", 50), p("a", "animal", 88), p("a", null, null)]) expect(coverProblem(x)).toBeNull();
  });
  it("une seule belle photo publie sans question ; plusieurs demandent un choix, une fois", () => {
    expect(coverStep([p("a", "salon", 80)], url("a"), false)).toBe("publier");
    const two = [p("a", "salon", 80), p("b", "jardin", 60)];
    expect([coverStep(two, url("a"), false), coverStep(two, url("a"), true)]).toEqual(["choisir", "publier"]);
  });
  it("aucune bonne photo : refus ; une bonne à côté : choix ; un animal seul : la maison est demandée", () => {
    expect(coverStep([p("a", "personne", 15)], url("a"), true)).toBe("refuser");
    expect(coverStep([], null, false)).toBe("refuser");
    expect(coverStep([p("a", "personne", 15), p("b", "salon", 70)], url("a"), true)).toBe("choisir");
    expect(coverStep([p("a", "animal", 88)], url("a"), true)).toBe("maison");
    expect(coverStep([p("a", "animal", 88), p("b", "salon", 60)], url("a"), true)).toBe("publier");
  });
  it("le dessin accepté et une couverture hors galerie partent sans question", () => {
    expect(coverStep([p("a", "personne", 15)], COVER_DRAWING_URL, true)).toBe("publier");
    expect(coverStep([p("a", "personne", 15)], "https://x/pets/chat.webp", true)).toBe("publier");
  });
  it("sur une annonce en ligne, propose mieux seulement si l'écart dépasse le hasard des notes", () => {
    expect(betterCover([p("a", "terrasse", 62), p("b", "cuisine", 88)], url("a"))?.id).toBe("b");
    expect(betterCover([p("a", "terrasse", 70), p("b", "cuisine", 82)], url("a"))).toBeNull();
  });
  it("Alma parle de la photo, jamais de sa note", () => {
    for (const x of [p("a", "personne", 15), p("a", "salon", 40, ["sombre"]), p("a", "salon", 90), p("a", "animal", 88)]) expect(almaSays(x)).toMatch(/^[^0-9]+$/);
  });
  it("le dessin suffit aux règles de publication, y compris sans aucune photo", () => {
    const base = { descriptionMode: "two-fields" as const, title: "Garde", startDate: "2099-01-01", endDate: "2099-01-09", locationCity: "Lyon", absenceReason: "Vacances en famille", sitterExpectations: "Arroser les plantes", hasProperty: true };
    expect([canPublishSit(base), canPublishSit({ ...base, hasCoverPhoto: true })]).toEqual([false, true]);
  });
  it("portraits et tickets restent hors des photos d'une annonce, sa couverture y reste", () => {
    expect([inListing(p("a", "personne", 1)), inListing(p("a", "personne", 1), url("a")), inListing(p("a", "salle_de_bain", 30)), inListing(p("a", null, null))]).toEqual([false, true, true, true]);
  });
});

describe("PHOTO13, la page de l'annonce", () => {
  const visage = p("a", "personne", 15), salon = p("b", "salon", 80);
  it("montre le dessin, et le portrait ne revient pas par les photos du logement", () => {
    expect(listingPhotos([visage], [url("a")], COVER_DRAWING_URL)).toEqual([COVER_DRAWING_URL]);
    expect(listingPhotos([visage], [url("a")], null)).toEqual([]);
    expect(listingPhotos([visage, salon], [url("a")], COVER_DRAWING_URL)).toEqual([COVER_DRAWING_URL, url("b")]);
  });
  it("sans dessin, rien ne change : galerie, couverture choisie, puis photos du logement", () => {
    expect(listingPhotos([visage, salon], [], url("b"))).toEqual([url("b")]);
    expect(listingPhotos([visage], [], url("a"))).toEqual([url("a")]);
    expect(listingPhotos([], [url("z")], null)).toEqual([url("z")]);
    expect(listingPhotos([visage], [], COVER_DRAWING_URL, true)).toEqual([COVER_DRAWING_URL, url("a")]);
  });
  it("les deux pages d'annonce passent par cette règle", () => {
    for (const f of ["src/pages/PublicSitDetail.tsx", "src/pages/SitDetail.tsx"]) expect(readFileSync(f, "utf8")).toMatch(/listingPhotos\(/);
  });
});

describe("PHOTO11, l'écran avant de publier", () => {
  beforeEach(() => { Object.assign(h, { fail: false, room: "salon", score: 80, events: [], writes: [], looked: 0 }); });
  const start = async (current: string | null, chosen = true) => {
    const { useCoverGate } = await import("@/components/sits/cover/useCoverGate");
    const out: any[] = [];
    const Host = () => { const g = useCoverGate("moi"); return <><button onClick={() => void g.ensure({ current, chosen, sitId: "s1", source: "test", preview: { title: "Garde" } }).then((r) => out.push(r))}>Publier</button>{g.dialog}</>; };
    const view = render(<MemoryRouter><Host /></MemoryRouter>);
    fireEvent.click(screen.getByText("Publier"));
    return { out, view };
  };

  it("photo refusée : l'annonce part avec un dessin, et l'arrêt est tracé puis levé", async () => {
    put(p("a", "personne", 15));
    const { out } = await start(url("a"));
    expect(await screen.findByText("Il nous faut une photo de votre maison")).toBeTruthy();
    fireEvent.click(screen.getByText("Publier avec un dessin en attendant"));
    await waitFor(() => expect(out).toEqual([{ cover: COVER_DRAWING_URL }]));
    expect(h.events.map((e) => e[0])).toEqual(["sit_cover_refused", "sit_cover_drawing"]);
    expect(h.events[0][1]).toMatchObject({ sit_id: "s1", reason: "personne", photo_count: 1 });
  });
  it("aucune photo du tout : même sortie", async () => {
    put();
    const { out } = await start(null, false);
    fireEvent.click(await screen.findByText("Publier avec un dessin en attendant"));
    await waitFor(() => expect(out).toEqual([{ cover: COVER_DRAWING_URL }]));
  });
  it("une note juste sous le minimum a droit à un second regard", async () => {
    put(p("a", "salon", 46)); h.score = 55;
    const { out } = await start(url("a"));
    await waitFor(() => expect(out).toEqual([{ cover: url("a") }]));
    expect(h.looked).toBe(1);
  });
  it("lecture en panne : l'annonce part telle quelle", async () => {
    h.fail = true;
    const { out } = await start(url("a"));
    await waitFor(() => expect(out).toEqual([{ cover: url("a") }]));
  });
  it("la mieux notée est proposée à la place d'une photo refusée ; la toucher change la couverture", async () => {
    put(p("a", "personne", 15), p("b", "cuisine", 88), p("c", "jardin", 70));
    const { out } = await start(url("a"));
    expect((await screen.findByRole("button", { name: "Cuisine" })).getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "Votre photo" }));
    expect((screen.getByText("Garder et publier") as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByText("Publier avec un dessin en attendant")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Jardin" }));
    fireEvent.click(screen.getByText("Garder et publier"));
    await waitFor(() => expect(out).toEqual([{ cover: url("c") }]));
  });
  it("un animal en couverture sans photo de la maison : la photo est demandée, l'annonce peut partir", async () => {
    put(p("a", "animal", 88));
    const { out } = await start(url("a"));
    expect(await screen.findByText("Montrez aussi votre maison")).toBeTruthy();
    fireEvent.click(screen.getByText("Publier sans attendre"));
    await waitFor(() => expect(out).toEqual([{ cover: url("a") }]));
  });
  it("une photo ajoutée sur place devient la couverture", async () => {
    put(p("a", "personne", 15));
    const { out } = await start(url("a"));
    fireEvent.change(await screen.findByLabelText("Ajouter une photo de la maison"), { target: { files: [new File(["x"], "a.jpg", { type: "image/jpeg" })] } });
    fireEvent.click(await screen.findByText("Garder et publier"));
    await waitFor(() => expect(out).toEqual([{ cover: "https://x/neuve.jpg" }]));
  });
  it("les trois chemins de publication passent par cet écran", () => {
    for (const f of ["src/pages/CreateSit.tsx", "src/pages/Sits.tsx", "src/components/sits/views/OwnerSitView.tsx"]) {
      const t = readFileSync(f, "utf8");
      expect(t).toMatch(/coverGate\.ensure\(/); expect(t).toContain("{coverGate.dialog}");
    }
  });
});

describe("PHOTO11, l'admin dit si les photos arrêtent quelqu'un", () => {
  const base = { photos: { total: 11, home: 8, unseen: 0 }, cover: null, missesPhoto: false, others: 2, trace: undefined };
  it("beaucoup de photos et des dates à choisir : les photos ne bloquent rien", () => {
    expect(draftPhotoVerdict(base)).toEqual({ state: "ok", text: "11 photos, la maison se voit : elles ne bloquent rien" });
  });
  it("il ne manque que la photo, ou la photo et autre chose", () => {
    expect(draftPhotoVerdict({ ...base, photos: undefined, missesPhoto: true, others: 0 }).state).toBe("bloque");
    expect(draftPhotoVerdict({ ...base, photos: undefined, missesPhoto: true, others: 1 }).state).toBe("manque");
  });
  it("arrêté sur l'écran de couverture : le jour et la raison", () => {
    expect(draftPhotoVerdict({ ...base, others: 0, trace: { at: "2027-01-03T10:00:00Z", kind: "fermee", reason: "personne" } })).toEqual({ state: "bloque", text: "Arrêté par la photo le 3 janvier (elle montre une personne)" });
  });
  it("une couverture que l'écran refusera : l'admin le sait avant le membre", () => {
    const one = { ...base, cover: "a.jpg", photos: { total: 1, home: 1, unseen: 0, refused: ["a.jpg"] } };
    expect(draftPhotoVerdict(one).text).toBe("1 photo, couverture trop faible : un dessin lui sera proposé pour publier");
    expect(draftPhotoVerdict({ ...one, photos: { ...one.photos, total: 4 } }).text).toBe("4 photos, couverture trop faible : il devra en choisir une autre, déjà dans sa galerie");
    expect(draftPhotoVerdict({ ...one, cover: "b.jpg", photos: { ...one.photos, total: 4 } }).text).toContain("ne bloquent rien");
  });
  it("un dessin en attendant : rien ne retient le membre", () => {
    expect(draftPhotoVerdict({ ...base, cover: COVER_DRAWING_URL }).state).toBe("ok");
  });
});
