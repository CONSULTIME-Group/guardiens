import type { DepartmentLocal } from "@/data/departmentLocal";

/** Espaces insécables devant la ponctuation double et dans les numéros. */
const typo = (t: string) => t.replace(/ ([:;?!%])/g, "\u00a0$1").replace(/\d{2}(?: \d{2}){2,}/g, (n) => n.replace(/ /g, "\u00a0"));

/** Vétérinaires de garde d'un territoire d'outre-mer : un numéro à toucher, par secteur, avec sa source. */
export default function DepartmentVets({ local, deptIn }: { local: DepartmentLocal; deptIn: string }) {
  return (
    <section className="mx-auto max-w-5xl border-t border-border px-4 py-10 md:py-12" data-testid="department-vets">
      <h2 className="mb-3 font-heading text-2xl font-bold text-foreground md:text-3xl">Vétérinaire de garde {deptIn}&nbsp;: qui appeler&nbsp;?</h2>
      <p className="max-w-3xl text-lg leading-relaxed text-foreground/80">À recopier dans vos consignes, avec le numéro de votre vétérinaire habituel.</p>
      <ul className="mt-5 grid gap-x-12 md:grid-cols-2">
        {local.vets.map((v) => (
          <li key={v.phone} className="border-t border-border py-4">
            <h3 className="font-heading text-xl font-bold leading-snug text-foreground">{v.place}</h3>
            <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-[17px] text-foreground">
              {v.name}
              <a href={`tel:${v.tel}`} className="inline-flex min-h-11 items-center whitespace-nowrap font-semibold text-primary underline underline-offset-4">{v.phone}</a>
            </p>
            <p className="text-base leading-normal text-muted-foreground">{typo(v.note)}</p>
          </li>
        ))}
      </ul>
      <p className="mt-4 max-w-3xl border-t border-border pt-4 text-base leading-relaxed text-foreground/80">{typo(local.vetsNote)}</p>
      <details className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
        <summary className="flex min-h-11 cursor-pointer items-center underline underline-offset-4">Nos sources, lues le 31 décembre 2026</summary>
        <p>{local.sources.map((s, i) => <span key={s.url}>{i > 0 && ", "}<a href={s.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{s.label}</a></span>)}.</p>
      </details>
    </section>
  );
}
