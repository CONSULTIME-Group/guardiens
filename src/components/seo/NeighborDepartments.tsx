import { Link } from "@/lib/router-compat";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { neighborDeptNames } from "@/lib/deptLookup";

interface Props {
  /** Nom du département courant, par exemple « Haute-Savoie ». */
  department: string;
}

/**
 * Bloc de maillage horizontal : les départements limitrophes réellement
 * publiés. L'adjacence vient des frontières administratives officielles
 * (src/data/departmentAdjacency.ts), pas d'une approximation par distance.
 */
const NeighborDepartments = ({ department }: Props) => {
  const names = neighborDeptNames(department);

  const { data: pages = [] } = useQuery({
    queryKey: ["neighbor-departments", department],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("seo_department_pages" as any)
        .select("slug, department")
        .in("department", names)
        .eq("published", true)
        .order("department");
      if (error) throw error;
      return (data || []) as unknown as Array<{ slug: string; department: string }>;
    },
    enabled: names.length > 0,
  });

  if (pages.length === 0) return null;

  return (
    <section className="max-w-5xl mx-auto px-4 py-10 border-t border-border">
      <h2 className="font-heading text-2xl md:text-3xl font-bold text-foreground mb-3">Chez les voisins</h2>
      <ul className="flex flex-wrap gap-x-7">
        {pages.map((p) => (
          <li key={p.slug}>
            <Link to={`/departement/${p.slug}`} className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4">
              {p.department}
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex flex-wrap gap-x-5">
        <Link to="/departement" className="inline-flex min-h-11 items-center text-primary hover:underline">
          Index des départements
        </Link>
        <Link to="/house-sitting" className="inline-flex min-h-11 items-center text-primary hover:underline">
          Index des villes
        </Link>
        <Link to="/actualites/comment-devenir-home-sitter-france-guide-debutant" className="inline-flex min-h-11 items-center text-primary hover:underline">
          Devenir home-sitter
        </Link>
      </div>
    </section>
  );
};

export default NeighborDepartments;
