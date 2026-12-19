/**
 * AlmaRailWhisper, clôture le rail (confirmé et nouveau gardien).
 * Carte à bordure pointillée, pastille Alma respirante, une seule phrase
 * choisie selon l'état réel du gardien. Jamais un bandeau système.
 *
 * Vague 14 : lit `useAlmaHidden`. Si Alma est masquée, la carte propose
 * de la réafficher plutôt que d'ouvrir le dock.
 */
import type { KeyboardEvent } from "react";
import AlmaAvatar from "@/components/ai/alma/AlmaAvatar";
import { useAlmaHidden } from "@/hooks/useAlmaHidden";
import { toast } from "sonner";
import { pickAlmaRail } from "@/lib/almaRailPhrase";
import { useNavigate } from "@/lib/router-compat";
import { trackEvent } from "@/lib/analytics";
import { openAlmaDock } from "@/lib/alma/dock-events";

interface AlmaRailWhisperProps {
  profileCompletion?: number;
  isAvailable?: boolean;
  checklistVisible?: boolean;
  variant?: "confirmed" | "newSitter" | "owner";
  openingCardVisible?: boolean;
  /** Lot E5 : aucun savoir-faire déclaré. */
  skillsMissing?: boolean;
  /** Contexte propriétaire (variant="owner") */
  ownerState?: {
    ongoingSit: boolean;
    ongoingSitterFirstName?: string | null;
    pendingApps: boolean;
    noActiveSit: boolean;
    /** Lot A2 : annonce de la plus ancienne candidature en attente. */
    oldestAwaitingSitId?: string | null;
  };
}

const AlmaRailWhisper = ({
  profileCompletion = 100,
  isAvailable = true,
  checklistVisible = false,
  variant = "confirmed",
  openingCardVisible = false,
  ownerState,
  skillsMissing = false,
}: AlmaRailWhisperProps) => {
  const { hidden, setHidden } = useAlmaHidden();
  const navigate = useNavigate();

  const { phrase, action } = pickAlmaRail({
    variant,
    hidden,
    profileCompletion,
    isAvailable,
    checklistVisible,
    openingCardVisible,
    ownerState,
    skillsMissing,
  });

  const handleActivate = (trigger?: HTMLElement | null) => {
    if (hidden) {
      void (async () => {
        try {
          await setHidden(false);
          toast.success("Alma est de retour à vos côtés.");
        } catch {
          /* silent */
        }
      })();
      return;
    }
    if (action) {
      void trackEvent("alma_rail_action_clicked", {
        metadata: { action_id: action.id, action: action.id, variant, href: action.href },
      });
      navigate(action.href);
      return;
    }
    try {
      const tellsHouseStory =
        variant === "owner" && ownerState?.noActiveSit && !ownerState.pendingApps && !ownerState.ongoingSit;
      openAlmaDock({
        subject: tellsHouseStory ? "raconter la maison" : phrase,
        instantLine: tellsHouseStory
          ? "Alors racontez moi. Où est votre maison, et qu'est-ce qui s'y passe quand vous partez ?"
          : phrase,
        readyReplies: tellsHouseStory
          ? ["Je pars bientôt", "Je prépare mon annonce"]
          : undefined,
        trigger,
      });
    } catch {
      /* silent */
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleActivate(e.currentTarget);
    }
  };

  const linkLabel = hidden ? "Réafficher Alma" : action ? action.label : "Parler à Alma";
  const ariaLabel = linkLabel;

  return (
    <aside
      role={action && !hidden ? "link" : "button"}
      tabIndex={0}
      aria-label={ariaLabel}
      onClick={(e) => handleActivate(e.currentTarget)}
      onKeyDown={onKeyDown}
      className="bg-card flex items-start cursor-pointer transition-shadow duration-200 hover:shadow-[0_2px_4px_rgba(29,27,22,.05),0_18px_40px_rgba(29,27,22,.09)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
      style={{
        border: "1px dashed hsl(var(--border))",
        borderRadius: "16px",
        padding: "14px 22px",
        gap: "14px",
      }}
    >
      <div
        className="shrink-0 rounded-full border border-border flex items-center justify-center"
        style={{
          width: "38px",
          height: "38px",
          background:
            "radial-gradient(circle at 35% 30%, #ffffff 0%, hsl(var(--primary) / 0.12) 100%)",
        }}
      >
        <AlmaAvatar size={32} mood="gentle" aria-hidden={true} />
      </div>
      <div className="min-w-0">
        <p className="text-primary" style={{ fontSize: "13px", fontWeight: 700 }}>
          Alma
        </p>
        <p
          className="font-heading text-foreground mt-[8px]"
          style={{ fontSize: "14.5px", fontStyle: "italic", lineHeight: 1.5 }}
        >
          «&nbsp;{phrase}&nbsp;»
        </p>
        <p
          className="text-primary mt-[10px]"
          style={{ fontSize: "12px", fontWeight: 700 }}
          aria-hidden={true}
        >
          {linkLabel}
        </p>
      </div>
    </aside>
  );
};

export default AlmaRailWhisper;
