/** Lot ALM16 : « Nos conversations ». On en reprend une, on en efface une, ou toutes. */
import { useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import LoadFailed from "@/components/shared/LoadFailed";
import { threadDay, type AlmaThread } from "@/lib/alma/history";
import { cn } from "@/lib/utils";

interface Props {
  threads: AlmaThread[];
  currentId?: string;
  loading: boolean;
  failed: boolean;
  onRetry: () => void;
  onOpen: (thread: AlmaThread) => void;
  onErase: (thread: AlmaThread | null) => Promise<void>;
}

export default function AlmaThreadList({ threads, currentId, loading, failed, onRetry, onOpen, onErase }: Props) {
  const [asking, setAsking] = useState<AlmaThread | "all" | null>(null);
  const confirm = async () => {
    const target = asking;
    setAsking(null);
    if (!target) return;
    try {
      await onErase(target === "all" ? null : target);
      toast(target === "all" ? "Toutes nos conversations sont effacées." : "Cette conversation est effacée.");
    } catch {
      toast.error("L'effacement n'a pas abouti. Réessayez dans un instant.");
    }
  };
  if (failed) return <LoadFailed what="Nos conversations" onRetry={onRetry} />;
  if (loading) return <p className="text-[15px] text-muted-foreground">Je retrouve nos conversations…</p>;
  if (threads.length === 0) return <p className="text-[16px] leading-snug text-foreground/75">Nos conversations se rangeront ici.</p>;
  return (
    <div data-testid="alma-threads">
      <ul className="m-0 list-none p-0">
        {threads.map((t) => (
          <li key={t.id} className={cn("flex items-center gap-1 rounded-[12px]", t.id === currentId ? "bg-primary/10" : "hover:bg-muted/60")}>
            <button type="button" onClick={() => onOpen(t)} aria-current={t.id === currentId || undefined} className="min-h-[62px] min-w-0 flex-1 rounded-[12px] px-3 py-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <span className="line-clamp-2 text-[16px] font-semibold leading-snug text-foreground">{t.title}</span>
              <span className="mt-0.5 block text-[14px] text-foreground/75">{threadDay(t.lastAt)}</span>
            </button>
            <button type="button" aria-label={`Effacer la conversation « ${t.title} »`} onClick={() => setAsking(t)} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <Trash2 className="h-[18px] w-[18px]" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-4 px-3 text-[14px] leading-snug text-foreground/75">Gardées 12 mois, puis effacées. L'équipe peut les relire pour corriger mes réponses.</p>
      <button type="button" onClick={() => setAsking("all")} className="mt-1 min-h-11 px-3 text-[15px] font-semibold text-foreground underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Tout effacer</button>
      <AlertDialog open={asking !== null} onOpenChange={(o) => { if (!o) setAsking(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{asking === "all" ? "Effacer toutes nos conversations ?" : "Effacer cette conversation ?"}</AlertDialogTitle>
            <AlertDialogDescription>C'est définitif : les questions et les réponses disparaissent pour vous comme pour l'équipe.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Garder</AlertDialogCancel>
            <AlertDialogAction onClick={() => void confirm()}>Effacer</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
