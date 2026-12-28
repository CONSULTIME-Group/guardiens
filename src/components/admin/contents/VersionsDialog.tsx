/** Lot OUT4 : les versions précédentes d'un texte, à relire puis à remettre en ligne. */
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { ErrorState, LoadingState } from "@/components/admin/ui";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CONTENTS_KEY } from "@/hooks/useContents";
import { normalizeVersions, versionDate, versionText } from "@/lib/admin/contents";

export const VersionsDialog = ({ target, onClose, onRestored }: { target: { table: string; id: string; label: string } | null; onClose: () => void; onRestored: () => unknown }) => {
  const [open, setOpen] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const { data, isError, refetch } = useQuery({
    queryKey: [...CONTENTS_KEY, "versions", target?.table, target?.id],
    enabled: !!target,
    staleTime: 0,
    queryFn: async () => {
      const { data: raw, error } = await supabase.rpc("admin_content_versions" as never, { p_table: target!.table, p_id: target!.id } as never);
      if (error) throw error;
      return normalizeVersions(raw);
    },
  });
  const close = () => { setOpen(null); onClose(); };
  const restore = async (id: string) => {
    setBusy(true);
    const { error } = await supabase.rpc("admin_restore_content_version" as never, { p_version: id } as never);
    setBusy(false);
    if (error) { toast.error("Cette version n'a pas pu être remise. Le texte en ligne reste le même."); return; }
    toast.success("Ancien texte remis en ligne. Le texte remplacé est gardé ici.");
    await onRestored();
    close();
  };
  return (
    <Dialog open={!!target} onOpenChange={(o) => { if (!o) close(); }}>
      <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{`Versions précédentes : ${target?.label ?? ""}`}</DialogTitle>
          <DialogDescription>Chaque texte remplacé depuis le 24 décembre 2026 est gardé ici, les vingt derniers.</DialogDescription>
        </DialogHeader>
        {isError ? <ErrorState detail="Versions" onRetry={() => void refetch()} /> : !data ? <LoadingState /> : data.length === 0
          ? <p className="py-4 text-base text-foreground">Aucune version précédente : ce texte n'a pas changé.</p>
          : (
            <ul className="divide-y divide-border">
              {data.map((v) => (
                <li key={v.id} className="py-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div><p className="text-base font-semibold text-foreground">Remplacée le {versionDate(v)}</p><p className="text-[15px] text-muted-foreground">{v.by ? `par ${v.by}` : "hors de l'admin"}</p></div>
                    <div className="flex flex-wrap gap-2">
                      <Button variant="outline" className="min-h-11 rounded-full" aria-expanded={open === v.id} onClick={() => setOpen(open === v.id ? null : v.id)}>{open === v.id ? "Refermer" : "Relire"}</Button>
                      <ConfirmDialog
                        trigger={<Button variant="outline" className="min-h-11 rounded-full" disabled={busy}>Remettre</Button>}
                        title="Remettre cette version en ligne ?"
                        description="Elle remplace le texte actuel, qui est gardé à son tour dans cette liste."
                        confirmLabel="Remettre"
                        onConfirm={() => restore(v.id)}
                      />
                    </div>
                  </div>
                  {open === v.id && <div className="mt-3 max-h-72 overflow-y-auto whitespace-pre-wrap rounded-xl border border-border bg-background p-4 text-[15px] leading-relaxed text-foreground">{versionText(v)}</div>}
                </li>
              ))}
            </ul>
          )}
      </DialogContent>
    </Dialog>
  );
};
