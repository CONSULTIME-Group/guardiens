import { useState } from "react";
import { Plus } from "lucide-react";
import { Link } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { DEPARTMENT_CORNERS, type Corner } from "@/data/departmentCorners";
import { DEPARTMENT_MAPS } from "@/data/departmentMaps";
import { useCornerSitters } from "@/hooks/useCornerSitters";

const H = "font-heading font-bold text-foreground";
/** Espace insécable avant « : », « ; », « ? », « ! », « % » et « °C ». */
const fr = (t: string) => t.replace(/ ([:;?!%]|°C)/g, "\u00a0$1");

function DeptMap({ slug, label }: { slug: string; label: string }) {
  const m = DEPARTMENT_MAPS[slug];
  if (!m) return null;
  return (
    <svg viewBox={`-60 -12 ${m.w + 120} ${m.h + 24}`} role="img" aria-label={label} className="mx-auto block h-auto w-full max-w-[360px] font-sans md:max-w-none">
      <path d={m.path} className="fill-pastel-sage stroke-primary" strokeWidth={1.6} strokeLinejoin="round" />
      {m.rivers.map((r) => <path key={r.slice(0, 24)} d={r} fill="none" stroke="#7fa9b8" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />)}
      {m.estuary && <path d={m.estuary} fill="none" stroke="#7fa9b8" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />}
      {m.towns.map((t) => (
        <g key={t.name}>
          <circle cx={t.x} cy={t.y} r={t.main ? 7 : 4.5} fill="#8a5d3b" className="stroke-background" strokeWidth={2} />
          <text x={t.left ? t.x - 10 : t.x + 12} y={t.y + 6} textAnchor={t.left ? "end" : "start"} strokeWidth={4} paintOrder="stroke" strokeLinejoin="round"
            className={`fill-foreground stroke-background ${t.main ? "font-heading font-bold" : "font-medium"}`} fontSize={t.main ? 26 : 18}>{t.name}</text>
        </g>
      ))}
    </svg>
  );
}

function CornerBlock({ corner, sitters, first }: { corner: Corner; sitters?: string | null; first: boolean }) {
  const [open, setOpen] = useState(first);
  return (
    <article className="border-t-2 border-primary">
      <div className="relative flex items-center justify-between gap-4 py-4 md:pb-0">
        <div>
          <h3 className={`${H} text-[22px] leading-tight md:text-2xl`}>{corner.name}</h3>
          {sitters && <p className="mt-1 text-base font-medium text-primary">{sitters}</p>}
        </div>
        <Plus aria-hidden="true" className={`h-5 w-5 shrink-0 text-primary transition-transform motion-reduce:transition-none md:hidden ${open ? "rotate-45" : ""}`} />
        <button type="button" aria-expanded={open} aria-label={`${open ? "Replier" : "Déplier"} : ${corner.name}`} onClick={() => setOpen(!open)} className="absolute inset-0 md:hidden" />
      </div>
      <div className={`${open ? "block" : "hidden"} pb-7 md:block`}>
        {([["Avec le chien", corner.dog], ["À voir, à goûter", corner.enjoy], ["À écrire dans votre annonce", corner.write]] as const).map(([t, x]) => (
          <p key={t} className="mb-3 text-[17px] leading-relaxed text-foreground/80 md:mt-3">
            <strong className="block text-base font-semibold text-[#8a5d3b]">{t}</strong>{fr(x)}
          </p>
        ))}
        {corner.guides.length > 0 && (
          <p className="flex flex-wrap gap-x-5">
            {corner.guides.map((g) => <Link key={g.slug} to={`/guides/${g.slug}`} className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4">{g.label}</Link>)}
          </p>
        )}
      </div>
    </article>
  );
}

/** Lot DEP10 : confier sa maison dans le département, coin par coin. Bloc absent sans fiche relue. */
export default function DepartmentCorners({ slug, department, deptIn, publishHref, onPublish }: { slug: string; department: string; deptIn: string; publishHref: string; onPublish?: () => void }) {
  const d = DEPARTMENT_CORNERS[slug];
  const sitters = useCornerSitters(slug, d?.corners ?? []);
  if (!d) return null;
  const today = new Date().toISOString().slice(0, 10);
  return (
    <section className="mx-auto max-w-5xl border-t border-border px-4 py-10 md:py-14" data-testid="department-corners">
      <div className="grid items-center gap-x-16 gap-y-6 md:grid-cols-[minmax(0,1fr)_380px]">
        <div>
          <h2 className={`${H} text-balance text-[28px] leading-tight md:text-4xl`}>Confier sa maison {deptIn}, coin par coin</h2>
          <p className="mt-4 text-lg leading-relaxed text-foreground/80">{fr(d.lead)}</p>
        </div>
        <DeptMap slug={slug} label={`Carte : ${department}`} />
      </div>

      <div className="mt-8 grid gap-x-14 md:mt-10 md:grid-cols-2">
        {d.corners.map((c, i) => <CornerBlock key={c.name} corner={c} sitters={sitters?.[i]} first={i === 0} />)}
      </div>

      <h3 className={`${H} mt-8 text-[25px] md:text-3xl`}>Quand partez-vous ?</h3>
      <div className="mt-4 grid gap-x-14 md:grid-cols-2">
        {d.dates.filter((x) => !x.until || x.until >= today).map((x) => (
          <div key={x.title} className="border-t border-border py-4">
            <h4 className={`${H} text-xl lining-nums`}>{x.title}</h4>
            <p className="mt-1 text-[17px] leading-relaxed text-foreground/80">{fr(x.text)}</p>
          </div>
        ))}
      </div>

      <div className="mt-7 rounded-3xl bg-pastel-sage p-6 text-pastel-sage-ink md:flex md:items-center md:justify-between md:gap-12 md:px-11 md:py-8">
        <div>
          <h3 className="font-heading text-[23px] font-bold leading-tight md:text-[26px]">Racontez votre coin à vous</h3>
          <p className="mt-2 max-w-xl text-lg leading-relaxed">{fr("La boulangerie, la promenade du soir, le meilleur marché : c'est ce qui donne envie de venir. Vos dates et quelques lignes suffisent pour commencer.")}</p>
        </div>
        <Button asChild size="lg" className="mt-9 shrink-0 rounded-full md:mt-0"><Link to={publishHref} onClick={onPublish}>Écrire mon annonce</Link></Button>
      </div>

      <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
        Sources, lues le 30 décembre 2026 :{" "}
        {d.sources.map((s, i) => <span key={s.url}>{i > 0 && ", "}<a href={s.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{s.label}</a></span>)}
        . Les règles peuvent changer, le panneau sur place fait foi.
      </p>
    </section>
  );
}
