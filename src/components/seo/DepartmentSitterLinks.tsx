import { useQuery } from "@tanstack/react-query";
import { Link } from "@/lib/router-compat";
import { useSitterLinkRel } from "@/hooks/useSitterLinkRel";
import { cityOf } from "@/lib/cityGrammar";
import { sitterName } from "@/lib/departmentOwnerPage";
import { loadDepartmentSitters, type DepartmentSitterCard } from "@/lib/departmentSitters";
import { DEPT_NAMES } from "@/lib/departments";

export interface DepartmentPublicSitters {
  sitters: DepartmentSitterCard[];
  /** Gardiens du département seul, sans les limitrophes. */
  total: number;
  /** Vrai tant que la lecture n'est pas terminée (réussie, vide ou en erreur). */
  isLoading: boolean;
  /** Lecture en échec : distinct d'un total réel de zéro. */
  isError: boolean;
}

/**
 * Gardiens montrés sur une page département, lus dans les vues publiques
 * (prénom et animaux, déjà publics sur /gardiens/:id). Le total compte tous
 * les gardiens du département, remplis ou non ; le choix des personnes est dans
 * `pickDepartmentSitters`. Une panne des limitrophes ou des animaux réduit la
 * section, elle ne la met pas en erreur.
 */
export function useDepartmentPublicSitters(departmentName: string | null | undefined, neighborCodes: string[] = []): DepartmentPublicSitters {
  const { data, isLoading, isFetched, isError } = useQuery({
    queryKey: ["department-public-sitters", departmentName],
    enabled: !!departmentName,
    staleTime: 5 * 60 * 1000,
    retry: 1,
    queryFn: () => loadDepartmentSitters(departmentName!, neighborCodes),
  });
  return {
    sitters: data?.sitters ?? [],
    total: data?.total ?? 0,
    isLoading: !!departmentName && (isLoading || !isFetched),
    isError,
  };
}

interface Props {
  deptIn: string;
  /** Nom affiché quand le code est absent de la table (Polynésie française, Nouvelle-Calédonie). */
  department?: string;
  sitters: DepartmentSitterCard[];
  total: number;
  isError?: boolean;
  /** Vrai si le département a des limitrophes (métropole). */
  hasNeighbors?: boolean;
  /** Ville principale, pour ouvrir la recherche au bon endroit. */
  mainCity?: string | null;
}

/** Des personnes, avec leurs animaux et leur département (lot DEP5). Sans photo depuis DEP6 : trop peu sont exploitables. */
const DepartmentSitterLinks = ({ deptIn, department, sitters, total, isError = false, hasNeighbors = false, mainCity = null }: Props) => {
  const linkRel = useSitterLinkRel(sitters.map((s) => s.id));
  return (
    <section className="max-w-5xl mx-auto px-4 py-10 md:py-12 border-t border-border" data-testid="department-sitters">
      <h2 className="font-heading text-2xl md:text-3xl font-bold text-foreground mb-3">Qui peut venir garder chez vous {deptIn}&nbsp;?</h2>
      {isError ? (
        <p className="text-base text-muted-foreground">La liste des gardiens n'a pas pu être chargée.</p>
      ) : (
        <>
          <p className="max-w-3xl text-lg leading-relaxed text-foreground/80">
            {total === 0 && sitters.length === 0
              ? `Aucun gardien n'est encore inscrit ${deptIn}. Ceux qui habitent plus loin peuvent répondre à votre annonce.`
              : hasNeighbors
                ? `Le gardien dort chez vous le temps de votre absence. Il peut habiter ${deptIn} ou dans un département voisin.`
                : "Le gardien dort chez vous le temps de votre absence, avec vos animaux."}
          </p>
          {sitters.length > 0 && (
            <ul className="mt-4 grid gap-x-9 sm:grid-cols-2 md:mt-6 lg:grid-cols-3">
              {sitters.map((s) => (
                <li key={s.id}>
                  <Link to={`/gardiens/${s.id}`} rel={linkRel(s.id)} className="group block rounded-xl py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <span className="block break-words leading-snug">
                      <span className="block font-heading text-xl font-bold text-primary underline-offset-4 group-hover:underline">{sitterName(s.first_name)}</span>
                      {s.animals && <span className="block text-base text-foreground">{s.animals}</span>}
                      <span className="block text-base text-muted-foreground">
                        {[DEPT_NAMES[s.departement_code ?? ""] ?? department, s.identity_verified ? "identité vérifiée" : null].filter(Boolean).join(", ")}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
      <p className="mt-4 text-base md:mt-6">
        <Link to={mainCity ? `/recherche-gardiens?ville=${encodeURIComponent(mainCity)}` : "/recherche-gardiens"} className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4">
          Voir tous les gardiens{mainCity ? ` autour ${cityOf(mainCity)}` : ""}
        </Link>
      </p>
    </section>
  );
};

export default DepartmentSitterLinks;
