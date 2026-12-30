import { Fragment } from "react";
import { Link } from "@/lib/router-compat";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { departmentIn, departmentOf } from "@/lib/departmentGrammar";
import { welcomesTime } from "@/lib/associationRhythm";
import type { PublicAssociation } from "@/components/associations/types";

type Row = Pick<PublicAssociation, "slug" | "name" | "needs" | "departement_code" | "photos_authorized">;

const NAMED = 3;

/**
 * Bloc de maillage des pages département et ville : une phrase, trois noms, un lien (lot ASSO-5a).
 * Les associations qui ont validé leur fiche sont citées d'abord. Rien sans fiche publiée.
 */
const DepartmentAssociations = ({ departementName }: { departementName?: string | null }) => {
  const { data = [] } = useQuery<Row[]>({
    queryKey: ["department-associations", departementName],
    enabled: !!departementName,
    staleTime: 10 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("public_animal_associations" as any)
        .select("slug, name, needs, departement_code, photos_authorized")
        .eq("departement_name", departementName!)
        .order("name");
      if (error) throw error;
      return ((data as any) ?? []) as Row[];
    },
  });

  if (!departementName || data.length === 0) return null;

  const withTime = data.filter(welcomesTime);
  const list = [...(withTime.length > 0 ? withTime : data)].sort(
    (a, b) => Number(b.photos_authorized) - Number(a.photos_authorized),
  );
  const named = list.slice(0, NAMED);
  const others = list.length - named.length;
  const several = list.length > 1;
  const verb = withTime.length > 0
    ? several ? "accueillent un coup de main" : "accueille un coup de main"
    : several ? "comptent sur vos dons" : "compte sur vos dons";

  return (
    <section className="max-w-5xl mx-auto px-4 py-8 border-t border-border">
      <h2 className="font-heading text-2xl font-semibold leading-tight text-foreground">
        {withTime.length > 0 ? "Donner de son temps" : "Aider une association"} {departmentIn(departementName)}
      </h2>
      <p className="mt-2 max-w-[62ch] text-[17px] text-foreground/80">
        {named.map((a, i) => (
          <Fragment key={a.slug}>
            {i > 0 && (i === named.length - 1 && others === 0 ? " et " : ", ")}
            <Link to={`/associations/${a.slug}`} className="text-primary underline underline-offset-4">
              {a.name}
            </Link>
          </Fragment>
        ))}
        {others > 0 && ` et ${others} ${others > 1 ? "autres associations" : "autre association"}`} {verb}.
      </p>
      <Link
        to={`/associations?departement=${list[0].departement_code}`}
        className="mt-1 inline-flex min-h-11 items-center text-[17px] font-semibold text-primary underline underline-offset-4"
      >
        Toutes les associations {departmentOf(departementName)}
      </Link>
    </section>
  );
};

export default DepartmentAssociations;
