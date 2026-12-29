import { Link } from "@/lib/router-compat";
import { useDepartmentPageExists } from "@/hooks/useDepartmentPageExists";
import { departmentIn } from "@/lib/departmentGrammar";
import { DEPT_NAMES } from "@/lib/departments";
import { deptSlug } from "@/lib/deptLookup";

/** Lot DEP7 : d'une annonce vers la page de son département, seulement si elle est publiée. */
export default function SitDepartmentLink({ code }: { code: string | null | undefined }) {
  const name = code ? DEPT_NAMES[code] : undefined;
  const slug = name ? deptSlug(name) : null;
  const exists = useDepartmentPageExists(slug);
  if (!name || !exists) return null;
  return (
    <p className="max-w-5xl mx-auto px-4 pb-12 text-center text-base text-foreground/80" data-testid="sit-department-link">
      Vous partez aussi ?{" "}
      <Link to={`/departement/${slug}`} className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4">
        Faire garder sa maison {departmentIn(name)}
      </Link>
    </p>
  );
}
