import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "@/hooks/use-toast";
import { fetchBlockedMembers, type BlockedMember } from "@/lib/blocking";
import { LINK, Row } from "@/components/settings/kit";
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
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);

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

  const count = loading ? "Lecture…" : failed ? "Liste à relire" : rows.length === 0 ? "Aucun" : rows.length === 1 ? "1 membre" : `${rows.length} membres`;

  return (
    <div>
      <Row name="Membres bloqués" hint={count}
        action={failed
          ? <button type="button" aria-label="Relire les membres bloqués" onClick={() => void load()} className={LINK}>Réessayer</button>
          : <button type="button" aria-label="Voir les membres bloqués" aria-expanded={open} onClick={() => setOpen(!open)} className={LINK}>{open ? "Fermer" : "Voir"}</button>} />
      {open && (
        <div className="space-y-3 pb-4">
          <p className="text-[15px] leading-snug text-muted-foreground">
            Vous ne vous voyez plus sur Guardiens : messages, recherche, annonces, entraide et sorties. Pendant une garde acceptée, vos messages restent ouverts jusqu'à sa fin. Un blocage se fait depuis une fiche ou une conversation, et se lève ici.
          </p>
          <ul>
            {rows.map((r) => (
              <li key={r.id} className="flex min-h-[56px] items-center gap-3">
                <Avatar className="h-9 w-9">
                  <AvatarImage src={r.avatar_url ?? undefined} alt="" />
                  <AvatarFallback>{(r.first_name ?? "M").slice(0, 1).toUpperCase()}</AvatarFallback>
                </Avatar>
                <span className="min-w-0 flex-1 truncate text-base text-foreground">{r.first_name ?? "Membre"}</span>
                <ConfirmDialog
                  trigger={<button type="button" className={LINK}>Débloquer</button>}
                  title="Débloquer ce membre ?"
                  description="Il pourra de nouveau vous contacter et voir vos publications."
                  confirmLabel="Débloquer"
                  onConfirm={() => unblock(r.id)}
                />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default BlockedMembersCard;
