import { Button } from "@/components/ui/button";

/**
 * Lot HYG4 : une lecture en échec se dit, et se relance d'un geste. Elle ne se lit jamais comme
 * « aucun résultat », et un formulaire ne s'ouvre jamais vide par-dessus des données existantes.
 */
export default function LoadFailed({ what, onRetry, className = "" }: { what: string; onRetry: () => void; className?: string }) {
  return (
    <div role="alert" className={`rounded-xl border border-border bg-card p-5 text-center space-y-3 ${className}`}>
      <p className="text-[15px] leading-relaxed text-foreground">{what}</p>
      <p className="text-sm text-muted-foreground">Vérifiez votre connexion, puis réessayez. Vos données sont bien gardées.</p>
      <Button type="button" variant="outline" className="min-h-11" onClick={onRetry}>Réessayer</Button>
    </div>
  );
}
