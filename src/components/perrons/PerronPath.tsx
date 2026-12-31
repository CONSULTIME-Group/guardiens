/**
 * Lot PER5 (maquette https://claude.ai/artifact/7vdrwUVo75sv4vvwZngdt5) : comment un groupe se forme, en trois étapes
 * dessinées. Avant le oui, c'est la règle ; ensuite, c'est l'endroit où l'on en est.
 */
import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { Portrait } from "@/components/perrons/room/RoomParts";
import { nameOf } from "@/lib/perronRoom";
import { cn } from "@/lib/utils";

export interface PathPerson { first_name: string | null; avatar_url: string | null }

const Free = () => <span className="block h-[46px] w-[46px] rounded-full border-2 border-dashed border-[#A89A85] bg-background" />;
const Leaf = ({ day }: { day: number | null }) => (
  <span className="relative flex h-[50px] w-[46px] -rotate-3 flex-col items-center rounded-[8px] border border-[#D3C4AC] bg-card pt-[14px]">
    <span className="absolute inset-x-0 top-0 h-[11px] rounded-t-[7px] bg-[#B4653A]" />
    <span className="font-heading text-[19px] font-semibold leading-none">{day ?? "?"}</span>
  </span>
);

/** `done` : nombre d'étapes franchies, de 0 à 3. */
export default function PerronPath({ done, me, others = [], day = null }: { done: 0 | 1 | 2 | 3; me: PathPerson; others?: PathPerson[]; day?: number | null }) {
  const steps: Array<{ key: string; art: ReactNode; text: string }> = [
    { key: "oui", art: <Portrait person={me} size={46} />, text: "Vous dites oui" },
    {
      key: "groupe",
      art: <><Portrait person={me} size={46} /><span className="-ml-3 flex">{others[0] ? <Portrait person={others[0]} size={46} /> : <Free />}</span></>,
      text: done < 2 ? "À partir de deux, le groupe se forme" : others.length === 1 ? `${nameOf(others[0])} aussi, le groupe est formé` : "Le groupe est formé",
    },
    { key: "jour", art: <Leaf day={day} />, text: done === 3 ? "Le jour est choisi" : "Le jour se choisit ensemble" },
  ];
  return (
    <ol aria-label="Comment se forme un groupe" className="relative m-0 grid list-none grid-cols-3 gap-2 p-0 lg:grid-cols-1 lg:gap-5" data-testid="perron-path" data-done={done}>
      <span aria-hidden="true" className="absolute left-[16%] right-[16%] top-[27px] border-t-2 border-dotted border-[#B9AB95] lg:bottom-[30px] lg:left-[44px] lg:right-auto lg:top-[30px] lg:border-l-2 lg:border-t-0" />
      {steps.map((s, i) => (
        <li key={s.key} aria-current={i === done && done > 0 ? "step" : undefined} className="relative flex flex-col items-center gap-2 text-center lg:flex-row lg:gap-4 lg:text-left">
          <span aria-hidden="true" className="relative flex h-[56px] w-[88px] shrink-0 items-center justify-center">
            {s.art}
            {i < done && <span className={cn("absolute bottom-0 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground ring-2 ring-background", i === 1 ? "right-0" : "right-[16px]")}><Check className="h-3 w-3" strokeWidth={4} /></span>}
          </span>
          <span className={cn("text-[16px] leading-snug [text-wrap:balance] lg:text-[17px]", i === done && done > 0 ? "font-semibold text-primary" : i < done ? "text-foreground" : "text-foreground/80")}>{s.text}{i < done && <span className="sr-only">, fait</span>}</span>
        </li>
      ))}
    </ol>
  );
}
