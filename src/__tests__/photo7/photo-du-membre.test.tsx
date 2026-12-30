/** Lot PHOTO7 : la photo du membre dans la barre, le menu et le profil, et le chemin jusqu'à l'enregistrement. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";

const h = vi.hoisted(() => ({
  user: { id: "u1", role: "sitter", firstName: "Camille", avatarUrl: undefined as string | undefined },
  refresh: vi.fn(async () => {}), toast: vi.fn(), track: vi.fn(),
  path: "/dashboard",
  upload: vi.fn(async (): Promise<unknown> => ({ ok: true, url: "https://x/a.webp" })),
  prepare: vi.fn(async () => Object.assign(document.createElement("canvas"), { width: 1000, height: 1500 })),
}));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: h.user, activeRole: "sitter", refreshProfile: h.refresh }) }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: h.toast }) }));
vi.mock("@/lib/analytics", () => ({ trackEvent: h.track }));
vi.mock("@/lib/memberPhotoUpload", () => ({ uploadMemberPhoto: h.upload }));
vi.mock("@/lib/compressImage", () => ({
  prepareCropSource: h.prepare,
  canvasToObjectUrl: async () => "blob:x",
  cropToFile: async () => new File(["x"], "photo.jpg", { type: "image/jpeg" }),
}));
vi.mock("@/lib/router-compat", () => ({ useLocation: () => ({ pathname: h.path }), Link: ({ to, children, ...p }: Record<string, unknown>) => <a href={to as string} {...p}>{children as never}</a> }));

import MemberPhotoEntry from "@/components/photo/MemberPhotoEntry";
import ProfilePhoto from "@/components/photo/ProfilePhoto";

const choose = (id: string) => fireEvent.change(screen.getByTestId(id), { target: { files: [new File(["abc"], "moi.jpg", { type: "image/jpeg" })] } });

beforeEach(() => {
  URL.revokeObjectURL = vi.fn();
  h.user = { ...h.user, avatarUrl: undefined, role: "sitter" };
  h.path = "/dashboard";
  vi.clearAllMocks();
});
afterEach(cleanup);

describe("PHOTO7, entrée de l'espace membre", () => {
  it("avec une photo, elle ouvre le profil", () => {
    h.user = { ...h.user, avatarUrl: "https://x/moi.jpg" };
    render(<MemberPhotoEntry width={29} surface="top_bar" />);
    expect(screen.getByRole("link", { name: "Mon profil" }).getAttribute("href")).toBe("/profile");
  });

  it("un propriétaire arrive sur son profil propriétaire", () => {
    h.user = { ...h.user, avatarUrl: "https://x/moi.jpg", role: "owner" };
    render(<MemberPhotoEntry width={29} surface="top_bar" />);
    expect(screen.getByRole("link", { name: "Mon profil" }).getAttribute("href")).toBe("/owner-profile");
  });

  it("sans photo : choisir, cadrer, garder, puis le compte est relu", async () => {
    render(<MemberPhotoEntry width={29} surface="top_bar" />);
    expect(screen.getByRole("button", { name: "Ajouter ma photo" })).toBeTruthy();
    choose("photo-input-top_bar");
    const keep = await screen.findByRole("button", { name: "Garder cette photo" });
    expect(h.upload).not.toHaveBeenCalled();
    await waitFor(() => expect((keep as HTMLButtonElement).disabled).toBe(false));
    fireEvent.click(keep);
    await waitFor(() => expect(h.refresh).toHaveBeenCalled());
    expect(h.upload).toHaveBeenCalledWith("u1", expect.any(File), "top_bar");
    await waitFor(() => expect(screen.queryByTestId("photo-crop")).toBeNull());
  });

  it("pendant l'écriture d'une annonce, le compte n'est relu qu'en changeant de page", async () => {
    h.path = "/sits/create";
    const { rerender } = render(<MemberPhotoEntry width={29} surface="top_bar" />);
    choose("photo-input-top_bar");
    const keep = await screen.findByRole("button", { name: "Garder cette photo" });
    await waitFor(() => expect((keep as HTMLButtonElement).disabled).toBe(false));
    fireEvent.click(keep);
    expect(await screen.findByRole("link", { name: "Mon profil" })).toBeTruthy();
    expect(h.refresh).not.toHaveBeenCalled();
    h.path = "/dashboard";
    rerender(<MemberPhotoEntry width={29} surface="top_bar" />);
    await waitFor(() => expect(h.refresh).toHaveBeenCalledTimes(1));
  });

  it("un envoi en échec garde la fenêtre ouverte et le dit", async () => {
    h.upload.mockResolvedValueOnce({ ok: false, title: "Photo de profil", message: "raté" });
    render(<MemberPhotoEntry width={29} surface="side_menu" />);
    choose("photo-input-side_menu");
    const keep = await screen.findByRole("button", { name: "Garder cette photo" });
    await waitFor(() => expect((keep as HTMLButtonElement).disabled).toBe(false));
    fireEvent.click(keep);
    await waitFor(() => expect(h.toast).toHaveBeenCalledWith(expect.objectContaining({ description: "raté" })));
    expect(screen.getByTestId("photo-crop")).toBeTruthy();
    expect(h.refresh).not.toHaveBeenCalled();
  });
});

describe("PHOTO7, profil", () => {
  it("avec une photo : Changer et Recadrer ; sans photo : Ajouter ma photo", () => {
    const { rerender } = render(<ProfilePhoto url="https://x/moi.jpg" width={152} surface="sitter_profile" onSave={async () => null} />);
    expect(screen.getByRole("button", { name: "Changer" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Recadrer" })).toBeTruthy();
    rerender(<ProfilePhoto url={null} width={152} surface="sitter_profile" onSave={async () => null} />);
    expect(screen.queryByRole("button", { name: "Recadrer" })).toBeNull();
    expect(screen.getAllByRole("button", { name: "Ajouter ma photo" }).length).toBeGreaterThan(0);
  });

  it("une photo introuvable au recadrage est dite, sans fenêtre vide", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: false, status: 404 })));
    render(<ProfilePhoto url="https://x/moi.jpg" width={152} surface="sitter_profile" onSave={async () => null} />);
    fireEvent.click(screen.getByRole("button", { name: "Recadrer" }));
    await waitFor(() => expect(h.toast).toHaveBeenCalled());
    expect(screen.queryByTestId("photo-crop")).toBeNull();
    vi.unstubAllGlobals();
  });
});
