import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { AlertTriangle, PawPrint, Home, Phone, Zap, CheckCircle2, Loader2 } from "lucide-react";
import { Link } from "@/lib/router-compat";
import { toast } from "@/hooks/use-toast";
import { withoutUnfilledPlaceholders } from "@/lib/accordDeGarde";

interface HelpButtonProps {
  propertyId: string;
  ownerId: string;
  ownerName: string;
  sitId?: string;
  sitCity?: string;
  conversationId?: string;
  isOwner?: boolean;
}

const HelpButton = ({ propertyId, ownerId, ownerName, sitId, sitCity, conversationId, isOwner }: HelpButtonProps) => {
  const [open, setOpen] = useState(false);
  const [guide, setGuide] = useState<any>(null);
  // Lot CON1 : sans guide de la maison, ou lecture en échec, le panneau s'ouvrait vide.
  const [guideRead, setGuideRead] = useState<"loading" | "ok" | "failed">("loading");
  const [alerting, setAlerting] = useState(false);
  const [alerted, setAlerted] = useState(false);
  const [notes, setNotes] = useState<Record<string, string>>({ animal: "", logement: "", urgence: "" });
  const [sendingCategory, setSendingCategory] = useState<string | null>(null);

  const notifyLabel = isOwner ? "Prévenir le gardien" : "Prévenir le propriétaire";

  const handleNotify = async (category: "animal" | "logement" | "urgence") => {
    const message = (notes[category] || "").trim();
    if (!conversationId) {
      toast({ title: "Envoi impossible", description: "Conversation introuvable.", variant: "destructive" });
      return;
    }
    if (message.length < 2) {
      toast({ title: "Message trop court", description: "Décrivez la situation en quelques mots.", variant: "destructive" });
      return;
    }
    setSendingCategory(category);
    try {
      const { data, error } = await supabase.functions.invoke("help-during-sit", {
        body: { conversationId, category, message },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setNotes((n) => ({ ...n, [category]: "" }));
      toast({
        title: "Message envoyé",
        description: category === "urgence"
          ? "Votre alerte a été transmise immédiatement."
          : "Votre message a été ajouté à la conversation et transmis par email.",
      });
    } catch (err: any) {
      toast({
        title: "Envoi impossible",
        description: err?.message || "Réessayez dans quelques instants, ou appelez directement le contact ci-dessus.",
        variant: "destructive",
      });
    } finally {
      setSendingCategory(null);
    }
  };

  // Fonction (et non composant) pour éviter tout remontage à chaque frappe.
  const notifyBox = (category: "animal" | "logement" | "urgence") => (
    <div className="mt-3 pt-3 border-t border-border space-y-2">
      <Textarea
        rows={3}
        className="text-sm"
        placeholder="Décrivez la situation en quelques mots"
        value={notes[category] || ""}
        onChange={(e) => setNotes((n) => ({ ...n, [category]: e.target.value }))}
        aria-label={notifyLabel}
      />
      <Button
        size="sm"
        className="w-full gap-1.5"
        variant={category === "urgence" ? "destructive" : "default"}
        disabled={sendingCategory === category}
        onClick={() => handleNotify(category)}
      >
        {sendingCategory === category ? (
          <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Envoi en cours...</>
        ) : (
          notifyLabel
        )}
      </Button>
    </div>
  );

  useEffect(() => {
    if (!open || !propertyId) return;
    setGuideRead("loading");
    supabase
      .from("house_guides")
      .select("vet_name, vet_phone, vet_address, emergency_contact_name, emergency_contact_phone, plumber_phone, electrician_phone")
      .eq("property_id", propertyId)
      .maybeSingle()
      .then(({ data, error }) => {
        setGuide(data ? withoutUnfilledPlaceholders(data) : null);
        setGuideRead(error ? "failed" : "ok");
      });
  }, [open, propertyId]);

  const handleAlertEmergencySitters = async () => {
    if (!sitId || !sitCity || alerting || alerted) return;
    setAlerting(true);
    try {
      const { data, error } = await supabase.functions.invoke("alert-emergency-sitters", {
        body: { sitId, sitCity },
      });
      if (error) throw error;
      const count = data?.alerted || 0;
      setAlerted(true);
      toast({
        title: count > 0
          ? `${count} gardien${count > 1 ? "s" : ""} d'urgence alerté${count > 1 ? "s" : ""} ⚡`
          : "Aucun gardien d'urgence disponible dans votre zone",
        description: count > 0
          ? "Ils recevront une notification et pourront vous contacter."
          : "Essayez la recherche manuelle pour élargir le périmètre.",
      });
    } catch {
      toast({ title: "Erreur", description: "Impossible d'alerter les gardiens.", variant: "destructive" });
    } finally {
      setAlerting(false);
    }
  };

  const missing = (what: string) =>
    guideRead === "loading"
      ? "Lecture du guide de la maison…"
      : guideRead === "failed"
        ? "Le guide de la maison n'a pas pu être lu. Rouvrez cette fenêtre, ou demandez le numéro par message."
        : `Le guide de la maison ne contient pas encore ${what}.`;

  const options = [
    {
      icon: PawPrint,
      label: "Problème avec un animal",
      color: "text-amber-600",
      content: (
        <div className="space-y-2 text-sm">
          {guide?.vet_name && <p className="font-medium">🩺 Vétérinaire : {guide.vet_name}</p>}
          {guide?.vet_phone && (
            <a href={`tel:${guide.vet_phone}`} className="flex items-center gap-2 text-primary hover:underline">
              <Phone className="h-3.5 w-3.5" /> {guide.vet_phone}
            </a>
          )}
          {guide?.vet_address && <p className="text-muted-foreground">{guide.vet_address}</p>}
          {!guide?.vet_phone && (
            <p className="text-muted-foreground">{missing("le téléphone du vétérinaire")}</p>
          )}
          <p className="text-xs text-muted-foreground mt-2">
            En cas d'urgence animale, appelez d'abord le vétérinaire puis contactez {ownerName}.
          </p>
          {conversationId && notifyBox("animal")}
        </div>
      ),
    },
    {
      icon: Home,
      label: "Problème avec le logement",
      color: "text-blue-600",
      content: (
        <div className="space-y-2 text-sm">
          {guide?.plumber_phone && (
            <div className="flex items-center gap-2">
              <span>🔧 Plombier :</span>
              <a href={`tel:${guide.plumber_phone}`} className="text-primary hover:underline">{guide.plumber_phone}</a>
            </div>
          )}
          {guide?.electrician_phone && (
            <div className="flex items-center gap-2">
              <span>⚡ Électricien :</span>
              <a href={`tel:${guide.electrician_phone}`} className="text-primary hover:underline">{guide.electrician_phone}</a>
            </div>
          )}
          {guide && (guide.emergency_contact_name || guide.emergency_contact_phone) && (
            <div className="flex items-center gap-2">
              <span>📞 {guide.emergency_contact_name || "Contact d'urgence"} :</span>
              {guide?.emergency_contact_phone && (
                <a href={`tel:${guide.emergency_contact_phone}`} className="text-primary hover:underline">{guide.emergency_contact_phone}</a>
              )}
            </div>
          )}
          {!guide?.plumber_phone && !guide?.electrician_phone && !guide?.emergency_contact_name && !guide?.emergency_contact_phone && (
            <p className="text-muted-foreground">{missing("de contact pour le logement")}</p>
          )}
          {conversationId && notifyBox("logement")}
        </div>
      ),
    },
    {
      icon: AlertTriangle,
      label: "Urgence",
      color: "text-destructive",
      content: (
        <div className="space-y-2 text-sm">
          <p className="font-medium">Appelez immédiatement {ownerName}</p>
          {guide?.emergency_contact_phone && (
            <a href={`tel:${guide.emergency_contact_phone}`} className="flex items-center gap-2 text-destructive font-medium hover:underline">
              <Phone className="h-4 w-4" /> {guide.emergency_contact_phone}
            </a>
          )}
          <p className="text-xs text-muted-foreground">
            En cas d'urgence grave (incendie, accident), appelez d'abord les secours (15, 18 ou 112).
          </p>
          {conversationId && notifyBox("urgence")}
        </div>
      ),
    },
    {
      icon: Zap,
      label: "Trouver un gardien d'urgence",
      color: "text-amber-600",
      content: (
        <div className="space-y-3 text-sm">
          <p className="text-muted-foreground">
            Besoin d'un remplaçant rapidement ? Le réseau de gardiens d'urgence est à venir : une alerte prioritaire pourra alors être envoyée aux gardiens d'urgence éligibles dans un rayon de 35 km.
          </p>

          {sitId && sitCity && (
            <Button
              size="sm"
              variant={alerted ? "outline" : "default"}
              className="gap-1.5 w-full"
              disabled={alerting || alerted}
              onClick={handleAlertEmergencySitters}
            >
              {alerting ? (
                <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Envoi en cours…</>
              ) : alerted ? (
                <><CheckCircle2 className="h-3.5 w-3.5 text-green-500" /> Gardiens alertés ✓</>
              ) : (
                <><Zap className="h-3.5 w-3.5" /> Alerter les gardiens d'urgence à proximité</>
              )}
            </Button>
          )}

          <Link to="/search?emergency=true" onClick={() => setOpen(false)}>
            <Button size="sm" variant="outline" className="gap-1.5 w-full">
              <Zap className="h-3.5 w-3.5" /> Rechercher manuellement
            </Button>
          </Link>
        </div>
      ),
    },
  ];

  const [activeOption, setActiveOption] = useState<number | null>(null);

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        className="gap-1.5 border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
        onClick={() => { setOpen(true); setActiveOption(null); setAlerted(false); }}
      >
        <AlertTriangle className="h-3.5 w-3.5" />
        Besoin d'aide
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-heading">Besoin d'aide ?</DialogTitle>
          </DialogHeader>

          <div className="space-y-2">
            {options.map((opt, i) => (
              <div key={i}>
                <button
                  onClick={() => setActiveOption(activeOption === i ? null : i)}
                  className={`w-full flex items-center gap-3 p-3 rounded-lg border transition-colors text-left ${
                    activeOption === i ? "border-primary bg-primary/5" : "border-border hover:bg-accent/50"
                  }`}
                >
                  <opt.icon className={`h-5 w-5 ${opt.color}`} />
                  <span className="font-medium text-sm">{opt.label}</span>
                </button>
                {activeOption === i && (
                  <div className="mt-2 ml-8 p-3 bg-accent/30 rounded-lg">
                    {opt.content}
                  </div>
                )}
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default HelpButton;
