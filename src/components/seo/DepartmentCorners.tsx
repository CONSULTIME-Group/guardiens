import { useState } from "react";
import { Check } from "lucide-react";
import marche from "@/assets/accueil/f-marche.webp";
import { Link } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { DEPARTMENT_CORNERS, type Corner, type DepartmentCorners as Data } from "@/data/departmentCorners";
import { DEPARTMENT_MAPS } from "@/data/departmentMaps";
import { useCornerSitters } from "@/hooks/useCornerSitters";
import "./departmentCorners.css";

const H = "font-heading font-bold text-foreground";
const H4 = `${H} text-xl leading-snug`;
/** Espace insécable avant « : », « ; », « ? », « ! », « % » et « °C ». */
const fr = (t: string) => t.replace(/ ([:;?!%]|°C)/g, "\u00a0$1");
/** Texte avec liens internes : « à [Bron](/guides/bron) ». */
const rich = (t: string) => fr(t).split(/(\[[^\]]+\]\([^)]+\))/).map((x) => {
  const m = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(x);
  return m ? <Link key={x} to={m[2]} className="font-medium text-primary underline underline-offset-4">{m[1]}</Link> : x;
});
const CHIP: Record<string, string> = { "En laisse": "bg-pastel-sage text-pastel-sage-ink", "Sans laisse": "bg-primary text-primary-foreground", "Fermé": "bg-[#f3dfd3] text-[#7a3f22]" };
const COLOR = { green: "hsl(var(--primary))", gold: "#e0a93b", blue: "#a9c7d1", terra: "#c9744a" };
const MONTHS = ["janv.", "févr.", "mars", "avril", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
/** Position d'un jour MM-JJ dans l'année, en pour cent. */
const at = (d: string) => ((Date.UTC(2027, Number(d.slice(0, 2)) - 1, Number(d.slice(3))) - Date.UTC(2027, 0, 1)) / 864e5 / 365) * 100;

function CornerMap({ slug, corners, active, onPick }: { slug: string; corners: Corner[]; active: string; onPick: (id: string) => void }) {
  const m = DEPARTMENT_MAPS[slug];
  return (
    <svg viewBox={`-10 ${-10 - (m.top ?? 0)} ${m.w + 24} ${m.h + 20 + (m.top ?? 0)}`} role="group" aria-label="Choisir un coin sur la carte" className="mx-auto block h-auto w-full max-w-[340px] md:max-w-none">
      {m.shore && <path d={m.shore} fill={COLOR.blue} aria-hidden="true" />}
      {corners.map((c) => (
        <path key={c.id} d={m.zones[c.id].path} role="button" tabIndex={0} aria-label={c.name} aria-pressed={active === c.id} className="corner-zone" strokeWidth={5} strokeLinejoin="round"
          onClick={() => onPick(c.id)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onPick(c.id); } }} />
      ))}
      <g className="pointer-events-none" aria-hidden="true">
        {[...m.rivers, ...(m.estuary ? [m.estuary] : [])].map((r) => <path key={r.slice(0, 24)} d={r} fill="none" stroke={COLOR.blue} strokeWidth={r === m.estuary ? 10 : 5} strokeLinecap="round" strokeLinejoin="round" />)}
        {m.lake && <path d={m.lake} fill={COLOR.blue} />}
        {corners.map((c) => {
          const z = m.zones[c.id];
          return (
            <text key={c.id} x={z.x} y={z.y} textAnchor="middle" fontSize={z.size} className={`font-heading font-bold ${active === c.id && !z.outside ? "fill-primary-foreground" : "fill-pastel-sage-ink"}`}>
              {z.lines.map((l, i) => <tspan key={l} x={z.x} dy={i ? z.size * 1.08 : 0}>{l}</tspan>)}
            </text>
          );
        })}
      </g>
    </svg>
  );
}

function CornerPanel({ corner: c, sitters, hidden }: { corner: Corner; sitters?: string | null; hidden: boolean }) {
  return (
    <div hidden={hidden} data-corner={c.id}>
      <img src={c.image} alt={c.alt} width={960} height={340} loading="lazy" decoding="async" className="corner-art block h-auto w-full" />
      <h3 className={`${H} mt-3 text-[27px] leading-tight md:text-[34px]`}>{c.name}</h3>
      {sitters && <p className="mt-1.5 text-[17px] font-medium text-primary">{sitters}</p>}
      <p className="mt-3 text-[17px] leading-relaxed text-foreground/80">{fr(c.intro)}</p>
      <div className="mt-5 flex items-end gap-3">
        <h4 className={`${H4} flex-1 text-balance pb-2`}>{fr(c.dogTitle)}</h4>
        <img src={marche} alt="" width={62} height={68} loading="lazy" decoding="async" className="h-[68px] w-[62px] object-contain" />
      </div>
      <dl className="border-b border-border">
        {c.dog.map(([k, v]) => (
          <div key={k} className="border-t border-border py-3 md:flex md:gap-[18px]">
            <dt className={`inline-flex h-[30px] shrink-0 items-center justify-center rounded-full px-3.5 text-base font-medium md:w-[136px] ${CHIP[k] ?? "bg-[#f1e6c9] text-[#5f4a12]"}`}>{k}</dt>
            <dd className="mt-1.5 text-[17px] leading-normal text-foreground/80 md:mt-0.5">{rich(v)}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-6 grid gap-x-8 gap-y-5 md:grid-cols-2">
        {([["À voir", c.see], ["À table", c.table]] as const).map(([t, list]) => (
          <div key={t}>
            <h4 className={`${H4} mb-1.5`}>{t}</h4>
            <ul>{list.map(([name, text]) => <li key={name} className="py-2 text-[17px] leading-normal text-foreground/80"><strong className="block font-semibold text-foreground">{fr(name)}</strong>{fr(text)}</li>)}</ul>
          </div>
        ))}
      </div>
      <p className="mt-4 text-[17px] leading-normal text-foreground/80"><strong className="font-semibold text-[#8a5d3b]">Bon à savoir.</strong> {fr(c.tip)}</p>
      {c.links.length > 0 && (
        <>
          <h4 className={`${H4} mt-5`}>Pour aller plus loin</h4>
          <ul className="mt-1 flex flex-wrap gap-x-6">{c.links.map((l) => <li key={l.to}><Link to={l.to} className="inline-flex min-h-11 items-center text-[17px] font-medium text-primary underline underline-offset-4">{l.label}</Link></li>)}</ul>
        </>
      )}
    </div>
  );
}

function YearBand({ d, deptIn }: { d: Data; deptIn: string }) {
  const today = new Date().toISOString().slice(0, 10);
  const holidays = d.holidays.filter((h) => h.to >= today);
  const items = [
    ...(holidays.length ? [{ color: "green" as const, title: "Les vacances scolaires", text: `${holidays.map((h) => h.text).join(", puis ")} ${holidays[0].to.slice(0, 4)}. Publiez dès que vos dates sont sûres.`, row: 0, bars: holidays.map((h) => [h.from.slice(5), h.to.slice(5)] as [string, string]) }] : []),
    ...d.year,
  ];
  const rows = Math.max(...items.map((i) => i.row)) + 1;
  return (
    <div className="mt-12 border-t border-border pt-9 md:mt-16 md:pt-11">
      <h3 className={`${H} text-[27px] leading-tight md:text-[34px]`}>Une année {deptIn}</h3>
      <p className="mt-2 text-lg text-foreground/80">Ce que votre gardien devra savoir selon vos dates. Moyennes relevées {d.station}.</p>
      <div aria-hidden="true" className="mt-5">
        <div className="grid grid-cols-12 text-[15px] text-muted-foreground">
          {MONTHS.map((m) => <span key={m} className="border-l border-border pb-2 text-center md:pl-2 md:text-left"><span className="uppercase md:hidden">{m[0]}</span><span className="hidden md:inline">{m}</span></span>)}
        </div>
        {Array.from({ length: rows }, (_, r) => (
          <div key={r} className="relative mb-2 h-[18px] rounded-lg bg-[#f1ebdf]">
            {items.filter((i) => i.row === r).flatMap((i) => i.bars.map(([a, b]) => <span key={i.title + a} className="absolute inset-y-0 rounded-lg" style={{ left: `${at(a)}%`, width: `${at(b) - at(a) + 0.27}%`, background: COLOR[i.color] }} />))}
          </div>
        ))}
      </div>
      <div className="mt-5 grid gap-x-7 gap-y-4 md:grid-cols-4">
        {items.map((i) => (
          <div key={i.title}>
            <h4 className="flex items-start gap-2.5 font-body text-[17px] font-semibold lining-nums leading-normal text-foreground"><span className="mt-1.5 h-3.5 w-3.5 shrink-0 rounded-[5px]" style={{ background: COLOR[i.color] }} />{fr(i.title)}</h4>
            <p className="text-[17px] leading-normal text-foreground/80">{fr(i.text)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Lot DEP10 : la fiche du département, un coin à la fois. Les quatre coins restent dans la page servie. Bloc absent sans fiche relue. */
export default function DepartmentCorners({ slug, deptIn, publishHref, onPublish }: { slug: string; deptIn: string; publishHref: string; onPublish?: () => void }) {
  const d = DEPARTMENT_CORNERS[slug];
  const [active, setActive] = useState<string | null>(null);
  const sitters = useCornerSitters(slug, d?.corners ?? []);
  if (!d) return null;
  const current = d.corners.find((c) => c.id === active) ?? d.corners[0];
  return (
    <section className="mx-auto max-w-5xl border-t border-border px-4 py-10 md:py-14" data-testid="department-corners">
      <h2 className={`${H} max-w-3xl text-balance text-[31px] leading-[1.14] md:text-[44px]`}>Où se trouve votre maison {deptIn}&nbsp;?</h2>
      <p className="mt-3 text-lg leading-normal text-foreground/80 md:text-xl">Touchez votre coin sur la carte pour voir ce qui attend votre gardien.</p>
      <div className="mt-5 md:mt-8 md:grid md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:grid-rows-[auto_1fr] md:items-start md:gap-x-14">
        <CornerMap slug={slug} corners={d.corners} active={current.id} onPick={setActive} />
        <div className="mt-4 md:col-start-2 md:row-span-2 md:row-start-1 md:mt-0" aria-live="polite">
          {d.corners.map((c, i) => <CornerPanel key={c.id} corner={c} sitters={sitters?.[i]} hidden={c.id !== current.id} />)}
        </div>
        <div className="mt-7 rounded-[22px] bg-[#fbf6ec] p-6 shadow-[0_10px_28px_rgba(90,66,34,.10)]">
          <h4 className={H4}>À dire dans votre annonce</h4>
          <ul className="mt-2">{current.write.map((w) => <li key={w} className="flex gap-2.5 py-1 text-lg leading-normal"><Check aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-primary" />{w}</li>)}</ul>
          <p className="mt-4 text-[17px] leading-relaxed text-foreground/80"><strong className="block font-semibold text-[#8a5d3b]">Par exemple</strong>{"«\u00a0"}{fr(current.example)}{"\u00a0»"}</p>
          <div className="mt-9 flex justify-center"><Button asChild size="lg"><Link to={publishHref} onClick={onPublish}>Écrire mon annonce</Link></Button></div>
        </div>
      </div>
      <YearBand d={d} deptIn={deptIn} />
      <details className="mt-7 text-[15px] leading-relaxed text-muted-foreground">
        <summary className="flex min-h-11 cursor-pointer items-center underline underline-offset-4">Nos sources, lues le {d.read ?? "30 décembre 2026"}</summary>
        <p>
          {d.sources.map((s, i) => <span key={s.url}>{i > 0 && ", "}<a href={s.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{s.label}</a></span>)}
          . Les règles peuvent changer, le panneau sur place fait foi.
        </p>
      </details>
    </section>
  );
}
