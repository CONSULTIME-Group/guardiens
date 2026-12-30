import { Link } from "@/lib/router-compat";
import { DEPARTMENT_DISCOVER, type DiscoverItem } from "@/data/departmentDiscover";

const H3 = "font-heading text-xl md:text-2xl font-bold text-foreground";
const LINK = "font-medium text-primary underline underline-offset-4";

/** Espace insécable avant « : », « ; », « ? », « ! » et « % ». */
const fr = (t: string) => t.replace(/ ([:;?!%])/g, "\u00a0$1");

function Items({ items, columns }: { items: DiscoverItem[]; columns: string }) {
  return (
    <ul className={`mt-3 grid gap-x-12 ${columns}`}>
      {items.map((s) => (
        <li key={s.name} className="border-t border-border py-3 text-base leading-relaxed text-foreground/80">
          <strong className="block font-semibold text-foreground">{s.name}</strong>
          {fr(s.text)}
        </li>
      ))}
    </ul>
  );
}

/** Lot DEP8 : le département vécu pendant une garde. Bloc absent sans fiche relue. */
export default function DepartmentDiscover({ slug, deptIn, publishHref, onPublish }: { slug: string; deptIn: string; publishHref: string; onPublish?: () => void }) {
  const d = DEPARTMENT_DISCOVER[slug];
  if (!d) return null;
  return (
    <section className="max-w-5xl mx-auto px-4 py-10 md:py-12 border-t border-border" data-testid="department-discover">
      <h2 className="font-heading text-2xl md:text-3xl font-bold text-foreground mb-3">Passer une garde {deptIn}</h2>
      <p className="max-w-3xl text-lg leading-relaxed text-foreground/80">{fr(d.portrait)}</p>

      <div className="mt-10 grid gap-x-12 gap-y-6 md:grid-cols-[3fr_2fr] md:items-start">
        <div>
          <h3 className={H3}>Sortir avec le chien</h3>
          <Items items={d.dogs.walks} columns="" />
        </div>
        <div className="rounded-3xl bg-pastel-sage p-6 text-pastel-sage-ink">
          <h4 className="text-lg font-semibold">À savoir avant de partir</h4>
          <ul className="mt-3 space-y-3 text-base leading-relaxed">
            {d.dogs.rules.map((r) => <li key={r}>{fr(r)}</li>)}
          </ul>
          <p className="mt-4 text-base leading-relaxed">
            Nos guides de balade :{" "}
            {d.dogs.guides.map((g, i) => (
              <span key={g.slug}>{i > 0 && ", "}<Link to={`/guides/${g.slug}`} className="font-medium underline underline-offset-4">{g.city}</Link></span>
            ))}.
          </p>
        </div>
      </div>

      <h3 className={`${H3} mt-10`}>À voir pendant la garde</h3>
      <Items items={d.see} columns="sm:grid-cols-2 lg:grid-cols-3" />

      <h3 className={`${H3} mt-10`}>À table</h3>
      <Items items={d.taste} columns="sm:grid-cols-2 lg:grid-cols-3" />

      <h3 className={`${H3} mt-10`}>Selon la saison</h3>
      <Items items={d.seasons} columns="md:grid-cols-3" />

      <div className="mt-10 max-w-3xl">
        <h3 className={H3}>Et dans votre annonce ?</h3>
        <p className="mt-2 text-base leading-relaxed text-foreground/80">Racontez votre coin, c'est ce qui donne envie de venir. Un exemple à adapter :</p>
        <p className="mt-4 font-heading text-lg italic leading-relaxed text-foreground md:text-xl">« {fr(d.example)} »</p>
        <Link to={publishHref} onClick={onPublish} className={`mt-3 inline-flex min-h-11 items-center ${LINK}`}>Écrire mon annonce</Link>
      </div>

      <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
        Sources, lues le 30 décembre 2026 :{" "}
        {d.sources.map((s, i) => (
          <span key={s.url}>
            {i > 0 && ", "}
            <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{s.label}</a>
          </span>
        ))}
        . Les règles peuvent changer : un panneau sur place fait foi.
      </p>
    </section>
  );
}
