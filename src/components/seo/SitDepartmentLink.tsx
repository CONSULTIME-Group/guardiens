import { Link } from "@/lib/router-compat";
import { departmentIn } from "@/lib/departmentGrammar";
import { DEPT_NAMES } from "@/lib/departments";
import { deptSlug } from "@/lib/deptLookup";

/**
 * Lot DEP7 : d'une annonce vers la page de son département. Les 101 départements
 * de DEPT_NAMES ont leur page publiée (contrôlé en base le 29/12/2026) : le lien
 * se construit sans lecture, la fiche reste aussi rapide (lot perf 5).
 */
export default function SitDepartmentLink({ code }: { code: string | null | undefined }) {
  const name = code ? DEPT_NAMES[code] : undefined;
  if (!name) return null;
  const slug = deptSlug(name);
  return (
    <p className="max-w-5xl mx-auto px-4 pb-12 text-center text-base text-foreground/80" data-testid="sit-department-link">
      Vous partez aussi ?{" "}
      <Link to={`/departement/${slug}`} className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4">
        Faire garder sa maison {departmentIn(name)}
      </Link>
    </p>
  );
}
