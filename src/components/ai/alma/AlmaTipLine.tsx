/** Lot CON1 : un conseil d'Alma, dit à l'endroit où il sert. Une phrase, sa tête, un geste au plus. */
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import face from "@/assets/aquarelles/alma-tete-156.webp";

export default function AlmaTipLine({ children, action, className, testId }: { children: ReactNode; action?: ReactNode; className?: string; testId?: string }) {
  return (
    <div data-testid={testId} className={cn("flex items-start gap-3.5 border-y border-border py-3.5", className)}>
      <img src={face} alt="Alma" width={44} height={44} className="h-11 w-11 shrink-0 rounded-full object-cover" />
      <div className="min-w-0 text-[16px] leading-relaxed text-foreground">
        <p className="m-0">{children}</p>
        {action}
      </div>
    </div>
  );
}
