import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { sanitizeHtmlOnServer } from "@/lib/ssr/sanitize.server";

const read = (path: string) => readFileSync(path, "utf8");

/**
 * Lot SSR-B (20/12/2026) : rendu serveur des pages publiques par passes.
 * Verrous sur les pieces dont depend ce que recoivent les robots.
 */
describe("SSR-B, rendu serveur des pages publiques", () => {
  it("le rendu serveur est actif par défaut, les espaces sous session restent dans le navigateur", () => {
    expect(read("src/start.ts")).toContain("defaultSsr: true");
    expect(read("src/routes/_member.tsx")).toContain("ssr: false");
    expect(read("src/routes/_admin.tsx")).toContain("ssr: false");
  });

  it("le serveur rend par passes et applique le code HTTP déclaré par la page", () => {
    const server = read("src/server.ts");
    expect(server).toContain("SSR_MAX_PASSES");
    expect(server).toContain("renderDocument");
    expect(server).toContain("__GUARDIENS_SSR__");
    expect(server).toContain('headers.set("location", location)');
  });

  it("PageMeta et Head remettent leurs balises au serveur, la racine les écrit", () => {
    expect(read("src/components/PageMeta.tsx")).toContain("reportSsrPageMeta(");
    expect(read("src/components/seo/Head.tsx")).toContain("reportSsrHeadTags(");
    const root = read("src/routes/__root.tsx");
    expect(root).toContain("readHead(");
    expect(root).toContain("withPageMeta(");
    expect(root).toContain("pageJsonLd(");
  });

  it("le HTML injecté passe par l'assainisseur commun, jamais par DOMPurify en direct", () => {
    for (const file of ["src/components/articles/ArticleRenderer.tsx", "src/components/city/CityArticleBody.tsx"]) {
      const source = read(file);
      expect(source).toContain("sanitizeHtml(");
      expect(source).not.toContain("DOMPurify");
    }
  });

  it("les pages converties lisent leurs données par useQuery", () => {
    for (const file of [
      "src/pages/BreedPage.tsx",
      "src/pages/BreedsListing.tsx",
      "src/pages/ArticleDetail.tsx",
      "src/pages/AuthorPage.tsx",
      "src/pages/News.tsx",
      "src/pages/Sorties.tsx",
      "src/pages/EntraideHub.tsx",
    ]) {
      expect(read(file)).toContain("useQuery(");
    }
  });

  it("profil gardien et fiche annonce : une lecture à part, exécutée par le serveur comme un visiteur", () => {
    const profile = read("src/pages/PublicSitterProfile.tsx");
    expect(profile).toContain("async function loadPublicProfileBundle(");
    expect(profile).toContain("loadPublicProfileBundle(id!, { userId: null, hasSession: false, signedIn: false })");
    expect(profile).toContain('queryKey: ["public-profile-geo"');
    const sit = read("src/pages/PublicSitDetail.tsx");
    expect(sit).toContain("async function loadSitBundle(");
    expect(sit).toContain("loadSitBundle(param!, null)");
    // La mesure d'ouverture de fiche part aussi quand la fiche vient du serveur.
    expect(sit).toContain('fireSitView(serverBundle.sit.id, "anonymous")');
  });
});

describe("SSR-B, largeur d'écran, allure et drapeaux pendant le premier rendu", () => {
  it("useIsMobile part de la valeur devinée par le serveur, les robots reçoivent la variante ordinateur", () => {
    expect(read("src/hooks/use-mobile.tsx")).toContain("initialIsMobile(MOBILE_BREAKPOINT, hydratingHere)");
    const server = read("src/server.ts");
    expect(server).toContain("guessMobile(request)");
    expect(server).toContain("CRAWLER_RE.test(ua)) return false");
    expect(read("src/routes/__root.tsx")).toContain("markHydrationDone()");
  });

  it("l'allure servie à tous est posée dès le HTML", () => {
    expect(read("src/routes/__root.tsx")).toContain('data-look={LOOK_LIVE ? "pinceau" : undefined}');
    expect(read("src/lib/lookPreview.ts")).toContain('if (typeof document === "undefined") return LOOK_LIVE;');
  });

  it("un drapeau de fonctionnalité est lu par le serveur pendant le rendu", () => {
    const flag = read("src/hooks/useFeatureFlag.ts");
    expect(flag).toContain('queryKey: ["feature-flag", key]');
    expect(flag).toContain('enabled: typeof window === "undefined" && !!contextClient');
  });
});

describe("SSR-B, assainisseur HTML du serveur", () => {
  it("retire scripts, gestionnaires d'événement et adresses javascript:", () => {
    const out = sanitizeHtmlOnServer(
      '<p onclick="x()">Bonjour</p><script>alert(1)</script><img src="a.jpg" onerror="x()"><a href="javascript:alert(1)">lien</a><iframe src="//x"></iframe>',
    );
    expect(out).not.toMatch(/<script/i);
    expect(out).not.toMatch(/onclick|onerror/i);
    expect(out).not.toMatch(/javascript:/i);
    expect(out).not.toMatch(/<iframe/i);
    expect(out).toContain("Bonjour");
  });

  it("garde la mise en forme des articles : classes, liens, images, tableaux", () => {
    const out = sanitizeHtmlOnServer(
      '<div class="article-card" data-kind="x" aria-label="Carte"><a href="/guides/lyon" target="_blank" rel="noopener">Guide</a><img src="/a.webp" alt="Parc" loading="lazy" width="600"><table><tr><td colspan="2">A</td></tr></table></div>',
    );
    expect(out).toContain('class="article-card"');
    expect(out).toContain('data-kind="x"');
    expect(out).toContain('aria-label="Carte"');
    expect(out).toContain('href="/guides/lyon"');
    expect(out).toContain('loading="lazy"');
    expect(out).toContain('colspan="2"');
  });
});

// Recette du 20/12/2026 : trois defauts de la couche de compatibilite du routeur, vus en
// ouvrant une page sous session sans session (page figee, adresse de retour perdue).
describe("couche de compatibilite du routeur", () => {
  const compat = read("src/lib/router-compat.tsx");

  it("la redirection part une seule fois et ne passe plus par le composant du routeur", () => {
    expect(compat).not.toMatch(/Navigate as TSNavigate/);
    expect(compat).toMatch(/if \(sent\.current\) return;/);
  });

  it("la recherche et l'ancre gardent la forme de l'ancien routeur", () => {
    expect(compat).toMatch(/search: withPrefix\(loc\.searchStr, "\?"\)/);
    expect(compat).toMatch(/hash: withPrefix\(loc\.hash, "#"\)/);
    expect(compat).not.toContain("`?${loc.searchStr}`");
  });
});

// Recette du 20/12/2026 en navigateur : toute navigation interne depuis une page rendue par le
// serveur echouait (« removeChild » sur un parent nul), la page suivante ne s'affichait pas.
describe("ecritures directes dans le head", () => {
  it("PageMeta, Head et le favicon de saison ne detachent jamais un noeud rendu par React", () => {
    for (const file of ["src/components/PageMeta.tsx", "src/components/seo/Head.tsx", "src/lib/seasonalBrand.ts"]) {
      const source = read(file);
      expect(source).toContain("retireHeadNode(");
      expect(source).toContain("markHeadNodeOwned(");
      expect(source).not.toMatch(/forEach\(\((node|link|existing)\) => \1\.remove\(\)\)/);
    }
    expect(read("src/pages/Landing.tsx")).not.toContain('getElementById("boot-hero")?.remove()');
  });

  it("un membre part du meme rendu que le serveur, la page reste masquee jusqu'a l'hydratation", () => {
    expect(read("src/components/layout/useShellMode.ts")).toMatch(/if \(!hydrated\) return "public";/);
    expect(read("src/routes/__root.tsx")).toContain("MEMBER_BOOT_SCRIPT");
  });
});
