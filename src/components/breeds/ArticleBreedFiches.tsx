/**
 * Lot RACE6 : sous un article du journal qui parle de races, les fiches de
 * race correspondantes (liens écrits dans le code, servis aux robots dans
 * la copie Prerender, aucune lecture en base).
 */
import { Link } from "@/lib/router-compat";
import { PawPrint } from "lucide-react";
import { breedFicheHref, fichesForArticle } from "@/data/breedLinks";

const label = (breed: string) => breed.charAt(0).toUpperCase() + breed.slice(1);

export const ArticleBreedFiches = ({ slug }: { slug: string }) => {
  const fiches = fichesForArticle(slug);
  if (fiches.length === 0) return null;
  return (
    <div data-testid="article-breed-fiches" className="mt-8 p-5 rounded-xl bg-muted/50 border border-border">
      <h3 className="font-heading text-lg font-semibold text-foreground mb-3">
        {fiches.length === 1 ? "La fiche de race" : "Les fiches de race"}
      </h3>
      <div className="flex flex-wrap gap-2">
        {fiches.map((f) => (
          <Link
            key={`${f.species}-${f.breed}`}
            to={breedFicheHref(f)}
            className="inline-flex items-center gap-1.5 min-h-[44px] rounded-full border border-border bg-background px-4 text-sm font-medium text-foreground hover:border-primary/60 hover:text-primary transition-colors"
          >
            <PawPrint className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            {label(f.breed)} : guide de garde
          </Link>
        ))}
        <Link to="/races" className="inline-flex items-center min-h-[44px] px-2 text-sm text-primary hover:underline">
          Toutes les fiches de race
        </Link>
      </div>
    </div>
  );
};

export default ArticleBreedFiches;
