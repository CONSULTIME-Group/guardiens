import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
import { pickNearOuting } from "@/hooks/useHomeV2Data";
import { withAlma } from "@/components/home2/NearYou";
import { PHOTO_HINT_KEY, preloadHomePhoto, savePhotoHint } from "@/lib/homePhotoHint";
import { HOME_V2_KEY } from "@/lib/homeV2Switch";

const lyon = { lat: 45.76, lng: 4.84 };
const o = (id: string, extra = {}) => ({ id, organizer_id: "x", taken: 1, capacity: 5, place_lat: 45.8, place_lng: 4.8, ...extra }) as any;

describe("TDB2 : sortie proche", () => {
  it("écarte les siennes, les complètes, les lointaines et celles sans lieu", () => {
    const rows = [o("a", { organizer_id: "me" }), o("b", { taken: 5 }), o("c", { place_lat: 48.85, place_lng: 2.35 }), o("d", { place_lat: null }), o("e")];
    expect(pickNearOuting(rows, "me", lyon)?.outing.id).toBe("e");
    expect(pickNearOuting(rows, "me", null)).toBeNull();
  });
});

describe("TDB2c : Alma en une ligne", () => {
  const row = (key: string) => ({ key, img: "", title: key, sub: "", cta: "", to: "/" });
  const idea = (id: string) => ({ id, title: "Une idée", cta: "Voir", path: "/sorties/proposer?via=alma" }) as any;
  it("remplace une porte générique, garde les gestes réels", () => {
    expect(withAlma([row("sortie_proposer"), row("aide_demander"), row("balade")], idea("jeu")).map((r) => r.key)).toEqual(["alma_jeu", "aide_demander", "balade"]);
    expect(withAlma([row("sortie_proposer"), row("aide_demander"), row("balade")], idea("coup_de_main")).map((r) => r.key)).toEqual(["sortie_proposer", "alma_coup_de_main", "balade"]);
    expect(withAlma([row("sortie"), row("aide"), row("balade")], idea("jeu")).map((r) => r.key)).toEqual(["sortie", "aide", "alma_jeu"]);
  });
  it("Alma masquée ou reportée : rien ne change", () => {
    const rows = [row("sortie_proposer")];
    expect(withAlma(rows, null)).toBe(rows);
  });
});

describe("TDB2c : photo demandée dès le démarrage", () => {
  const url = "https://x.supabase.co/storage/v1/render/image/public/p/a.jpg?width=480&quality=70";
  beforeEach(() => { localStorage.clear(); sessionStorage.clear(); document.head.querySelectorAll("[data-home-photo]").forEach((l) => l.remove()); });
  it("seulement avec le nouvel accueil et une photo publique retenue", () => {
    savePhotoHint(url, `${url} 1x`);
    sessionStorage.setItem(HOME_V2_KEY, "off");
    expect(preloadHomePhoto()).toBe(false);
    sessionStorage.removeItem(HOME_V2_KEY);
    expect(preloadHomePhoto()).toBe(true);
    expect(document.head.querySelector("[data-home-photo]")!.getAttribute("imagesrcset")).toBe(`${url} 1x`);
  });
  it("une adresse étrangère n'est ni retenue ni demandée", () => {
    savePhotoHint("/local.jpg");
    expect(localStorage.getItem(PHOTO_HINT_KEY)).toBeNull();
    sessionStorage.setItem(HOME_V2_KEY, "on");
    localStorage.setItem(PHOTO_HINT_KEY, JSON.stringify({ src: "javascript:1" }));
    expect(preloadHomePhoto()).toBe(false);
  });
});
