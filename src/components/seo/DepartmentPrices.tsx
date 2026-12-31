import type { DepartmentPrices as Prices } from "@/data/departmentLocal";

/** Insécables devant la ponctuation double, dans les milliers et avant « F CFP ». */
const typo = (t: string) => t.replace(/ ([:;?!%])/g, "\u00a0$1").replace(/(\d) (?=\d{3})/g, "$1\u00a0").replace(/ F CFP/g, "\u00a0F\u00a0CFP");

/** Prix relevés sur place : ce que coûte chaque solution, puis le total pour un mois d'absence. */
export default function DepartmentPrices({ prices }: { prices: Prices }) {
  return (
    <section className="mx-auto max-w-5xl border-t border-border px-4 py-10 md:py-12" data-testid="department-prices">
      <h2 className="mb-3 font-heading text-2xl font-bold text-foreground md:text-3xl">{typo(prices.title)}</h2>
      <p className="max-w-3xl text-lg leading-relaxed text-foreground/80">{typo(prices.intro)}</p>
      <ul className="mt-5">
        {prices.rows.map((r) => (
          <li key={r.solution} className="grid gap-x-8 border-t border-border py-4 md:grid-cols-[1fr_auto]">
            <div>
              <h3 className="font-heading text-xl font-bold leading-snug text-foreground">{typo(r.solution)}</h3>
              <p className="text-[17px] text-foreground">{typo(r.price)}</p>
              <p className="max-w-2xl text-base leading-normal text-muted-foreground">{typo(r.note)}</p>
            </div>
            <p className="mt-2 text-lg font-semibold text-primary md:mt-0 md:text-right">{typo(r.month)}<span className="font-normal text-muted-foreground"> pour un mois</span></p>
          </li>
        ))}
      </ul>
      <p className="max-w-3xl border-t border-border pt-4 text-base leading-relaxed text-foreground/80">{typo(prices.note)}</p>
      <details className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
        <summary className="flex min-h-11 cursor-pointer items-center underline underline-offset-4">Nos sources, lues le 31 décembre 2026</summary>
        <p>{prices.sources.map((s, i) => <span key={s.url}>{i > 0 && ", "}<a href={s.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{s.label}</a></span>)}.</p>
      </details>
    </section>
  );
}
