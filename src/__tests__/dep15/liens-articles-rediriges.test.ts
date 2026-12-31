import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

/**
 * Lot DEP15 : aucun lien écrit dans le code ne mène à un article redirigé (301).
 * Copie de `redirects` (scope « article ») au 31/12/2026. Un article fusionné ou déplacé s'ajoute ici le jour même :
 * select slug_from from redirects where scope = 'article' order by 1;
 */
const REDIRIGES = new Set(`
  10-conseils-garder-chien 5-erreurs-premiere-garde accueillir-gardien-bonnes-pratiques arroser-plantes-vacances-annecy
  arroser-plantes-vacances-grenoble bengal-guide-race berger-allemand-guide-race berger-australien-guide
  berger-australien-guide-race bien-etre-animal-pendant-absence boom-pet-sitting-lyon-2026 border-collie-guide-race-complet
  bricolage-montage-meubles-entraide-grenoble-lyon bricolage-montage-meubles-voisin-grenoble-lyon cavalier-king-charles-guide-race conseil-gardien-creer-profil-attractif-lyon
  conseils-garder-chien courses-aide-domicile-entraide-senior-lyon courses-aide-domicile-voisin-senior-lyon demenagement-coup-main-voisin-aura
  demenagement-entraide-locale-france devenir-gardien-guide-complet devenir-gardien-urgence-guardiens devenir-pet-sitter
  devenir-pet-sitter-guide-debutant erreurs-premiere-garde garde-a-domicile-vs-pension garde-chien-lyon-solutions
  garde-maison-animaux-polynesie-francaise gardes-longue-duree-guide gardien-urgence-presentation gardiennage-maison-vacances-aura
  golden-retriever-guide-race-complet golden-retriever-lyon-guide-race guide-house-sitting-lyon guide-lieu-meilleurs-parcs-chiens-lyon
  house-sitting-aura-guide-complet house-sitting-auvergne-rhone-alpes house-sitting-noel house-sitting-saint-etienne-guide
  house-sitting-vs-pension-comparatif jardinage-echange-service-voisin-annecy jardinage-echange-service-voisin-grenoble jardinage-echange-service-voisin-lyon
  jardinage-entraide-locale-grenoble jardinage-entraide-quartier-annecy jardinage-entraide-quartier-lyon labrador-retriever-guide-race
  maine-coon-guide-race malinois-guide-race-complet persan-guide-race pet-sitting-annecy-guide
  pet-sitting-clermont-ferrand pet-sitting-clermont-ferrand-guide pet-sitting-grenoble-chartreuse pet-sitting-grenoble-guide
  pet-sitting-lyon-guide-complet pet-sitting-lyon-ouest-lyonnais pet-sitting-saint-etienne-loire pet-sitting-valence-drome
  pet-sitting-venissieux petites-missions-entraide-guide premiers-pas-sur-guardiens preparer-maison-avant-vacances
  proprietaire-preparer-garde-maison que-faire-probleme-pendant-garde rediger-annonce-garde reseau-entraide-quartier-lyon-aura
  reseau-voisinage-quartier-lyon-aura s-absenter-avec-animal-guide-solutions-2026 securite-confiance-house-sitting siamois-guide-race
  checklist-partir-vacances-animaux garde-animaux-domicile-chien-chat garde-animaux-haute-savoie-guide
  house-sitting-aix-les-bains house-sitting-haute-savoie-annecy-megeve parcs-balades-chiens-annecy-guide
  temoignage-premiere-garde-auvergne veterinaire-urgence-annecy-haute-savoie veterinaire-urgence-grenoble-isere veterinaire-urgence-lyon-guide
`.trim().split(/\s+/));

const liensRediriges = (source: string) =>
  [...source.matchAll(/(?:guardiens\.fr|["'`(])\/actualites\/([a-z0-9-]+)/g)].map((m) => m[1]).filter((s) => REDIRIGES.has(s));

const fichiers = (dir: string): string[] => readdirSync(dir).flatMap((nom) => {
  const p = join(dir, nom);
  if (statSync(p).isDirectory()) return nom === "__tests__" || nom === "node_modules" ? [] : fichiers(p);
  return /\.(ts|tsx|js)$/.test(nom) ? [p] : [];
});

it("reconnaît un lien redirigé, et laisse passer un article à jour ou un autre site", () => {
  expect(liensRediriges('to: "/actualites/arroser-plantes-vacances-annecy"')).toEqual(["arroser-plantes-vacances-annecy"]);
  expect(liensRediriges("https://guardiens.fr/actualites/house-sitting-noel#x")).toEqual(["house-sitting-noel"]);
  expect(liensRediriges('"/actualites/house-sitting-noel-fetes-fin-annee" "https://ville.fr/actualites/house-sitting-noel"')).toEqual([]);
});

it.each(["src", "supabase/functions"])("%s : aucun lien vers un article redirigé", (dir) => {
  const fautes = fichiers(dir).flatMap((f) => liensRediriges(readFileSync(f, "utf8")).map((s) => `${f} : ${s}`));
  expect(fautes).toEqual([]);
});
