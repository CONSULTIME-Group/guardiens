/**
 * Lot SAIS2 du 13/12/2026 (« Go » de Jérémie sur la maquette v3) : l'hiver
 * partout. L'hiver est là dès la première image de l'accueil (script de saison
 * d'index.html aligné sur seasonDressing.ts), neige et congère sur le hero,
 * quatre vignettes d'hiver, et l'espace membre reçoit ses gouaches d'hiver et
 * la carte « Cet hiver ».
 */
import { legacyIndexHtml } from "@/test/legacyIndexHtml";
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  dressingForDate,
  SEASON_ART,
  SEASON_COCKPIT_ART,
  SEASON_DRESSING_LIVE,
  SEASON_MEMBER_CARD,
  seasonalArt,
  seasonalCockpitArt,
} from "@/lib/seasonDressing";
import { DRESSING_PREVIEW_KEY } from "@/lib/seasonPreview";
import { HERO_SEASON_DIR, heroSeasonSrcSet } from "@/lib/heroSeasonScenes";
import { seasonalStoryArt, STORY_ART } from "@/components/dashboard/story/storyArt";
import { HERO_SNOWFLAKES } from "@/components/season/HeroSnow";

const root = resolve(__dirname, "../../..");
const read = (path: string) => readFileSync(resolve(root, path), "utf8");
const index = legacyIndexHtml();

/** Le script de saison d'index.html, exécuté à une date et une adresse données. */
function runIndexSeason(iso: string, search = "", stored: string | null = null, pathname = "/") {
  const start = index.indexOf("(function () {\n        var winter = false;");
  const end = index.indexOf("})();", start) + "})();".length;
  expect(start).toBeGreaterThan(0);
  const code = index.slice(start, end);
  const links: Array<Record<string, string>> = [];
  const attrs: Record<string, string> = {};
  const store: Record<string, string> = stored ? { [DRESSING_PREVIEW_KEY]: stored } : {};
  const RealDate = Date;
  class FixedDate extends RealDate {
    constructor(...args: ConstructorParameters<typeof Date> | []) {
      // @ts-expect-error date figée pour le script
      super(...(args.length ? args : [iso]));
    }
  }
  const windowStub = {
    location: { search, pathname },
    sessionStorage: {
      getItem: (key: string) => (key in store ? store[key] : null),
      setItem: (key: string, value: string) => { store[key] = value; },
    },
  };
  const documentStub = {
    documentElement: { setAttribute: (name: string, value: string) => { attrs[name] = value; } },
    createElement: () => {
      const link: Record<string, string> & { setAttribute?: (n: string, v: string) => void } = {};
      Object.defineProperty(link, "setAttribute", { enumerable: false, value: (n: string, v: string) => { link[n] = v; } });
      return link;
    },
    head: { appendChild: (link: Record<string, string>) => { links.push(link); } },
  };
  new Function("window", "document", "Date", "URLSearchParams", "Intl", code)(windowStub, documentStub, FixedDate, URLSearchParams, Intl);
  return { season: attrs["data-season"] ?? null, links };
}

describe("l'hiver dès la première image", () => {
  it("le script d'index.html suit le calendrier de seasonDressing, heure de Paris", () => {
    for (const iso of [
      "2026-11-30T23:30:00+01:00",
      "2026-12-01T00:30:00+01:00",
      "2026-11-30T23:30:00Z",
      "2027-01-15T12:00:00+01:00",
      "2027-03-21T23:30:00+01:00",
      "2027-03-22T00:30:00+01:00",
      "2027-06-01T12:00:00+02:00",
    ]) {
      expect(runIndexSeason(iso).season, iso).toBe(dressingForDate(new Date(iso)));
    }
    expect(SEASON_DRESSING_LIVE).toBe(true);
  });
  it("même aperçu que seasonPreview : ?saison=hiver, ?saison=off, valeur retenue, valeur inconnue ignorée", () => {
    expect(index).toContain(`var key = "${DRESSING_PREVIEW_KEY}";`);
    expect(runIndexSeason("2027-06-01T12:00:00+02:00", "?saison=hiver").season).toBe("hiver");
    expect(runIndexSeason("2027-06-01T12:00:00+02:00", "", "hiver").season).toBe("hiver");
    expect(runIndexSeason("2027-01-15T12:00:00+01:00", "?saison=off").season).toBeNull();
    expect(runIndexSeason("2027-01-15T12:00:00+01:00", "", "off").season).toBeNull();
    expect(runIndexSeason("2027-06-01T12:00:00+02:00", "?saison=noel").season).toBeNull();
  });
  it("en hiver, seule la photo d'hiver est préchargée, avec les sources du vrai hero", () => {
    const { links } = runIndexSeason("2027-01-15T12:00:00+01:00");
    const set = heroSeasonSrcSet("hiver", "garde");
    expect(links.map((l) => l.imagesrcset)).toEqual([set.portrait, set.paysage]);
    expect(links.every((l) => l.rel === "preload" && l.as === "image" && l.fetchpriority === "high")).toBe(true);
    expect(links[1].href).toBe(set.src);
  });
  it("hors saison, la photo de toujours ; hors accueil, aucun préchargement", () => {
    const summer = runIndexSeason("2027-06-01T12:00:00+02:00").links;
    expect(summer.map((l) => l.href)).toEqual(["/hero-portrait-750.avif", "/hero-paysage-960.avif"]);
    expect(runIndexSeason("2027-01-15T12:00:00+01:00", "", null, "/annonces").links).toEqual([]);
    expect(runIndexSeason("2027-01-15T12:00:00+01:00", "", null, "/annonces").season).toBe("hiver");
  });
  it("index.html ne précharge plus rien en dur, et #boot-hero reçoit sa photo par le script", () => {
    expect(index).not.toMatch(/<link rel="preload" as="image"/);
    const markup = index.slice(index.indexOf('<div id="boot-hero"'), index.indexOf("</div>\n    <script>", index.indexOf('<div id="boot-hero"')));
    expect(markup).not.toContain("<picture>");
    const set = heroSeasonSrcSet("hiver", "garde");
    expect(index).toContain(`srcset="${set.portrait}"`);
    expect(index).toContain(`srcset="${set.paysage}"`);
    expect(index).toContain('html[data-season="hiver"] #boot-hero img{object-position:bottom}');
  });
  it("Landing charge la photo de saison en priorité, hauteur du hero inchangée", () => {
    const landing = read("src/pages/Landing.tsx");
    expect(landing).toContain('srcSet={heroSeasonSrcSet(heroSeason, "garde").portrait}');
    expect(landing).toContain("data-testid={`hero-season-${heroSeason}-garde`}");
    expect(landing).toContain("min-h-[max(calc(100svh-77px-92px),570px)] md:min-h-[max(calc(100svh-77px-128px),640px)]");
    const hero = read("src/components/landing/HeroScenes.tsx");
    expect(hero).not.toContain("HeroSeasonLayers");
    expect(hero).not.toContain("SEASON_REVEAL_MS");
  });
  it("les scènes vivent dans un dossier versionné, photos et vidéos larges présentes", () => {
    // Lot HOME12 : v3, scènes refaites en jumeau de l'été ; v2 reste servi pour les onglets ouverts.
    expect(HERO_SEASON_DIR).toBe("/saison/hero/v3");
    // Lot HOME12b : les fichiers de SAIS1 et de SAIS2 (v2) sont retirés, seul v3 est servi.
    expect(existsSync(resolve(root, "public/saison/hero/v3/hiver-garde-1344.webp"))).toBe(true);
    expect(existsSync(resolve(root, "public/saison/hero/v3/hiver-garde-16x9.mp4"))).toBe(true);
    expect(existsSync(resolve(root, "public/saison/hero/v2"))).toBe(false);
    expect(existsSync(resolve(root, "public/saison/hero/videos"))).toBe(false);
    expect(existsSync(resolve(root, "public/hero-scenes/videos"))).toBe(false);
  });
});

describe("neige et congère du hero", () => {
  it("la neige ne bouge que par transform et s'arrête en mouvement réduit", () => {
    expect(HERO_SNOWFLAKES.length).toBeGreaterThanOrEqual(28);
    expect(HERO_SNOWFLAKES.length).toBeLessThanOrEqual(40);
    for (const [left, size, duration] of HERO_SNOWFLAKES) {
      expect(left).toBeGreaterThanOrEqual(0);
      expect(left).toBeLessThanOrEqual(100);
      expect(size).toBeLessThanOrEqual(7);
      expect(duration).toBeGreaterThanOrEqual(11);
    }
    const css = read("src/styles.css");
    expect(css).toContain("@keyframes heroSnowFall");
    expect(css).toMatch(/prefers-reduced-motion: reduce\) \{\s*\.hero-snow \{ display: none; \}/);
    const flake = css.slice(css.indexOf("@keyframes heroSnowFall"), css.indexOf("@media (prefers-reduced-motion: reduce) {\n  .hero-snow"));
    expect(flake).toContain("translate3d(");
    expect(flake).not.toMatch(/margin|top:/);
    const snow = read("src/components/season/HeroSnow.tsx");
    expect(snow).toContain('aria-hidden="true"');
    expect(snow).toContain("pointer-events-none");
    expect(snow).not.toContain("Math.random");
  });
  it("Landing ne pose la neige et la congère qu'en saison", () => {
    const landing = read("src/pages/Landing.tsx");
    expect(landing).toContain("{heroSeason && <HeroSnow />}");
    // Lot LIS1 : avec l'allure « pinceau », le sol de neige peint remplace la congère, toujours en saison seulement.
    expect(landing).toContain("{heroSeason && (isLookOn() ? <LookSnowGround /> : <HeroSnowdrift season={heroSeason} />)}");
  });
  it("plus de neige : pied de page public et gouache de la carte « Cet hiver »", () => {
    const footer = read("src/components/layout/PublicFooter.tsx");
    expect(footer).toContain('testId="footer-snowdrift"');
    expect(footer).toContain('testId="footer-snow"');
    expect(footer).toContain("{footerSeason && (");
    const card = read("src/components/season/SeasonMemberCard.tsx");
    expect(card).toContain('testId="season-member-snow"');
    expect(card).toContain("<HeroSnowdrift season={dressing}");
    // Lot SAIS4 : congères en bande répétée à hauteur fixe, plus épaisses.
    const snow = read("src/components/season/HeroSnow.tsx");
    expect(snow).toContain("bg-repeat-x");
    expect(snow).toContain('className = "h-[60px] md:h-[62px]');
    expect(existsSync(resolve(root, "public" + SEASON_ART.hiver.congereTuile.src))).toBe(true);
  });
});

describe("images de saison", () => {
  it("chaque aquarelle et chaque gouache existe, légère", () => {
    for (const art of Object.values(SEASON_ART.hiver)) {
      const path = resolve(root, "public" + art.src);
      expect(existsSync(path), art.src).toBe(true);
      expect(readFileSync(path).byteLength, art.src).toBeLessThan(50_000);
    }
    for (const src of Object.values(SEASON_COCKPIT_ART.hiver)) {
      const path = resolve(root, "public" + src);
      expect(existsSync(path), src).toBe(true);
      expect(readFileSync(path).byteLength, src).toBeLessThan(50_000);
    }
  });
  it("les repères rendent l'image de la saison, sinon celle de toujours", () => {
    expect(seasonalArt("entraide", "/toujours.webp", null)).toBe("/toujours.webp");
    expect(seasonalArt("entraide", "/toujours.webp", "hiver")).toBe(SEASON_ART.hiver.entraide.src);
    expect(seasonalCockpitArt("owner", "/toujours.webp", null)).toBe("/toujours.webp");
    expect(seasonalCockpitArt("owner", "/toujours.webp", "hiver")).toBe(SEASON_COCKPIT_ART.hiver.owner);
    expect(seasonalStoryArt("porte", "hiver")).toBe(SEASON_ART.hiver.arrivee.src);
    expect(seasonalStoryArt("animal", "hiver")).toBe(SEASON_ART.hiver.balades.src);
    expect(seasonalStoryArt("cles", "hiver")).toBe(STORY_ART.cles);
    expect(seasonalStoryArt("porte", null)).toBe(STORY_ART.porte);
  });
  it("l'accueil : quatre vignettes de saison, skis, arrivée sous la neige", () => {
    const activities = read("src/components/landing/HomeActivities.tsx");
    expect(activities).toContain("seasonalArt(SEASON_VIGNETTE[activity.key], activity.image, dressing)");
    expect(activities).toContain('data-testid="home-season-skis"');
    expect(read("src/components/landing/FinalCtaSection.tsx")).toContain('data-testid="final-season-art"');
  });
});

describe("espace membre", () => {
  it("les cartes d'accueil et l'écran vide des gardes prennent la gouache de saison", () => {
    expect(read("src/components/dashboard/sitter/SitterCockpit.tsx")).toContain('seasonalCockpitArt("sitterAvailable", cockpitMorning)');
    expect(read("src/components/dashboard/owner/OwnerCockpit.tsx")).toContain('seasonalCockpitArt("owner", ownerHome)');
    expect(read("src/components/dashboard/sitter/SitterMatchSection.tsx")).toContain('seasonalCockpitArt("sitterWaiting", matchEmptyIllustration)');
    expect(read("src/components/dashboard/story/StoryHero.tsx")).toContain("seasonalStoryArt(story.art)");
  });
  it("la carte « Cet hiver » est posée dans les deux tableaux de bord, téléphone et ordinateur", () => {
    expect(read("src/components/dashboard/SitterDashboard.tsx")).toContain('<SeasonMemberCard role="sitter" desktop={isDesktopRail} />');
    expect(read("src/components/dashboard/OwnerDashboard.tsx")).toContain('<SeasonMemberCard role="owner" desktop={isDesktopRail} />');
  });
  it("textes de la carte : action du rôle, « à proximité », tournures affirmatives, sans tiret long", () => {
    const card = SEASON_MEMBER_CARD.hiver;
    expect(card.sitter.cta).toEqual({ label: "Voir les gardes ouvertes", to: "/annonces" });
    expect(card.owner.cta).toEqual({ label: "Publier mon annonce", to: "/sits/create" });
    expect(card.owner.text).toContain("gardiens à proximité");
    for (const text of [card.eyebrow, card.sitter.title, card.owner.title, card.owner.text ?? ""]) {
      expect(text).not.toMatch(/[–—]/);
      expect(text).not.toMatch(/\b(ne|n')\b.*\b(pas|plus|jamais)\b/i);
    }
  });
});
