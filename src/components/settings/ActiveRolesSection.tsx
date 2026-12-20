import { trackEvent } from "@/lib/analytics";
import { fetchMySitterProfile } from "@/lib/myProfile";
import { useState } from "react";
import { useNavigate } from "@/lib/router-compat";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { UserCog } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import ActivateRoleDialog from "@/components/premium/ActivateRoleDialog";

type DeactivateTarget = "sitter" | "owner" | null;

const ActiveRolesSection = () => {
  const { user, refreshProfile, switchRole, activeRole } = useAuth();
  const navigate = useNavigate();
  const [target, setTarget] = useState<DeactivateTarget>(null);
  const [activateDialog, setActivateDialog] = useState<"gardien" | "proprio" | null>(null);
  const [loading, setLoading] = useState(false);
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);
  const [availLoading, setAvailLoading] = useState(false);

  if (!user) return null;

  const role = user.role;
  const sitterActive = role === "sitter" || role === "both";
  const ownerActive = role === "owner" || role === "both";
  const hasBothRoles = role === "both";

  // Charge la disponibilité gardien
  if (sitterActive && isAvailable === null) {
    fetchMySitterProfile(user.id!, { fresh: true })
      .then(({ data }) => setIsAvailable(!!data?.is_available));
  }

  const toggleAvailability = async (next: boolean) => {
    if (!user) return;
    setAvailLoading(true);
    const { error } = await supabase
      .from("sitter_profiles")
      .update({ is_available: next })
      .eq("user_id", user.id);
    setAvailLoading(false);
    if (error) {
      toast.error("Impossible de mettre à jour votre disponibilité.");
      return;
    }
    setIsAvailable(next);
    // Lot PUB-R1 : bascule mesurée, quelle que soit la page.
    void trackEvent("sitter_availability_toggled", { source: "settings", metadata: { on: next, source: "settings" } });
    toast.success(
      next
        ? "Vous êtes désormais visible comme disponible."
        : "Vous n'apparaissez plus comme disponible. Votre compte reste actif.",
    );
  };

  const handleSetDefault = (next: "owner" | "sitter") => {
    if (next === activeRole) return;
    switchRole(next, "reglages");
    toast.success(
      next === "sitter"
        ? "Espace gardien défini par défaut."
        : "Espace propriétaire défini par défaut.",
    );
  };


  // Tentative de désactivation : ouvre le bon dialog selon l'état
  const handleToggle = (which: "sitter" | "owner") => {
    // S'il faut ACTIVER (rôle actuellement absent)
    if (which === "sitter" && !sitterActive) {
      setActivateDialog("gardien");
      return;
    }
    if (which === "owner" && !ownerActive) {
      setActivateDialog("proprio");
      return;
    }
    // Sinon : désactivation
    setTarget(which);
  };

  const confirmDeactivate = async () => {
    if (!target || !user) return;
    setLoading(true);
    try {
      const newRole = target === "sitter" ? "owner" : "sitter";
      // Lot X1 : l'écriture directe de profiles.role est refusée par le
      // garde-fou des champs sensibles, le retrait passe par une fonction dédiée.
      const { error } = await supabase.rpc("deactivate_my_space" as any, { p_keep: newRole } as any);
      if (error) {
        const msg = String(error.message || "");
        if (msg.includes("ACTIVE_SITS")) {
          toast.error("Une annonce est en ligne ou une garde est prévue : votre espace propriétaire reste ouvert jusqu'à sa fin.");
          return;
        }
        if (msg.includes("ACTIVE_SITTING")) {
          toast.error("Une garde est prévue : votre espace gardien reste ouvert jusqu'à sa fin.");
          return;
        }
        if (msg.includes("ACTIVE_APPLICATIONS")) {
          toast.error("Une candidature est encore ouverte : retirez-la avant de retirer votre espace gardien.");
          return;
        }
        throw error;
      }

      // Bascule l'activeRole sur le rôle restant pour éviter un état UI incohérent
      switchRole(newRole as "owner" | "sitter", "retrait_espace");
      await refreshProfile();

      toast.success(
        target === "sitter"
          ? "Votre espace gardien a été désactivé."
          : "Votre espace propriétaire a été désactivé.",
      );
      setTarget(null);
      // Recharge pour rafraîchir contexte + sidebar
      setTimeout(() => window.location.reload(), 400);
    } catch {
      toast.error("Une erreur est survenue. Réessayez.");
    } finally {
      setLoading(false);
    }
  };

  const isLastRole = role !== "both";

  return (
    <>
      <section className="my-8">
        <div className="flex items-center gap-2 mb-4">
          <UserCog className="h-5 w-5 text-primary" />
          <h2 className="font-heading text-lg font-semibold">Mes espaces actifs</h2>
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          Activez ou désactivez vos espaces. Vous gardez votre compte et votre historique.
        </p>

        <div className="space-y-4 rounded-lg border border-border p-4">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <Label className="text-sm font-medium">Espace propriétaire</Label>
              <p className="text-xs text-muted-foreground">
                Publier des annonces et trouver un gardien.
              </p>
            </div>
            <Switch
              checked={ownerActive}
              onCheckedChange={() => handleToggle("owner")}
              aria-label="Activer ou désactiver l'espace propriétaire"
            />
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <Label className="text-sm font-medium">Espace gardien</Label>
              <p className="text-xs text-muted-foreground">
                Postuler aux annonces et garder des animaux.
              </p>
            </div>
            <Switch
              checked={sitterActive}
              onCheckedChange={() => handleToggle("sitter")}
              aria-label="Activer ou désactiver l'espace gardien"
            />
          </div>

          {sitterActive && (
            <div className="flex items-center justify-between gap-4 rounded-md bg-muted/40 border border-border/60 p-3">
              <div className="space-y-0.5">
                <Label className="text-sm font-medium">Disponible pour garder</Label>
                <p className="text-xs text-muted-foreground">
                  Éteignez ce bouton pour mettre votre disponibilité en pause. Vous gardez votre compte, vos avis et votre historique.
                </p>
              </div>
              <Switch
                checked={!!isAvailable}
                disabled={availLoading || isAvailable === null}
                onCheckedChange={toggleAvailability}
                aria-label="Indiquer si vous êtes disponible pour garder"
              />
            </div>
          )}

          {hasBothRoles && (
            <div className="border-t border-border pt-4 mt-2">
              <p className="text-sm font-medium mb-1">Espace affiché par défaut</p>
              <p className="text-xs text-muted-foreground mb-3">
                Choisissez l'espace ouvert au prochain démarrage. Vous passez de l'un à l'autre
                à tout moment avec le choix Propriétaire ou Gardien : en haut du menu sur ordinateur,
                dans le menu Plus sur téléphone.
              </p>
              <div
                role="radiogroup"
                aria-label="Espace par défaut"
                className="grid grid-cols-2 gap-2"
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={activeRole === "owner"}
                  onClick={() => handleSetDefault("owner")}
                  className={`rounded-md border px-3 py-2 text-sm text-left transition-colors ${
                    activeRole === "owner"
                      ? "border-primary bg-primary/5 text-foreground"
                      : "border-border bg-card text-muted-foreground hover:border-primary/40"
                  }`}
                >
                  <span className="block font-medium">Propriétaire</span>
                  <span className="block text-xs text-muted-foreground">
                    Mes annonces et candidats
                  </span>
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={activeRole === "sitter"}
                  onClick={() => handleSetDefault("sitter")}
                  className={`rounded-md border px-3 py-2 text-sm text-left transition-colors ${
                    activeRole === "sitter"
                      ? "border-primary bg-primary/5 text-foreground"
                      : "border-border bg-card text-muted-foreground hover:border-primary/40"
                  }`}
                >
                  <span className="block font-medium">Gardien</span>
                  <span className="block text-xs text-muted-foreground">
                    Annonces et candidatures
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Dialog activation (réutilise le dialog existant) */}
      {activateDialog && (
        <ActivateRoleDialog
          open={!!activateDialog}
          onClose={() => setActivateDialog(null)}
          targetRole={activateDialog}
        />
      )}

      {/* Dialog désactivation */}
      <Dialog open={!!target} onOpenChange={(v) => !v && setTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {target === "sitter"
                ? "Désactiver l'espace gardien ?"
                : "Désactiver l'espace propriétaire ?"}
            </DialogTitle>
            <DialogDescription className="text-sm leading-relaxed">
              {isLastRole ? (
                <>
                  Il s'agit de votre seul espace actif. Pour le désactiver, vous devez d'abord
                  activer l'autre espace, ou supprimer votre compte.
                </>
              ) : target === "sitter" ? (
                <>
                  Votre profil de gardien sera masqué des recherches. Votre historique et vos
                  avis sont conservés. Une candidature encore ouverte se retire d'abord.
                </>
              ) : (
                <>
                  Votre historique et vos brouillons sont conservés. Une annonce en ligne ou
                  une garde prévue garde votre espace ouvert jusqu'à sa fin.
                </>
              )}
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="flex-col sm:flex-col gap-2">
            {isLastRole ? (
              <>
                <Button
                  className="w-full"
                  onClick={() => {
                    setTarget(null);
                    setActivateDialog(target === "sitter" ? "proprio" : "gardien");
                  }}
                >
                  Activer l'autre espace
                </Button>
                <Button
                  variant="ghost"
                  className="w-full"
                  onClick={() => {
                    setTarget(null);
                    // remonte vers la section suppression
                    document
                      .querySelector('[data-section="delete-account"]')
                      ?.scrollIntoView({ behavior: "smooth", block: "center" });
                  }}
                >
                  Supprimer mon compte
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="destructive"
                  className="w-full"
                  onClick={confirmDeactivate}
                  disabled={loading}
                >
                  {loading ? "Désactivation..." : "Confirmer la désactivation"}
                </Button>
                <Button
                  variant="ghost"
                  className="w-full"
                  onClick={() => setTarget(null)}
                  disabled={loading}
                >
                  Annuler
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ActiveRolesSection;
