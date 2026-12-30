import { Link } from "@/lib/router-compat";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ASSOCIATION_THEMES, associationPlaceLabel, associationThemeRank } from "@/lib/associationLabels";
import { departmentIn, departmentOf } from "@/lib/departmentGrammar";
import type { PublicAssociation } from "@/components/associations/types";

type Row = Pick<PublicAssociation, "slug" | "name" | "city" | "departement_code" | "departement_name" | "association_type" | "tagline" | "photos_authorized">;

const SHOWN = 3;

/** Suite d'une fiche : celles du même département, sinon celles du même thème ailleurs. */
export default function NearbyAssociations({ association }: { association: PublicAssociation }) {
  const { slug, departement_code: code, departement_name: name } = association;
  const types: readonly string[] = ASSOCIATION_THEMES[associationThemeRank(association.association_type)].types;

  const { data = [] } = useQuery<Row[]>({
    queryKey: ["associations-suite", slug],
    staleTime: 10 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("public_animal_associations" as any)
        .select("slug, name, city, departement_code, departement_name, association_type, tagline, photos_authorized")
        .or(`departement_code.eq.${code},association_type.in.(${types.join(",")})`)
        .neq("slug", slug)
        .order("name");
      if (error) throw error;
      return ((data as any) ?? []) as Row[];
    },
  });

  // Le même thème d'abord, puis celles qui ont validé leur fiche.
  const rank = (a: Row) => (types.includes(a.association_type) ? 0 : 2) + (a.photos_authorized ? 0 : 1);
  const near = data.filter((a) => a.departement_code === code);
  const list = [...(near.length > 0 ? near : data)].sort((a, b) => rank(a) - rank(b)).slice(0, SHOWN);

  return (
    <section>
      <h2 className="font-heading text-2xl font-semibold leading-tight text-foreground">
        {near.length > 0 ? `${departmentIn(name).replace(/^./, (c) => c.toUpperCase())}, elles aussi` : "D'autres associations à aider"}
      </h2>
      {list.length > 0 && (
        <ul className="mt-1">
          {list.map((a) => (
            <li key={a.slug} className="border-b border-border">
              <Link to={`/associations/${a.slug}`} className="group block py-3.5">
                <span className="block text-[17px] font-semibold text-foreground group-hover:underline">
                  {a.name}
                  {near.length === 0 && `, ${associationPlaceLabel(a.city, a.departement_name)}`}
                </span>
                {a.tagline && <span className="block text-[17px] leading-snug text-foreground/80">{a.tagline}</span>}
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Link
        to={near.length > 0 ? `/associations?departement=${code}` : "/associations"}
        className="mt-1 inline-flex min-h-11 items-center text-[17px] font-semibold text-primary underline underline-offset-4"
      >
        {near.length > 0 ? `Toutes les associations ${departmentOf(name)}` : "Toutes les associations"}
      </Link>
    </section>
  );
}
