/**
 * Lot TDB3 (31/12/2026, maquette https://claude.ai/artifact/S3GVochDcJqsFzLV1NeQvm, « go » de Jérémie à 13 h 00) :
 * les prochaines semaines du membre sur un même chemin. Une feuille de calendrier par étape, Alma au bout.
 * Vertical au téléphone, en trois colonnes à l'ordinateur.
 */
import type { ReactNode } from "react";
import { Link } from "@/lib/router-compat";
import { getOptimizedImageUrl } from "@/lib/imageOptim";
import { monthName } from "@/lib/perrons";
import { cn } from "@/lib/utils";
import { H2, LINK, SOFT, WRAP } from "./parts";
import lavis from "@/assets/sorties/lavis-240.webp";

const SHORT: Readonly<Record<string, string>> = { janvier: "janv.", février: "févr.", juillet: "juil.", septembre: "sept.", octobre: "oct.", novembre: "nov.", décembre: "déc." };

/** `date` : « 2027-01-30 ». Sans jour connu, un point d'interrogation. */
export function Leaf({ date, month, muted }: { date?: string | null; month?: string | null; muted?: boolean }) {
  const name = monthName(date ?? month ?? "");
  return (
    <span aria-hidden="true" className="relative z-10 flex h-[62px] w-[56px] shrink-0 -rotate-2 flex-col items-center overflow-hidden rounded-[9px] border border-[#D3C4AC] bg-card">
      <span className={cn("min-h-[21px] w-full py-[2px] text-center text-[12px] font-semibold leading-[17px]", muted ? "bg-[#E8DCC8] text-[#7A5233]" : "bg-[#B4653A] text-white")}>{SHORT[name] ?? name}</span>
      <span className="flex flex-1 items-center font-heading text-[25px] font-semibold leading-none">{date ? Number(date.slice(8, 10)) : "?"}</span>
    </span>
  );
}

export interface StopProps {
  leaf: ReactNode;
  photo?: string | null;
  /** Aquarelle sur son lavis, quand il n'y a pas de photo. */
  art?: string | null;
  title: string;
  sub?: ReactNode;
  note?: string | null;
  /** Toute l'étape mène là. Sinon, les gestes vivent dans `children`. */
  to?: string;
  onClick?: () => void;
  /** Un seul geste, sous le texte. */
  cta?: ReactNode;
  children?: ReactNode;
  testId?: string;
}

export function Stop({ leaf, photo, art, title, sub, note, to, onClick, cta, children, testId }: StopProps) {
  const body = (
    <>
      {photo ? <img src={getOptimizedImageUrl(photo, 480, 65)} alt="" loading="lazy" decoding="async" className="order-2 h-[84px] w-[104px] shrink-0 rounded-[12px] object-cover max-[359px]:h-[60px] max-[359px]:w-[72px] lg:order-none lg:h-[230px] lg:w-full lg:rounded-[18px]" />
        : art ? (
          <span aria-hidden="true" className="relative order-2 flex h-[92px] w-[104px] shrink-0 items-center justify-center max-[359px]:hidden lg:order-none lg:h-[230px] lg:w-full">
            <img src={lavis} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-fill dark:opacity-20" />
            <img src={art} alt="" loading="lazy" className="relative h-[86%] max-w-[92%] object-contain" />
          </span>
        ) : null}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="font-heading text-[20px] font-semibold leading-tight text-balance lg:text-[24px]">{title}</span>
        {sub && <span className={SOFT}>{sub}</span>}
        {note && <span className="text-[16px] font-semibold leading-snug text-primary">{note}</span>}
        {cta}
      </span>
    </>
  );
  const row = "flex items-start gap-3 text-foreground no-underline lg:flex-col lg:items-stretch";
  return (
    <li data-testid={testId} className="relative flex min-w-0 gap-4 pb-8 max-[359px]:gap-3 lg:flex-col lg:pb-0">
      {leaf}
      <div className="flex min-w-0 flex-1 flex-col">
        {to ? <Link to={to} onClick={onClick} className={row}>{body}</Link> : <div className={row}>{body}</div>}
        {children}
      </div>
    </li>
  );
}

/** Place gardée pendant la lecture : mêmes hauteurs, l'écran ne saute pas. */
export function StopWait() {
  return (
    <li aria-hidden="true" className="relative flex animate-pulse gap-4 pb-8 motion-reduce:animate-none lg:flex-col lg:pb-0">
      <span className="relative z-10 h-[62px] w-[56px] shrink-0 rounded-[9px] bg-muted" />
      <span className="flex min-h-[112px] flex-1 items-start gap-3 lg:min-h-[310px] lg:flex-col">
        <span className="order-2 h-[84px] w-[104px] shrink-0 rounded-[12px] bg-muted/60 lg:order-none lg:h-[230px] lg:w-full lg:rounded-[18px]" />
        <span className="flex w-full flex-1 flex-col gap-2"><span className="h-5 w-4/5 rounded bg-muted/60" /><span className="h-4 w-3/5 rounded bg-muted/60" /></span>
      </span>
    </li>
  );
}

export default function WeeksPath({ title, intro, count, alma, side, waiting, children }: {
  title: string; intro?: ReactNode;
  /** Nombre d'étapes : elles se partagent la largeur à l'ordinateur. */
  count: number;
  /** La ligne d'Alma, dernière étape. */
  alma?: ReactNode;
  side?: { to: string; label: string; onClick?: () => void };
  waiting?: boolean; children: ReactNode;
}) {
  return (
    <section className={cn(WRAP, "mt-10 lg:mt-14")} data-testid="home2-weeks" aria-busy={waiting || undefined}>
      <h2 className={H2}>{title}</h2>
      {intro && <p className={cn("m-0 mt-1", SOFT)}>{intro}</p>}
      <div className="relative mt-5 lg:mt-7">
        <span aria-hidden="true" className="absolute bottom-0 left-[27px] top-6 border-l-2 border-dotted border-[#B9AB95] lg:bottom-auto lg:left-0 lg:right-0 lg:top-[31px] lg:border-l-0 lg:border-t-2" />
        <ol className={cn("relative m-0 list-none p-0 lg:grid lg:gap-10", count === 2 ? "lg:grid-cols-2" : "lg:grid-cols-3")}>{children}</ol>
      </div>
      {(alma || side) && (
        <div className="relative lg:mt-10 lg:flex lg:items-center lg:justify-between lg:gap-8">
          <div className="min-w-0 flex-1">{alma}</div>
          {side && <p className="m-0 mt-4 text-center lg:mt-0 lg:shrink-0"><Link to={side.to} onClick={side.onClick} className={LINK}>{side.label}</Link></p>}
        </div>
      )}
    </section>
  );
}
