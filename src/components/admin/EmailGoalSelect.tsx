/** Lot IMP1 : ce qu'on attend d'un envoi à tous. Un choix natif, lisible au téléphone. */
import { GOALS, type Goal } from "@/lib/admin/emailImpact";
import { cn } from "@/lib/utils";

export const EmailGoalSelect = ({ id, label, value, onChange, disabled, className }: { id?: string; label?: string; value: Goal | null; onChange: (g: Goal) => void; disabled?: boolean; className?: string }) => (
  <select id={id} aria-label={label} value={value ?? ""} disabled={disabled} onChange={(e) => onChange(e.target.value as Goal)}
    className={cn("h-11 max-w-full rounded-full border border-input bg-background px-4 text-base font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", className)}>
    <option value="" disabled>Choisir</option>
    {GOALS.map((g) => <option key={g.key} value={g.key}>{g.label}</option>)}
  </select>
);
