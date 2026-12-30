import { fetchMyOwnerProfile, fetchMyProfile } from "@/lib/myProfile";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { Handshake } from "lucide-react";
import { Link } from "@/lib/router-compat";

const OwnerPitchSection = ({ user }: { user: any }) => {
  const [loaded, setLoaded] = useState(false);
  // Défaut OFF : on protège la valeur des annonces de garde.
  // L'entraide (petites missions) n'est PAS impactée par ce réglage.
  const [accept, setAccept] = useState(false);
  const [isOwner, setIsOwner] = useState(false);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data: profile } = await fetchMyProfile(user.id!, { fresh: true });
      const ownerRole = profile?.role === "owner" || profile?.role === "both";
      setIsOwner(ownerRole);
      if (ownerRole) {
        const { data } = await fetchMyOwnerProfile(user.id!, { fresh: true });
        if (data) setAccept(data.accept_unsolicited_pitches ?? false);
      }
      setLoaded(true);
    })();
  }, [user]);

  if (!loaded) return null;
  if (!isOwner) return (
    <p className="text-sm text-muted-foreground">
      Ce réglage appartient à l'espace propriétaire.{" "}
      <Link to="/settings?section=spaces" className="text-primary underline underline-offset-2">Voir mes espaces</Link>
    </p>
  );

  const handleToggle = async (v: boolean) => {
    setAccept(v);
    const { error } = await supabase.from("owner_profiles").update({ accept_unsolicited_pitches: v }).eq("user_id", user.id);
    if (error) {
      toast.error("Erreur lors de la sauvegarde");
      setAccept(!v);
    } else {
      toast.success(v ? "Les gardiens peuvent vous proposer une garde spontanément." : "Les gardiens ne pourront pas vous démarcher pour une garde.");
    }
  };

  return (
    <section>
      <div className="flex items-center gap-2 mb-4">
        <Handshake className="h-5 w-5 text-primary" />
        <h2 className="font-heading text-lg font-semibold">Propositions de garde</h2>
      </div>
      <div className="flex items-start justify-between gap-4 rounded-xl border border-border bg-card p-4">
        <div className="flex-1">
          <Label htmlFor="owner-pitch-accept" className="text-sm font-medium">Recevoir des propositions de garde en dehors de mes annonces</Label>
          <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
            Recommandé : laissez désactivé. Les gardiens passent ainsi par vos annonces publiées, ce qui garantit un cadre clair (dates, animaux, attentes).
          </p>
          <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
            <strong className="text-foreground">L'Entraide reste toujours ouverte :</strong> ce réglage porte sur les seules propositions de garde. Les coups de main ponctuels peuvent vous être proposés librement par les gens du coin.
          </p>
        </div>
        <Switch id="owner-pitch-accept" checked={accept} onCheckedChange={handleToggle} />
      </div>
    </section>
  );
};

export default OwnerPitchSection;
