import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeAll, describe, expect, it, vi } from "vitest";
import FicheMembre, { type FicheMembreProps } from "@/components/fiche/FicheMembre";
import { EMPTY_HOME } from "@/lib/fiche/lecture";
import * as R from "@/lib/fiche/regles";

vi.mock("@/components/shared/FavoriteButton", () => ({ default: () => null }));
vi.mock("@/lib/analytics", async (original) => ({ ...(await original<object>()), trackEvent: vi.fn() }));

const pet = (id: string, name: string, photo_url: string | null = null) => ({ id, name, species: "cat", breed: null, age: 7, photo_url, character: null }) as never;
const photo = (id: string) => ({ id, photo_url: `https://x.test/${id}.jpg`, caption: null });
const base = {
  id: "m1", firstName: "Lou", city: "Dole", lives: "Vit à Dole", avatarUrl: "https://x.test/lou.jpg", heroDesktop: "/h.webp", heroMobile: "/h.webp",
  own: false, signedIn: false, plan: { kind: "signup" }, signupTo: "/inscription", onWrite: vi.fn(), onAsk: () => "/inscription", onOpenWrite: vi.fn(), onOpenHeroPicker: vi.fn(),
  identityVerified: false, rating: { avg: 0, count: 0 }, grade: null, available: false, certifications: [], since: null, bio: [], loves: "",
  home: EMPTY_HOME, homeLine: "", sits: false, keeps: "", highlights: [], facts: [], sitterPhotos: [], lockedPhotos: 0, together: [], reviews: [], stamps: [], experiences: [],
  questions: [], around: true, nearby: [], nearbyLabel: "", nearbyMore: null, affinity: null, application: null, proposeSit: null, report: null,
} as unknown as FicheMembreProps;
const show = (p: Partial<FicheMembreProps>) => render(<MemoryRouter><FicheMembre {...base} {...p} /></MemoryRouter>);

describe("FP3, les photos se regardent dans l'album", () => {
  beforeAll(async () => { await import("@/components/fiche/FicheAlbum"); });

  it("chaque photo une seule fois, la personne d'abord, les photos réservées annoncées sans être montrées", () => {
    const slides = R.albumSlides({
      firstName: "Lou", avatarUrl: "a.jpg", pets: [{ ...(pet("p1", "Rio", "r.jpg") as object), line: "Chat", label: "Rio" } as never],
      homePhotos: [{ id: "h1", photo_url: "a.jpg", caption: null }, { id: "h2", photo_url: "h.jpg", caption: "Cuisine" }], sitterPhotos: [], lockedPhotos: 3,
    });
    expect(slides.map((s) => s.id)).toEqual(["portrait", "animal-p1", "maison-h2", "reserve"]);
    expect(slides[3]).toMatchObject({ url: null, title: "3 autres photos de Lou" });
  });

  it("s'ouvre sur la photo touchée, avance au clavier, rend le curseur à la fermeture", async () => {
    show({ home: { ...EMPTY_HOME, pets: [pet("p1", "Rio", "https://x.test/r.jpg")], photos: [photo("h1"), photo("h2")] } });
    const cover = screen.getByRole("button", { name: "Ouvrir les 4 photos de Lou" });
    cover.focus();
    fireEvent.click(cover);
    const album = await screen.findByRole("dialog", { name: "Photos de Lou" });
    fireEvent.keyDown(album, { key: "ArrowRight" });
    expect(album.textContent).toContain("2 sur 4");
    expect(album.textContent).toContain("Rio");
    fireEvent.keyDown(album, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(cover));
  });

  it("sans photo, rien à ouvrir ; une seule photo sans portrait se nomme comme telle", () => {
    const { container, unmount } = show({ avatarUrl: null });
    expect(container.querySelector("[data-fiche-portrait]")).toBeNull();
    unmount();
    show({ avatarUrl: null, home: { ...EMPTY_HOME, photos: [photo("h1")] } });
    expect(screen.getByRole("button", { name: "Ouvrir la photo de Lou" }).textContent).toBe("1 photo");
  });

  it("trois animaux sans photo se lisent en liste", () => {
    const { container } = show({ home: { ...EMPTY_HOME, pets: [pet("a", "Lili"), pet("b", "Ava"), pet("c", "James")] } });
    expect(container.querySelectorAll("#chez li strong")).toHaveLength(3);
  });
});

describe("FP3, les phrases de la fiche", () => {
  it("met en grand une recommandation nette, telle qu'écrite, sinon rien", () => {
    expect(R.reviewHeadline("Garde parfaite. Je recommande Eric sans réserve.", 5)).toBe("Je recommande Eric sans réserve.");
    expect(R.reviewHeadline("Très bien !\nJe la recommande à 200% \nMerci encore", 5)).toBe("Je la recommande à 200%");
    expect(R.reviewHeadline("Je ne recommande pas cette personne.", 5)).toBeNull();
    expect(R.reviewHeadline("Je recommande Eric sans réserve.", 3)).toBeNull();
    expect(R.reviewHeadline("Super bien passé, merci.", 5)).toBeNull();
  });

  it("conjugue un compte tenu à deux", () => {
    expect(R.pairName("Christophe Et Laurence")).toBe("Christophe et Laurence");
    expect([R.keepVerb("Christophe et Laurence"), R.keepVerb("Juliette"), R.keepVerb("Pierre & Anne")]).toEqual(["gardent", "garde", "gardent"]);
  });

  it("un compte tenu à deux s'accorde partout dans la page", () => {
    const { container } = show({ firstName: "Christophe et Laurence", sits: true, questions: [{ key: "autre", label: "J'ai une autre question" }], home: { ...EMPTY_HOME, photos: [{ ...photo("h1"), caption: "Salon" }] } });
    expect(screen.getByRole("link", { name: "Leur confier ma maison" })).toBeTruthy();
    expect(screen.getByText("Leur maison")).toBeTruthy();
    expect(container.textContent).not.toMatch(/(^|\s|[a-z])(Sa|Ses|Lui) /);
    expect(R.agree("Lou", "Sa maison à garder")).toBe("Sa maison à garder");
  });

  it("une photo sans légende ne s'appelle pas « Sa maison », ni dans la page ni dans l'album", () => {
    const { unmount } = show({ home: { ...EMPTY_HOME, photos: [photo("h1")] } });
    expect(screen.getByText("Sa photo")).toBeTruthy();
    unmount();
    show({ home: { ...EMPTY_HOME, photos: [photo("h1"), photo("h2")] } });
    expect(screen.getByText("Ses photos")).toBeTruthy();
    expect(screen.queryByText("Sa maison")).toBeNull();
    const both = { firstName: "Lou", avatarUrl: null, pets: [], homePhotos: [photo("h1")], sitterPhotos: [photo("g1")], lockedPhotos: 0 };
    expect(R.albumSlides(both).map((x) => [x.group, x.title])).toEqual([["photos", ""], ["photos", ""]]);
    expect(R.albumSlides({ ...both, homePhotos: [{ ...photo("h1"), caption: "Salon" }] }).map((x) => x.group)).toEqual(["maison", "photos"]);
  });

  it("une seule carte pour agir : garder si la personne garde, sinon faire connaissance", () => {
    const { unmount } = show({ sits: true, keeps: "les chats", questions: [{ key: "autre", label: "J'ai une autre question" }] });
    expect(screen.getByRole("link", { name: "Lui confier ma maison" })).toBeTruthy();
    expect(screen.getByText("Lou garde les chats.")).toBeTruthy();
    unmount();
    show({});
    expect(screen.getByRole("heading", { name: "Faites connaissance" })).toBeTruthy();
  });
});
