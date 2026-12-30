import { fetchMyOwnerProfile } from "@/lib/myProfile";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Group, Rows, SwitchRow } from "@/components/settings/kit";

const OwnerPitchSection = ({ user }: { user: any }) => {
  const [loaded, setLoaded] = useState(false);
  // Défaut OFF : on protège la valeur des annonces de garde.
  // L'entraide (petites missions) n'est PAS impactée par ce réglage.
  const [accept, setAccept] = useState(false);

  useEffect(() => {
    if (!user) return;
    let current = true;
    void fetchMyOwnerProfile(user.id!, { fresh: true }).then(({ data }) => {
      if (!current || !data) return;
      setAccept(data.accept_unsolicited_pitches ?? false);
      setLoaded(true);
    });
    return () => { current = false; };
  }, [user]);

  const handleToggle = async (v: boolean) => {
    setAccept(v);
    const { error } = await supabase.from("owner_profiles").update({ accept_unsolicited_pitches: v }).eq("user_id", user.id);
    if (error) {
      toast.error("Erreur lors de la sauvegarde");
      setAccept(!v);
    } else {
      toast.success(v ? "Les gardiens peuvent vous proposer une garde hors annonce." : "Les gardiens passent par vos annonces publiées.");
    }
  };

  return (
    <Group title="Quand vous faites garder" anchor="propositions">
      <Rows>
        <SwitchRow id="owner-pitch-accept" name="Propositions hors annonce" hint="Un gardien peut vous proposer une garde avant que vous publiiez. L'entraide reste ouverte dans tous les cas."
          checked={accept} disabled={!loaded} onChange={handleToggle} />
      </Rows>
    </Group>
  );
};

export default OwnerPitchSection;
