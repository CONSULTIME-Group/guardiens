/** Calendrier d'un mois, un toucher pour le départ, un pour le retour (lots ALP1 et PUBL4). */
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { monthDays, monthLabel, monthOf, openingMonth, shiftMonth } from "@/lib/almaPublish";
import { calendarDate } from "@/lib/calendarDate";
import type { DeparturePeriod } from "@/lib/ownerDeparture";
import { cn } from "@/lib/utils";

const DAY_LABEL = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

export default function MonthPicker({ start, end, today, period, onPick, isMarked }: { start: string; end: string; today: string; period: DeparturePeriod; onPick: (day: string) => void; /** Vacances scolaires : jour souligné. */ isMarked?: (day: string) => boolean }) {
  const [month, setMonth] = useState(() => start ? monthOf(start) : openingMonth(period, today));
  const first = monthOf(today);
  const canGoBack = month.y * 12 + month.m > first.y * 12 + first.m;
  const arrow = "flex h-[44px] w-[44px] items-center justify-center rounded-full disabled:opacity-30";
  return (
    <section aria-label="Calendrier" className="rounded-[20px] border border-border bg-card px-3 pb-3 pt-2" data-testid="alma-calendar">
      <div className="flex items-center justify-between">
        <button type="button" aria-label="Mois précédent" disabled={!canGoBack} onClick={() => setMonth((m) => shiftMonth(m, -1))} className={arrow}><ChevronLeft className="h-5 w-5" aria-hidden="true" /></button>
        <h2 aria-live="polite" className="text-[16px] font-semibold text-foreground">{monthLabel(month)}</h2>
        <button type="button" aria-label="Mois suivant" onClick={() => setMonth((m) => shiftMonth(m, 1))} className={arrow}><ChevronRight className="h-5 w-5" aria-hidden="true" /></button>
      </div>
      <div className="mt-1 grid grid-cols-7 gap-y-1">
        {["L", "M", "M", "J", "V", "S", "D"].map((l, i) => <span key={i} aria-hidden="true" className="text-center text-[13px] text-muted-foreground">{l}</span>)}
        {monthDays(month).map((d, i) => {
          if (!d) return <span key={`v${i}`} />;
          const edge = d === start || d === end;
          const inside = !!start && !!end && d > start && d < end;
          return (
            <button
              key={d}
              type="button"
              disabled={d < today}
              aria-pressed={edge || inside}
              aria-label={DAY_LABEL.format(calendarDate(d))}
              onClick={() => onPick(d)}
              className={cn(
                "h-[44px] text-[16px] text-foreground disabled:text-muted-foreground/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isMarked?.(d) && "underline decoration-2 underline-offset-[5px]",
                inside && "bg-primary/10",
                edge && "bg-primary font-semibold text-primary-foreground",
                edge && (!end ? "rounded-full" : d === start ? "rounded-l-full" : "rounded-r-full"),
              )}
            >
              {Number(d.slice(8))}
            </button>
          );
        })}
      </div>
    </section>
  );
}
