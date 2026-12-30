import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "@/hooks/use-toast";
import { fetchBlockedMembers, type BlockedMember } from "@/lib/blocking";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";

/**
 * Liste des membres bloqués, avec déblocage.
 * La policy "Users can unblock" de blocked_users autorise la suppression
 * par le bloqueur, cette carte en est la surface d'usage.
 */
const BlockedMembersCard = () => {
  const { user } = useAuth();
  const [rows, setRows] = useState<BlockedMember[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    // Lot BLK1 : leurs fiches me sont masquées, la base rend les prénoms.
    setRows((await fetchBlockedMembers()).rows);
    setLoading(false);
  }, [user?.id]);

  useEffect(() => { void load(); }, [load]);

  const unblock = async (id: string) => {
    const { error } = await supabase.from("blocked_users").delete().eq("id", id);
    if (error) {
      toast({ title: "Déblocage impossible", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Membre débloqué" });
    await load();
  };

  return (
    <div className="rounded-xl border border-border bg-card p-4 space-y-3">
      <div>
        <h3 className="font-heading font-semibold text-foreground text-sm">Membres bloqués</h3>
        <p className="text-xs text-muted-foreground mt-1">
          Vous ne vous voyez plus sur Guardiens : messages, recherche, annonces, entraide et sorties. Pendant une garde acceptée, vos messages restent ouverts jusqu'à sa fin. Vous pouvez débloquer un membre à tout moment.
        </p>
      </div>
      {loading ? (
        <p className="text-sm text-muted-foreground">Chargement…</p>
      ) : rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">Votre liste de membres bloqués est vide.</p>
      ) : (
        <ul className="space-y-2">
          {rows.map((r) => (
            <li key={r.id} className="flex items-center gap-3 rounded-lg border border-border p-2.5">
              <Avatar className="h-8 w-8">
                <AvatarImage src={r.avatar_url ?? undefined} alt="" />
                <AvatarFallback>{(r.first_name ?? "M").slice(0, 1).toUpperCase()}</AvatarFallback>
              </Avatar>
              <span className="flex-1 min-w-0 text-sm text-foreground truncate">
                {r.first_name ?? "Membre"}
              </span>
              <ConfirmDialog
                trigger={<Button variant="outline" size="sm">Débloquer</Button>}
                title="Débloquer ce membre ?"
                description="Il pourra de nouveau vous contacter et voir vos publications."
                confirmLabel="Débloquer"
                onConfirm={() => unblock(r.id)}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default BlockedMembersCard;
