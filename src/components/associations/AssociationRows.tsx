import { useState } from "react";
import { Link } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { associationPlaceLabel } from "@/lib/associationLabels";
import { associationLine, groupByRhythm, isNationwide } from "@/lib/associationRhythm";
import type { PublicAssociation } from "@/components/associations/types";

/** Au-delà, un groupe se déplie. Les liens restent dans la page (attribut hidden), pour les moteurs. */
const ROWS_SHOWN = 5;

const Group = ({ id, label, items }: { id: string; label: string; items: PublicAssociation[] }) => {
  const [open, setOpen] = useState(false);
  // Une seule fiche cachée coûterait plus de place que le bouton.
  const limit = open || items.length <= ROWS_SHOWN + 1 ? items.length : ROWS_SHOWN;
  return (
    <div className="border-t border-border pt-4 md:flex md:gap-10" data-testid={`rythme-${id}`}>
      <h3 className="font-heading text-[22px] font-semibold leading-tight text-primary md:w-[270px] md:shrink-0 md:pt-2">
        {label}
      </h3>
      <div className="min-w-0 flex-1">
        <ul>
          {items.map((a, i) => (
            <li key={a.id} hidden={i >= limit}>
              <Link to={`/associations/${a.slug}`} className="group block py-3">
                <span className="block text-[19px] font-semibold leading-snug text-foreground group-hover:underline">
                  {a.name}
                </span>
                <span className="block text-[17px] leading-snug text-foreground/80">{associationLine(a)}</span>
                <span className="mt-0.5 block text-[15px] text-muted-foreground">
                  {isNationwide(a) ? "Partout en France" : associationPlaceLabel(a.city, a.departement_name)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        {limit < items.length && (
          <Button type="button" variant="outline" className="mb-4 mt-1 min-h-11 rounded-full" onClick={() => setOpen(true)}>
            Voir les {items.length - limit} autres
          </Button>
        )}
      </div>
    </div>
  );
};

/** Les associations, rangées selon le temps qu'elles demandent. */
export default function AssociationRows({ items }: { items: PublicAssociation[] }) {
  return (
    <div className="mt-6 space-y-4">
      {groupByRhythm(items).map((g) => (
        <Group key={g.key} id={g.key} label={g.label} items={g.items} />
      ))}
    </div>
  );
}
