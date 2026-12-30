import { Link } from "@/lib/router-compat";

/** Passage vers les associations depuis Entraide et Sorties (lot ASSO-5a) : une phrase, un lien. */
export default function AssociationsTeaser({ className = "" }: { className?: string }) {
  return (
    <section className={className} data-testid="associations-teaser">
      <h2 className="font-heading text-2xl font-semibold leading-tight text-foreground">Aider une association, aussi</h2>
      <p className="mt-2 text-[17px] text-foreground/80">
        Une fois, chaque mois ou chaque semaine : à chacun son rythme.
      </p>
      <Link
        to="/associations"
        className="inline-flex min-h-11 items-center text-[17px] font-semibold text-primary underline underline-offset-4"
      >
        Donner de son temps à une association
      </Link>
    </section>
  );
}
