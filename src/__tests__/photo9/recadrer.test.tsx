// Lot PHOTO9 (31/12/2026) : « Recadrer » avait disparu de la page du membre avec PRF2.
import { readFileSync } from "node:fs";
import { expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import MaPhoto from "@/components/ma-page/MaPhoto";

it("avec une photo : Changer et Recadrer, chacun son geste", () => {
  const onPick = vi.fn(), onRecrop = vi.fn();
  render(<MaPhoto url="https://exemple.org/p.webp" preparing={false} onPick={onPick} onRecrop={onRecrop} />);
  fireEvent.click(screen.getByText("Recadrer"));
  expect(onRecrop).toHaveBeenCalledWith("https://exemple.org/p.webp");
  expect(onPick).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText("Changer"));
  expect(onPick).toHaveBeenCalledTimes(1);
});

it("sans photo : rien à recadrer", () => {
  render(<MaPhoto url={null} preparing={false} onPick={vi.fn()} onRecrop={vi.fn()} />);
  expect(screen.getByText("Ma photo")).toBeTruthy();
  expect(screen.queryByText("Recadrer")).toBeNull();
});

it("la page du membre branche le vrai recadrage", () => {
  expect(readFileSync("src/pages/MaPage.tsx", "utf8")).toMatch(/<MaPhoto .*photo\.recrop\(url\)/);
});
