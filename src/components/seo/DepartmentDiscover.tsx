import { DEPARTMENT_DISCOVER } from "@/data/departmentDiscover";

/** Lot DEP8 : le propriétaire voit ce que sa région offre à un gardien. Bloc absent sans fiche relue. */
export default function DepartmentDiscover({ slug, deptIn }: { slug: string; deptIn: string }) {
  const d = DEPARTMENT_DISCOVER[slug];
  if (!d) return null;
  return (
    <section className="max-w-5xl mx-auto px-4 py-10 md:py-12 border-t border-border" data-testid="department-discover">
      <h2 className="font-heading text-2xl md:text-3xl font-bold text-foreground mb-3">Ce qui donne envie de venir garder {deptIn}</h2>
      <p className="max-w-3xl text-lg leading-relaxed text-foreground/80">{d.known} De quoi séduire un gardien : dites dans votre annonce ce que vous aimez autour de chez vous.</p>
      <div className="mt-6 grid gap-x-16 gap-y-8 md:grid-cols-2">
        <div>
          <h3 className="font-heading text-xl font-bold text-foreground">À voir</h3>
          <ul className="mt-2">
            {d.see.map((s) => (
              <li key={s.name} className="border-t border-border py-3 text-base leading-relaxed text-foreground/80">
                <strong className="block font-semibold text-foreground">{s.name}</strong>
                {s.text}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="font-heading text-xl font-bold text-foreground">À goûter</h3>
          <p className="mt-2 border-t border-border py-3 text-base leading-relaxed text-foreground/80">{d.taste}</p>
        </div>
      </div>
      <p className="mt-4 text-sm text-muted-foreground">
        Sources :{" "}
        {d.sources.map((s, i) => (
          <span key={s.url}>
            {i > 0 && ", "}
            <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{s.label}</a>
          </span>
        ))}
        .
      </p>
    </section>
  );
}
